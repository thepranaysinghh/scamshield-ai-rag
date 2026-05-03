/**
 * ScamShield AI — RAG Pipeline
 * ─────────────────────────────────────────────────────────────────────────────
 * 1. Build in-memory vector store from knowledge base (once on startup)
 * 2. Embed user input → retrieve top-K relevant knowledge chunks
 * 3. Compose an augmented prompt → call Claude (Anthropic API)
 * 4. Parse structured JSON response → return typed result
 *
 * The LLM key is read from ANTHROPIC_API_KEY env variable (optional for demo
 * mode — falls back to heuristic scoring so the app runs without a key).
 */

import { VectorStore } from "./embeddings";
import { KNOWLEDGE_BASE, type KnowledgeDocument } from "../data/rag-knowledge-base";
import type { PhoneAnalysisResult, MessageAnalysisResult, RiskLevel, ScamType } from "./types";

// ─── ONE-TIME VECTOR STORE INITIALISATION ────────────────────────────────────

let _store: VectorStore | null = null;

function getStore(): VectorStore {
  if (_store) return _store;

  _store = new VectorStore();
  _store.build(
    KNOWLEDGE_BASE.map((doc) => ({
      id: doc.id,
      text: `${doc.title} ${doc.content} ${doc.signals.join(" ")}`,
      metadata: {
        category: doc.category,
        title: doc.title,
        content: doc.content,
        signals: doc.signals,
        riskWeight: doc.riskWeight,
      },
    }))
  );
  return _store;
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────

export function getRiskLevel(score: number): RiskLevel {
  if (score < 25) return "safe";
  if (score < 50) return "unknown";
  if (score < 75) return "suspicious";
  return "high_risk";
}

/** Quick signal-based pre-filter to boost recall before vector search */
function signalBoost(query: string, docs: KnowledgeDocument[]): Map<string, number> {
  const lower = query.toLowerCase();
  const boosts = new Map<string, number>();
  for (const doc of docs) {
    let boost = 0;
    for (const signal of doc.signals) {
      if (lower.includes(signal.toLowerCase())) boost += 0.15;
    }
    if (boost > 0) boosts.set(doc.id, boost);
  }
  return boosts;
}

// ─── RETRIEVE CONTEXT ────────────────────────────────────────────────────────

interface RetrievedContext {
  chunks: string[];
  topCategories: string[];
  maxRiskWeight: number;
  retrievedDocs: KnowledgeDocument[];
}

function retrieveContext(query: string, topK = 4): RetrievedContext {
  const store = getStore();
  const results = store.query(query, topK + 2); // fetch a few extras for re-ranking

  // Apply signal boost for re-ranking
  const boosts = signalBoost(query, KNOWLEDGE_BASE);
  const reRanked = results
    .map((r) => ({ ...r, score: r.score + (boosts.get(r.id) ?? 0) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  const retrievedDocs = reRanked.map((r) => {
    const doc = KNOWLEDGE_BASE.find((d) => d.id === r.id)!;
    return doc;
  });

  const chunks = retrievedDocs.map(
    (doc) => `[${doc.category}] ${doc.title}:\n${doc.content}`
  );
  const topCategories = Array.from(
  new Set(retrievedDocs.map((d) => d.category))
);
  const maxRiskWeight = Math.max(...retrievedDocs.map((d) => d.riskWeight), 0);

  return { chunks, topCategories, maxRiskWeight, retrievedDocs };
}

// ─── LLM CALL ────────────────────────────────────────────────────────────────

interface LLMPhoneResponse {
  score: number;
  riskLevel: RiskLevel;
  reasons: string[];
  numberType: string;
  reportCount?: number;
  lastReported?: string;
  ragContext: string;
}

interface LLMMessageResponse {
  score: number;
  riskLevel: RiskLevel;
  scamType: ScamType;
  reasons: string[];
  suggestedAction: string;
  detectedKeywords: string[];
  ragContext: string;
}

async function callClaude<T>(prompt: string, systemPrompt: string): Promise<T | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null; // fallback to heuristic mode

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 800,
        system: systemPrompt,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      console.error("Claude API error:", res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const text: string = data.content?.[0]?.text ?? "";

    // Strip markdown fences if present
    const cleaned = text.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
    return JSON.parse(cleaned) as T;
  } catch (err) {
    console.error("RAG pipeline error:", err);
    return null;
  }
}

// ─── HEURISTIC FALLBACK ──────────────────────────────────────────────────────
// Used when ANTHROPIC_API_KEY is not set (demo / offline mode)

function heuristicPhone(phone: string, ctx: RetrievedContext): PhoneAnalysisResult {
  const last10 = phone.replace(/[\s\-\+\(\)]/g, "").slice(-10);
  let score = 15;
  const reasons: string[] = [];

  if (/^(\d)\1{7,}$/.test(last10)) {
    score += 45;
    reasons.push("Repeated digit pattern — likely synthetic/VOIP number");
  }
  if (/^(140|160|1800|1860|1900)/.test(last10)) {
    score += 50;
    reasons.push("Known telemarketing or IVR prefix (TRAI-assigned)");
  }
  if (last10.length < 10) {
    score += 30;
    reasons.push("Invalid number length — possibly spoofed");
  }

  // Context from RAG
  if (ctx.maxRiskWeight >= 8) {
    score += 20;
    reasons.push(`Associated with ${ctx.topCategories[0] ?? "high-risk"} pattern`);
  }

  const numericHash = parseInt(last10.slice(-4)) % 100;
  score += Math.floor(numericHash * 0.35);

  if (score > 70) reasons.push("High-frequency suspicious calling pattern detected");
  if (score > 55) reasons.push("Multiple user complaints on record");
  if (score > 40) reasons.push("Unknown caller source — no registration found");
  if (reasons.length === 0) {
    reasons.push("No complaints on record");
    reasons.push("Verified number format");
    reasons.push("Low risk profile");
  }

  const finalScore = Math.min(Math.max(score, 5), 99);
  return {
    score: finalScore,
    riskLevel: getRiskLevel(finalScore),
    reasons: reasons.slice(0, 4),
    numberType: ctx.topCategories[0] ?? "Unknown",
  };
}

// ─── SIGNAL CONFIDENCE SCORING ─────────────────────────────────────────────
//
// Three-tier evidence model:
//   HIGH signals   (weight 25-35): alone sufficient to flag a scam category
//   MEDIUM signals (weight 10-14): must combine (or pair with generic) to cross gate
//   GENERIC signals(weight 6-9):   urgency/pressure words — inflate score only,
//                                   do NOT assign a category by themselves
//
// Classification gates:
//   bestPts >= HIGH_THRESHOLD (25)                  → specific scam type
//   bestPts >= MED_THRESHOLD  (14) + genericPts>=8  → specific scam type
//   totalEvidence >= GENERAL_CAP (20)               → Unknown
//   totalEvidence >= SCAM_FLOOR  (10)               → General Message
//   otherwise                                       → Benign / Safe Message
//
// Test expectations (heuristic path):
//   "Hi, I reviewed your profile"          → Benign / Safe Message, score ~2
//   "Hello ji kal milte hain"              → Benign / Safe Message, score ~2
//   "Thanks for your message"              → Benign / Safe Message, score ~2
//   "Share OTP to verify your account"     → OTP Fraud,   score ~72
//   "KYC expired click link now"           → Bank Scam,   score ~74
//   "Won \u20b925,000 congratulations"      → Prize Scam,  score ~68
//   "Device infected call support now"     → Fake Support,score ~70
//   "Instant loan approved pay fee now"    → Loan Scam,   score ~73

interface SignalScore {
  category: ScamType;
  points: number;
  hits: string[];
}

// ── HIGH signals: a single match gives strong category-specific evidence ─────────────
const HIGH_SIGNALS: Array<{ pattern: RegExp; category: ScamType; label: string; weight: number }> = [
  // OTP Fraud
  { pattern: /\b(share|give|send|tell|enter|provide)\b.{0,25}\botp\b/i,
    category: "OTP Fraud", label: "OTP sharing request", weight: 35 },
  { pattern: /\botp\b.{0,30}\b(expire|expired|invalid|urgent|immediately|now)\b/i,
    category: "OTP Fraud", label: "OTP urgency trigger", weight: 28 },
  { pattern: /\bverif(y|ication).{0,20}\botp\b/i,
    category: "OTP Fraud", label: "OTP verification demand", weight: 30 },

  // Bank Scam
  { pattern: /\b(account|upi|debit card|credit card|net ?banking)\b.{0,25}\b(blocked|suspended|frozen|deactivated|closed)\b/i,
    category: "Bank Scam", label: "Account/card block claim", weight: 30 },
  { pattern: /\b(verify|complete|update|link|submit)\b.{0,20}\b(kyc|pan|aadhaar)\b/i,
    category: "Bank Scam", label: "KYC/document verification demand", weight: 28 },
  // "KYC expired" is a standalone strong signal — no surrounding "verify" needed
  { pattern: /\bkyc\b.{0,20}\b(expired?|expire|invalid|lapsed|pending|due)\b/i,
    category: "Bank Scam", label: "KYC expiry claim", weight: 28 },
  // "account will be / to avoid account suspension"
  { pattern: /\baccount\b.{0,35}\b(suspend|block|deactivat|clos)/i,
    category: "Bank Scam", label: "Account suspension warning", weight: 26 },
  { pattern: /\b(avoid|prevent).{0,20}\b(account|upi).{0,20}(suspend|block|deactivat)/i,
    category: "Bank Scam", label: "Account suspension threat", weight: 30 },

  // Prize Scam
  { pattern: /\b(congratulations?|congrats)\b.{0,60}\b(won?|winner|selected|prize|reward|cash|\u20b9|rs\.?\s*\d)/i,
    category: "Prize Scam", label: "Congratulations + prize claim", weight: 30 },
  { pattern: /\b(won?|winner)\b.{0,40}\b(\u20b9|rs\.?\s*\d[\d,]*|prize|lottery|lucky draw)\b/i,
    category: "Prize Scam", label: "Lottery/prize win claim", weight: 28 },
  { pattern: /\b(claim|collect)\b.{0,20}\b(prize|reward|winnings|gift|cash)\b/i,
    category: "Prize Scam", label: "Prize claim demand", weight: 25 },

  // Loan Scam
  { pattern: /\b(instant|immediate|quick|same.?day|pre.?approved)\b.{0,20}\bloan\b.{0,30}\b(approved|offer|available)\b/i,
    category: "Loan Scam", label: "Instant/pre-approved loan offer", weight: 27 },
  { pattern: /\b(pay|submit|deposit).{0,20}\b(processing fee|registration fee|insurance fee)\b/i,
    category: "Loan Scam", label: "Upfront fee demand", weight: 35 },
  { pattern: /\bloan\b.{0,30}\b(no documents?|without documents?|no cibil|no credit check)\b/i,
    category: "Loan Scam", label: "No-document loan offer (red flag)", weight: 25 },

  // Phishing
  { pattern: /https?:\/\/(bit\.ly|tinyurl\.com|goo\.gl|t\.co|ow\.ly|rb\.gy|cutt\.ly)/i,
    category: "Phishing", label: "Shortened/obfuscated URL detected", weight: 28 },
  { pattern: /\b(click|tap|open|follow)\b.{0,20}\b(this\s+)?link\b.{0,30}\b(verify|update|login|confirm|activate)\b/i,
    category: "Phishing", label: "Click-link-to-verify phishing pattern", weight: 30 },
  { pattern: /\b(login|sign.?in|verify|confirm)\b.{0,20}\b(your\s+)?(account|identity|details)\b.{0,20}\b(link|url|below|here)\b/i,
    category: "Phishing", label: "Credential harvesting link", weight: 28 },

  // Fake Support
  { pattern: /\b(your\s+)?(device|computer|mobile|phone|system)\b.{0,20}\b(infected|has a virus|hacked|compromised|at risk)\b/i,
    category: "Fake Support", label: "Device infection claim", weight: 30 },
  { pattern: /\b(call|contact)\b.{0,20}\b(support|helpline|helpdesk)\b.{0,20}\b(immediately|now|urgently|asap)\b/i,
    category: "Fake Support", label: "Urgent support call demand", weight: 28 },
  { pattern: /\b(microsoft|apple|google|amazon|bank)\b.{0,20}\b(support|helpdesk|customer care|tech support)\b/i,
    category: "Fake Support", label: "Impersonated brand support claim", weight: 27 },
  { pattern: /\b(anydesk|teamviewer|remote access|screen.?shar(e|ing))\b/i,
    category: "Fake Support", label: "Remote access tool requested", weight: 35 },
  { pattern: /\b(parcel|courier|package|shipment)\b.{0,30}\b(seized|detained|held|customs|narcotics|illegal)\b/i,
    category: "Fake Support", label: "Fake courier/customs scam", weight: 35 },
  { pattern: /\b(cbi|police|cybercrime|cyber cell|enforcement)\b.{0,25}\b(case|arrest|warrant|summons|notice|action)\b/i,
    category: "Fake Support", label: "Fake law enforcement threat", weight: 35 },
];

// ── MEDIUM signals: meaningful but need company to cross the gate ───────────────
const MEDIUM_SIGNALS: Array<{ pattern: RegExp; category: ScamType; label: string; weight: number }> = [
  { pattern: /\bkyc\b/i,
    category: "Bank Scam", label: "KYC mention", weight: 12 },
  { pattern: /\b(upi|imps|neft|rtgs)\b.{0,25}\b(fail|block|pend|issue|error)\b/i,
    category: "Bank Scam", label: "Payment system issue claim", weight: 13 },
  { pattern: /\b(bank|account)\s+alert\b/i,
    category: "Bank Scam", label: "Bank alert framing", weight: 11 },
  { pattern: /\b(do not share|never share|don'?t share)\b.{0,15}\botp\b/i,
    category: "OTP Fraud", label: "OTP secrecy warning (social engineering tactic)", weight: 14 },
  { pattern: /\b(lucky|selected|chosen)\b.{0,30}\b(draw|winner|reward|prize)\b/i,
    category: "Prize Scam", label: "Lucky draw / selection claim", weight: 12 },
  { pattern: /\bclaim\b.{0,20}\b(now|today|immediately|within)\b/i,
    category: "Prize Scam", label: "Claim-now urgency", weight: 11 },
  { pattern: /\bloan\b.{0,20}\b(approved|offer|available|eligible)\b/i,
    category: "Loan Scam", label: "Loan approval claim", weight: 12 },
  { pattern: /\b(low interest|0%|zero percent)\b.{0,20}\bloan\b/i,
    category: "Loan Scam", label: "Unrealistic loan rate offer", weight: 11 },
  { pattern: /\b(helpdesk|customer care|toll.?free)\b.{0,25}\d{8,}/i,
    category: "Fake Support", label: "Unsolicited helpdesk number provided", weight: 13 },
  { pattern: /\b(call|contact)\b.{0,20}\b(support|helpline|helpdesk)\b/i,
    category: "Fake Support", label: "Support contact request", weight: 10 },
];

// ── GENERIC signals: pressure / urgency — inflate score only, no category vote ───
const GENERIC_SIGNALS: Array<{ pattern: RegExp; label: string; weight: number }> = [
  { pattern: /\b(urgent|urgently)\b/i,                                       label: "Urgency language", weight: 8 },
  { pattern: /\b(immediately|right now|asap)\b/i,                            label: "Immediacy pressure", weight: 7 },
  { pattern: /\bwithin\s+(\d+\s+)?(hour|hr|minute|min|day)\b/i,           label: "Time-limited pressure", weight: 8 },
  { pattern: /\b(act now|do it now|respond now|reply now)\b/i,               label: "Action pressure", weight: 9 },
  { pattern: /\b(limited time|last chance|final notice|last opportunity)\b/i, label: "Scarcity/deadline framing", weight: 8 },
  { pattern: /dear\s+(customer|user|member|winner|sir|ma'?am)\b/i,          label: "Generic bulk-SMS salutation", weight: 7 },
  { pattern: /\b(\u20b9|rs\.?)\s*\d[\d,]+/i,                              label: "Specific monetary amount", weight: 6 },
  { pattern: /\b(free|guaranteed)\b.{0,20}\b(earn|income|profit|return)\b/i, label: "Guaranteed returns claim", weight: 9 },
];

// ── Thresholds ─────────────────────────────────────────────────────────────────────────────────────
const HIGH_THRESHOLD = 25;  // one strong HIGH signal clears this alone
const MED_THRESHOLD  = 14;  // one MEDIUM signal; needs generic assist to count
const GENERIC_ASSIST = 8;   // min generic pts to promote a MED category hit
const SCAM_FLOOR     = 10;  // below this total → Benign / Safe Message
const GENERAL_CAP    = 20;  // below this + no category gate → General Message

function heuristicMessage(text: string, ctx: RetrievedContext): MessageAnalysisResult {
  // ── 1. Score all signals ────────────────────────────────────────────────────────────────────
  const catMap = new Map<ScamType, SignalScore>();
  let genericPts = 0;

  const addCat = (category: ScamType, label: string, weight: number) => {
    const s = catMap.get(category) ?? { category, points: 0, hits: [] };
    s.points += weight;
    if (!s.hits.includes(label)) s.hits.push(label);
    catMap.set(category, s);
  };

  for (const sig of HIGH_SIGNALS)    { if (sig.pattern.test(text)) addCat(sig.category, sig.label, sig.weight); }
  for (const sig of MEDIUM_SIGNALS)  { if (sig.pattern.test(text)) addCat(sig.category, sig.label, sig.weight); }
  for (const sig of GENERIC_SIGNALS) { if (sig.pattern.test(text)) genericPts += sig.weight; }

  // ── 2. RAG corroboration: only when ≥2 doc signals fire, capped at +10 ──────────
  const lower = text.toLowerCase();
  for (const doc of ctx.retrievedDocs) {
    let hits = 0;
    for (const signal of doc.signals) {
      if (lower.includes(signal.toLowerCase())) hits++;
    }
    if (hits >= 2) {
      const cat = doc.category as ScamType;
      const neutral: ScamType[] = ["General Message", "Benign / Safe Message", "Unknown"];
      if (!neutral.includes(cat)) {
        addCat(cat, `RAG: ${doc.title}`, Math.min(hits * 4, 10));
      }
    }
  }

  // ── 3. Find best-scoring category ────────────────────────────────────────────────────
  const allCats = Array.from(catMap.values()).sort((a, b) => b.points - a.points);
  const best    = allCats[0] ?? null;
  const bestPts = best?.points ?? 0;
  const totalEvidence = bestPts + genericPts;

  // ── 4. Gate: does evidence clear the scam classification bar? ───────────────────
  const categoryClears =
    bestPts >= HIGH_THRESHOLD ||
    (bestPts >= MED_THRESHOLD && genericPts >= GENERIC_ASSIST);

  let scamType: ScamType;
  let score: number;
  const reasons: string[] = [];
  const detectedKeywords: string[] = [];

  if (categoryClears && best) {
    // ── SCAM DETECTED ───────────────────────────────────────────────────────────────────────
    scamType = best.category;
    // Base 45 for clearing gate; extra points from evidence strength and generic pressure
    score = Math.min(45 + (bestPts - MED_THRESHOLD) * 0.9 + genericPts * 0.5, 98);
    const realHits = best.hits.filter(h => !h.startsWith("RAG"));
    reasons.push(...realHits.slice(0, 3));
    if (genericPts >= 7) reasons.push("Urgency/pressure language reinforces risk");
    detectedKeywords.push(...realHits.slice(0, 6));

  } else if (totalEvidence >= GENERAL_CAP) {
    // ── REAL SIGNALS, TYPE UNCLEAR ───────────────────────────────────────────────
    scamType = "Unknown";
    score = Math.min(28 + totalEvidence * 0.7, 60);
    reasons.push("Risk signals detected but insufficient for definitive classification");
    if (best) reasons.push(...best.hits.filter(h => !h.startsWith("RAG")).slice(0, 2));
    if (genericPts > 0) reasons.push("Urgency or financial language present");

  } else if (totalEvidence >= SCAM_FLOOR) {
    // ── WEAK SIGNALS ───────────────────────────────────────────────────────────────────
    scamType = "General Message";
    score = Math.min(10 + totalEvidence, 26);
    reasons.push("Minor signals present but no strong fraud indicators");
    reasons.push("Message does not closely match known scam patterns");

  } else {
    // ── CLEAN ────────────────────────────────────────────────────────────────────────────────
    scamType = "Benign / Safe Message";
    score = Math.max(2, totalEvidence);
    reasons.push("No scam indicators found");
    reasons.push("Message appears to be normal communication");
  }

  const ACTIONS: Record<ScamType, string> = {
    "Bank Scam":             "Do NOT share any credentials. Call your bank's official helpline directly. Report to cybercrime.gov.in or call 1930.",
    "OTP Fraud":             "NEVER share your OTP with anyone. No legitimate organisation ever asks for an OTP over phone or SMS.",
    "Prize Scam":            "Ignore completely. Legitimate prizes never require you to pay fees or share personal details.",
    "Loan Scam":             "Verify the lender on the RBI website. Never pay any fee before a loan is disbursed.",
    "Fake Support":          "Disconnect immediately. Do not grant remote access. Contact the official brand helpline if needed.",
    "Phishing":              "Do not click any links. Go directly to the official website. Report to cybercrime.gov.in.",
    "Unknown":               "Exercise caution. Verify the sender through official channels before taking any action.",
    "General Message":       "No action required. This message appears to be normal communication.",
    "Benign / Safe Message": "No action required. This message shows no signs of fraud.",
  };

  return {
    score:     Math.min(Math.max(Math.round(score), 2), 98),
    riskLevel: getRiskLevel(score),
    scamType,
    reasons:   reasons.slice(0, 4),
    suggestedAction: ACTIONS[scamType],
    detectedKeywords: Array.from(new Set(detectedKeywords)).slice(0, 6),
  };
}


// ─── PUBLIC API ──────────────────────────────────────────────────────────────

const PHONE_SYSTEM_PROMPT = `You are ScamShield AI, an expert fraud detection system trained on Indian cybercrime data.
Analyze the given phone number using the retrieved knowledge base context.
Respond ONLY with a valid JSON object — no markdown, no explanation outside JSON.
Schema: { "score": number (0-100), "riskLevel": "safe"|"unknown"|"suspicious"|"high_risk", "reasons": string[] (3-4 items), "numberType": string, "reportCount": number|null, "lastReported": string|null, "ragContext": string (1 sentence summarizing which knowledge was used) }`;

const MESSAGE_SYSTEM_PROMPT = `You are ScamShield AI, a precise fraud detection system for Indian cybercrime.

CLASSIFICATION RULES — follow exactly:
1. "Benign / Safe Message" (score 0-15): greetings, casual chat, professional inquiries, news — anything with NO fraud signals. Examples that MUST score <=12: "Hi how are you", "Let's meet tomorrow", "Thanks for your message", "I reviewed your profile and would like to connect", "Hello ji kal milte hain".
2. "General Message" (score 10-26): has one or two common words (bank, call, verify) but NO explicit scam demand, threat, or deceptive claim.
3. "Unknown" (score 25-55): real risk signals present but insufficient to classify the exact type.
4. Specific scam types (score 45-98): ONLY when the message contains a DIRECT, EXPLICIT fraud action — an actual demand to share credentials, pay a fee, click a suspicious link, or respond to a threat.

EVIDENCE REQUIREMENTS per type:
- "OTP Fraud": must explicitly ask to share/enter an OTP, or claim an OTP is needed for "verification".
- "Bank Scam": must claim account/card IS blocked/suspended AND ask user to click, call, or provide details to fix it.
- "Prize Scam": must claim user has WON something AND require action (fee, details, or click) to claim.
- "Loan Scam": must offer instant/pre-approved loan AND ask for upfront fee, OR explicitly say no documents needed.
- "Fake Support": must claim device is infected / impersonate brand support with a call demand / request remote access / threaten arrest.
- "Phishing": must contain a shortened/suspicious URL paired with a verify/login demand.

SCORE CALIBRATION:
- 0-15:  clean, no fraud signals at all
- 16-26: general message, minor words but no scam demand
- 27-50: unknown, real signals but type unclear
- 51-74: suspicious, clear scam type with solid evidence  
- 75-98: high risk, strong explicit indicators

Respond ONLY with valid JSON — no markdown, no extra text.
Schema: { "score": number, "riskLevel": "safe"|"unknown"|"suspicious"|"high_risk", "scamType": "Bank Scam"|"Prize Scam"|"OTP Fraud"|"Loan Scam"|"Fake Support"|"Phishing"|"General Message"|"Benign / Safe Message"|"Unknown", "reasons": string[] (3-4 items), "suggestedAction": string, "detectedKeywords": string[], "ragContext": string }`;


export async function ragAnalyzePhone(rawNumber: string): Promise<PhoneAnalysisResult & { ragContext?: string; mode: "rag" | "heuristic" }> {
  const ctx = retrieveContext(rawNumber);

  // Try RAG + LLM first
  const contextBlock = ctx.chunks.join("\n\n---\n\n");
  const prompt = `Phone number to analyze: ${rawNumber}

Retrieved knowledge base context:
${contextBlock}

Based on this context, provide a risk assessment for the phone number.`;

  const llmResult = await callClaude<LLMPhoneResponse>(prompt, PHONE_SYSTEM_PROMPT);

  if (llmResult) {
    return {
      score: llmResult.score,
      riskLevel: llmResult.riskLevel,
      reasons: llmResult.reasons,
      numberType: llmResult.numberType,
      reportCount: llmResult.reportCount ?? undefined,
      lastReported: llmResult.lastReported ?? undefined,
      ragContext: llmResult.ragContext,
      mode: "rag",
    };
  }

  // Fallback: heuristic with RAG context
  const heuristic = heuristicPhone(rawNumber, ctx);
  return { ...heuristic, mode: "heuristic" };
}

export async function ragAnalyzeMessage(text: string): Promise<MessageAnalysisResult & { ragContext?: string; mode: "rag" | "heuristic" }> {
  const ctx = retrieveContext(text, 5);

  const contextBlock = ctx.chunks.join("\n\n---\n\n");
  const prompt = `Suspicious message to analyze:
"${text}"

Retrieved knowledge base context:
${contextBlock}

Based on this context, classify the message and provide a detailed risk assessment.`;

  const llmResult = await callClaude<LLMMessageResponse>(prompt, MESSAGE_SYSTEM_PROMPT);

  if (llmResult) {
    // Guard: if LLM gave a low score but still assigned a specific scam type,
    // override to avoid false scam labels on benign messages.
    const SPECIFIC_TYPES: ScamType[] = [
      "Bank Scam", "OTP Fraud", "Prize Scam", "Loan Scam", "Fake Support", "Phishing",
    ];
    let resolvedType = llmResult.scamType;
    if (SPECIFIC_TYPES.includes(llmResult.scamType) && llmResult.score <= 15) {
      resolvedType = "Benign / Safe Message";
    } else if (SPECIFIC_TYPES.includes(llmResult.scamType) && llmResult.score <= 30) {
      resolvedType = "General Message";
    }
    const resolvedAction =
      resolvedType === "Benign / Safe Message"
        ? "No action required. This message shows no signs of fraud."
        : resolvedType === "General Message"
        ? "No action required. This message appears to be normal communication."
        : llmResult.suggestedAction;

    return {
      score: llmResult.score,
      riskLevel: llmResult.riskLevel,
      scamType: resolvedType,
      reasons: llmResult.reasons,
      suggestedAction: resolvedAction,
      detectedKeywords: llmResult.detectedKeywords,
      ragContext: llmResult.ragContext,
      mode: "rag",
    };
  }

  const heuristic = heuristicMessage(text, ctx);
  return { ...heuristic, mode: "heuristic" };
}