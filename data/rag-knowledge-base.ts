/**
 * ScamShield AI — RAG Knowledge Base
 * ─────────────────────────────────────────────────────────────────────────────
 * Each document = one scam pattern "chunk". The embedding of each doc is
 * pre-computed at startup and stored in-memory.  At query time we embed the
 * user's input, cosine-rank all docs, pick top-K, and feed them as context
 * to the LLM (Anthropic claude-haiku via the /v1/messages API).
 */

export interface KnowledgeDocument {
  id: string;
  category: string;
  title: string;
  content: string; // The text that gets embedded + used as RAG context
  signals: string[]; // Surface-level trigger words (used for fast pre-filter)
  riskWeight: number; // 1-10, how dangerous this scam type is
}

export const KNOWLEDGE_BASE: KnowledgeDocument[] = [
  // ── BANK / KYC SCAMS ───────────────────────────────────────────────────────
  {
    id: "bank-kyc-001",
    category: "Bank Scam",
    title: "Bank KYC Verification Scam",
    content:
      "Fraudsters impersonate bank officials via SMS or phone calls claiming the victim's KYC (Know Your Customer) documents have expired and that the account will be frozen within 24 hours. They direct victims to fake bank portals to enter Aadhaar, PAN, account number, and OTP. Once obtained, funds are transferred immediately. Common phrases include 'your account will be suspended', 'complete KYC', 'link Aadhaar', 'avoid deactivation'.",
    signals: ["kyc", "account suspended", "aadhaar", "pan", "deactivat", "frozen", "verify account"],
    riskWeight: 9,
  },
  {
    id: "bank-upi-002",
    category: "Bank Scam",
    title: "UPI / Net Banking Fraud",
    content:
      "Scammers call pretending to be from payment processors (NPCI, PhonePe, Google Pay) warning that the victim's UPI ID is blocked. They ask for the UPI PIN, MPIN, or ask the user to 'collect money' via a fraudulent UPI request, which actually debits the account. Phrases like 'UPI blocked', 'click collect', 'verify UPI', and sending money requests disguised as refunds are hallmarks.",
    signals: ["upi", "upi blocked", "mpin", "gpay", "phonepe", "paytm", "collect money", "refund"],
    riskWeight: 9,
  },
  {
    id: "bank-atm-003",
    category: "Bank Scam",
    title: "ATM / Debit Card Block Scam",
    content:
      "Victims receive messages claiming their debit/credit card has been blocked due to suspicious usage. A helpline number is provided; calling it connects to fraudsters who collect card number, CVV, and OTP under the guise of card reactivation. Indicators: unsolicited card block notification, request for 16-digit card number, CVV, or expiry, pressure to act within hours.",
    signals: ["card blocked", "debit card", "credit card suspended", "cvv", "atm blocked", "reactivate card"],
    riskWeight: 8,
  },

  // ── OTP FRAUD ──────────────────────────────────────────────────────────────
  {
    id: "otp-harvest-001",
    category: "OTP Fraud",
    title: "OTP Harvesting via Social Engineering",
    content:
      "This is India's most common phone scam. The caller pretends to be a bank, telecom, or government official and claims an OTP will be sent for 'verification'. Once the victim shares the OTP, the attacker completes a transaction, SIM swap, or account takeover. No legitimate organization ever asks for an OTP over phone or SMS. Triggers: 'share OTP', 'read out the code', 'do not share OTP' (said ironically to build trust), 'verification code'.",
    signals: ["otp", "share otp", "verification code", "one time", "confirm code", "sim swap"],
    riskWeight: 10,
  },
  {
    id: "otp-sim-swap-002",
    category: "OTP Fraud",
    title: "SIM Swap Attack",
    content:
      "Fraudster calls the victim's telecom provider posing as the victim, provides leaked personal details (name, DOB, last recharge), and requests a SIM swap. Once complete, the attacker receives all OTPs and can drain bank accounts. Warning signs: unexpected loss of mobile signal, SMS from telecom about SIM change, unauthorized banking OTPs received then stopped.",
    signals: ["sim card", "telecom", "mobile number", "new sim", "port", "mnp"],
    riskWeight: 9,
  },

  // ── PRIZE / LOTTERY SCAMS ──────────────────────────────────────────────────
  {
    id: "prize-lottery-001",
    category: "Prize Scam",
    title: "Fake Lottery / Lucky Draw Scam",
    content:
      "Unsolicited messages claiming the recipient has won a lottery, lucky draw, or KBC (Kaun Banega Crorepati) prize. Victims are asked to pay processing fees, GST, or courier charges to 'release' winnings. These fees are collected and the prize never materializes. Classic markers: 'congratulations', 'selected winner', 'claim within 24 hours', request for processing fee, impersonation of KBC, Amazon, or government lottery.",
    signals: ["congratulations", "won", "lottery", "lucky draw", "prize", "claim", "kbc", "winner", "selected"],
    riskWeight: 7,
  },
  {
    id: "prize-amazon-002",
    category: "Prize Scam",
    title: "Fake Amazon / Flipkart Gift Scam",
    content:
      "Scammers send fake emails or WhatsApp messages posing as Amazon/Flipkart, telling victims they've won a gift card, iPhone, or laptop. A survey link is provided followed by a request for shipping fee payment. The domains used are lookalikes (amaz0n-gift.in, flipkart-reward.com). No reputable e-commerce company offers unsolicited prizes requiring payment.",
    signals: ["amazon", "flipkart", "gift card", "free iphone", "reward", "survey", "shipping fee"],
    riskWeight: 6,
  },

  // ── LOAN SCAMS ─────────────────────────────────────────────────────────────
  {
    id: "loan-instant-001",
    category: "Loan Scam",
    title: "Instant Loan App Fraud",
    content:
      "Fake lending apps on Play Store/App Store offer instant loans with no credit check. They request excessive permissions (contacts, photos, location). After dispersing a small amount, they demand repayment of 3-10x the original amount within days. Borrowers who can't repay face harassment, morphed photos sent to contacts, and extortion. Signals: 'no documents', 'instant approval', 'money in 5 minutes', low interest claims.",
    signals: ["instant loan", "no documents", "quick cash", "loan approved", "pre-approved", "5 minutes"],
    riskWeight: 8,
  },
  {
    id: "loan-processing-002",
    category: "Loan Scam",
    title: "Advance Fee Loan Scam",
    content:
      "Scammer calls pretending to be from a bank or NBFC, offering a large pre-approved loan at low interest. To process the loan, the victim is asked to pay a 'processing fee', 'insurance premium', or 'GST' upfront. Once paid, the scammer disappears and no loan is disbursed. Any loan that demands money before disbursal is fraudulent; RBI mandates no upfront fee for legitimate loans.",
    signals: ["processing fee", "loan fee", "insurance premium", "rbi approved", "low interest loan", "business loan"],
    riskWeight: 7,
  },

  // ── PHISHING ───────────────────────────────────────────────────────────────
  {
    id: "phishing-sms-001",
    category: "Phishing",
    title: "SMS / WhatsApp Phishing Links",
    content:
      "Fake SMS messages mimicking HDFC, SBI, ICICI, or government portals contain shortened or typosquatted URLs. Clicking these leads to credential harvesting pages identical to the genuine site. The victim enters username, password, and OTP which are captured in real time. Indicators: shortened URLs (bit.ly, tinyurl), unsolicited message, urgency ('your account will be closed'), non-official domains.",
    signals: ["bit.ly", "tinyurl", "click here", "verify now", "login link", "update your", "click the link"],
    riskWeight: 9,
  },
  {
    id: "phishing-govt-002",
    category: "Phishing",
    title: "Fake Government Portal Phishing",
    content:
      "Scammers create lookalike portals for income tax refunds, Aadhaar updates, PAN linking, or PM Kisan scheme. Victims are lured via SMS/email promising refunds or benefits if they 'verify' details. The fake site collects PAN, Aadhaar, bank account, and OTP. Legitimate government portals are gov.in or nic.in domains only. Never click links from messages; always type official URLs directly.",
    signals: ["income tax refund", "aadhaar update", "pan link", "pm kisan", "government refund", "nic.in"],
    riskWeight: 8,
  },

  // ── FAKE SUPPORT ───────────────────────────────────────────────────────────
  {
    id: "support-tech-001",
    category: "Fake Support",
    title: "Tech Support Scam",
    content:
      "Pop-up alerts or calls claim the victim's computer/phone is infected with viruses and urge them to call a Microsoft/Apple/Google support number. The 'technician' requests remote access (via AnyDesk or TeamViewer) and once inside, installs malware or transfers money via visible net banking sessions. Microsoft and Apple never proactively call customers. Remote access requests are always red flags.",
    signals: ["device infected", "virus detected", "call microsoft", "tech support", "anydesk", "teamviewer", "remote access", "google support"],
    riskWeight: 8,
  },
  {
    id: "support-courier-002",
    category: "Fake Support",
    title: "Fake Courier / Customs Scam",
    content:
      "Victim receives a call claiming a parcel in their name has been detained at customs containing contraband (drugs, fake currency). The caller impersonates CBI, police, or customs officials and threatens arrest. A 'settlement fee' is demanded to avoid legal action. This digital arrest scam has caused millions in losses. Legitimate law enforcement never arrests or fines over the phone.",
    signals: ["parcel seized", "customs", "cbi", "digital arrest", "narcotics", "police case", "settlement", "legal action"],
    riskWeight: 10,
  },

  // ── INVESTMENT SCAMS ───────────────────────────────────────────────────────
  {
    id: "invest-crypto-001",
    category: "Investment Scam",
    title: "Fake Crypto / Stock Trading Scam",
    content:
      "Scammers on WhatsApp or Telegram invite victims into 'exclusive' trading groups with fake celebrity endorsements (Rakesh Jhunjhunwala, Zerodha CEO). They show fabricated profit screenshots and encourage deposits into fake trading platforms. Withdrawals are blocked; victims are asked to pay 'tax' or 'unlock fees' before they can access their money. Guaranteed returns are always fraudulent; SEBI regulates legitimate investment advisors.",
    signals: ["crypto", "bitcoin", "trading group", "guaranteed returns", "zerodha", "stock tips", "telegram group", "profit"],
    riskWeight: 9,
  },

  // ── PHONE NUMBER PATTERNS ──────────────────────────────────────────────────
  {
    id: "phone-telemarketing-001",
    category: "Telemarketing",
    title: "Illegal Telemarketing Numbers",
    content:
      "Numbers starting with 140 or 1600 are assigned by TRAI for telemarketing in India. Calls from these can be legitimate or spammy. Repeated calls from the same 140/160 number after DND registration indicate illegal telemarketing. Numbers with repeated digit patterns (e.g., 8888888888) are often virtual/VOIP numbers used for bulk calling.",
    signals: ["140", "1600", "telemarketing", "dnd", "spam calls"],
    riskWeight: 4,
  },
  {
    id: "phone-voip-spoof-002",
    category: "Spoofed Call",
    title: "VOIP / Caller-ID Spoofed Numbers",
    content:
      "Fraudsters use VOIP services to spoof caller IDs, making calls appear from bank numbers, government agencies, or police. Spoofed numbers often have unusual country codes (+92, +1 followed by Indian-style numbers), repeated digits, or numbers not reachable on callback. If a bank calls from a number different from its published helpline, it is likely spoofed. Always verify by calling back the official helpline.",
    signals: ["+92", "+1", "spoofed", "international", "00", "callback failed"],
    riskWeight: 7,
  },
];

export type KnowledgeCategory = KnowledgeDocument["category"];
