# 🛡️ ScamShield AI — RAG Edition

A **production-ready RAG (Retrieval-Augmented Generation) fraud detection system** built with Next.js 14, TypeScript, and Tailwind CSS. Upgraded from mock heuristics to a genuine RAG pipeline while preserving the original premium cybersecurity UI.

---

## 🏗️ Architecture

```
User Input
    │
    ▼
┌─────────────────────────────────────────────┐
│              RAG Pipeline                   │
│                                             │
│  1. EMBED  ──  TF-IDF Vectoriser           │
│               (lib/embeddings.ts)           │
│                                             │
│  2. SEARCH ──  Cosine Similarity +          │
│               Signal Boost Re-ranking       │
│               (VectorStore.query)           │
│                                             │
│  3. RETRIEVE ─ Top-K Knowledge Chunks       │
│               (data/rag-knowledge-base.ts)  │
│                                             │
│  4. AUGMENT ─  Build contextual prompt      │
│               with retrieved docs           │
│                                             │
│  5. GENERATE ─ Claude Haiku via             │
│               Anthropic API                 │
│               (lib/rag-pipeline.ts)         │
└─────────────────────────────────────────────┘
    │
    ▼
Structured JSON Result → UI Result Card
```

### Key files changed / added

| File | What changed |
|------|-------------|
| `data/rag-knowledge-base.ts` | **NEW** — 15 rich scam-pattern documents for the vector store |
| `lib/embeddings.ts` | **NEW** — Pure-TS TF-IDF vectoriser + cosine similarity vector store |
| `lib/rag-pipeline.ts` | **NEW** — Full RAG pipeline: embed → retrieve → LLM → structured output |
| `app/api/analyze-phone/route.ts` | **NEW** — Next.js API route for phone analysis |
| `app/api/analyze-message/route.ts` | **NEW** — Next.js API route for message analysis |
| `lib/utils.ts` | Replaced mock functions with clean `getRiskLevel` / `getRiskStatus` helpers |
| `components/ui/PhoneChecker.tsx` | Now calls `/api/analyze-phone` instead of mock function |
| `components/ui/MessageChecker.tsx` | Now calls `/api/analyze-message` instead of mock function |

All other files (UI components, pages, styles) are **unchanged**.

---

## 🚀 Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment (optional)

```bash
cp .env.example .env.local
```

Open `.env.local` and set your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-api03-...
```

> **The app works without a key.** When `ANTHROPIC_API_KEY` is not set, the full TF-IDF vector search still runs, but the LLM step is skipped and a deterministic heuristic scorer runs instead. The UI shows a "heuristic fallback" note in the RAG Context badge.

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔍 How the RAG Pipeline Works (interview explanation)

### 1. Knowledge Base (`data/rag-knowledge-base.ts`)
15 curated documents covering Indian scam patterns: bank KYC fraud, OTP harvesting, SIM swap attacks, phishing, fake lotteries, loan scams, tech support scams, digital arrest scams, and more. Each document has:
- Rich descriptive text (the "chunk" that gets embedded)
- Fast-match signal keywords (for pre-filter boosting)
- A risk weight (1–10)

### 2. Embedding (`lib/embeddings.ts`)
The `VectorStore` class builds **TF-IDF weighted vectors** from the knowledge base at startup (one-time cost). At query time it:
1. Tokenises the query (lowercases, removes stop-words)
2. Converts to a TF-IDF vector over the corpus vocabulary
3. Computes cosine similarity against all document vectors
4. Returns top-K results sorted by score

No external model downloads, no GPU, no network calls — entirely in-memory.

### 3. Retrieval + Re-ranking (`lib/rag-pipeline.ts`)
After vector search, results are **re-ranked** by adding a "signal boost": if the query contains any of a document's explicit signal keywords, that document scores higher. This hybrid dense+sparse approach improves recall for short inputs like phone numbers.

### 4. Augmented Generation
The top-4 chunks are formatted as a context block and injected into a Claude (Haiku) prompt. The system prompt instructs Claude to respond **only with valid JSON** matching the typed result schema. This gives:
- Contextually grounded risk explanations
- Consistent structured output (no post-processing needed)
- Graceful fallback if the LLM is unavailable

### 5. Why TF-IDF instead of transformers?
| | TF-IDF (this project) | Sentence Transformers |
|--|--|--|
| Install | Zero deps | ~500MB model download |
| Speed | <1ms | 50–200ms |
| GPU required | No | Optional |
| Semantic depth | Lexical only | Deep semantic |
| Explainability | High | Low |

For a 15-document knowledge base where the LLM supplies semantic reasoning, TF-IDF is the right tool. A production system with thousands of documents would swap in `@xenova/transformers` or an embeddings API.

---

## 📡 API Reference

### `POST /api/analyze-phone`
```json
Request:  { "phoneNumber": "+91 98765 43210" }
Response: {
  "score": 87,
  "riskLevel": "high_risk",
  "reasons": ["..."],
  "numberType": "OTP Fraud",
  "ragContext": "Analysis grounded in OTP Harvesting and SIM Swap documents",
  "mode": "rag"
}
```

### `POST /api/analyze-message`
```json
Request:  { "message": "Dear customer, your UPI is blocked..." }
Response: {
  "score": 82,
  "riskLevel": "high_risk",
  "scamType": "Bank Scam",
  "reasons": ["..."],
  "suggestedAction": "...",
  "detectedKeywords": ["upi blocked", "helpdesk"],
  "ragContext": "Context from UPI Fraud and Bank KYC documents",
  "mode": "rag"
}
```

---

## 🧩 Extending the Knowledge Base

Add new scam patterns to `data/rag-knowledge-base.ts`:

```typescript
{
  id: "new-scam-001",
  category: "Job Scam",
  title: "Fake Job Offer Fraud",
  content: "Detailed description of the scam pattern...",
  signals: ["work from home", "no experience", "daily payment"],
  riskWeight: 7,
}
```

The vector store rebuilds automatically on the next server start.

---

## 🛠️ Tech Stack

- **Next.js 14** (App Router + API Routes)
- **TypeScript** — fully typed throughout
- **Tailwind CSS** — premium dark cybersecurity theme
- **Framer Motion** — animations
- **TF-IDF Vector Store** — custom implementation, zero deps
- **Anthropic Claude Haiku** — LLM for contextual generation (optional)

---

## 📦 Build for Production

```bash
npm run build
npm start
```
