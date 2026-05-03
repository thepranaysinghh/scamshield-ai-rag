/**
 * ScamShield AI — Lightweight Embedding + Vector Search Engine
 * ─────────────────────────────────────────────────────────────────────────────
 * Uses TF-IDF weighted bag-of-words vectors for semantic similarity.
 * Zero external dependencies — runs entirely in Node.js.
 *
 * Why not transformers/ONNX?  This project targets "easy to run locally"
 * with no GPU / model download. TF-IDF gives deterministic, explainable
 * similarity scores that are perfectly adequate for a 15-doc knowledge base.
 * The LLM (Claude) supplies the semantic understanding; the vector layer
 * just selects the most relevant context chunks.
 */

export interface EmbeddedDocument {
  id: string;
  vector: number[];
  norm: number;
  metadata: Record<string, unknown>;
}

// ─── TF-IDF VECTORISER ───────────────────────────────────────────────────────

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

// Common English + domain stop-words to ignore
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "up", "about", "into", "than", "more",
  "this", "that", "these", "those", "are", "is", "was", "were", "be",
  "been", "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "can", "not", "no", "nor",
  "as", "if", "then", "else", "when", "where", "which", "who", "whom",
  "what", "how", "their", "them", "they", "its", "it", "via", "after",
  "once", "your", "you", "our", "we", "us", "their", "also", "very",
  "just", "use", "used", "using", "such", "any", "all", "each", "both",
]);

function filterTokens(tokens: string[]): string[] {
  return tokens.filter((t) => !STOP_WORDS.has(t));
}

/**
 * Build a corpus-wide vocabulary and IDF weights from an array of texts.
 */
function buildIDF(docs: string[][]): Map<string, number> {
  const df = new Map<string, number>();
  const N = docs.length;

  for (const tokens of docs) {
    const seen = new Set(tokens);
    for (const t of Array.from(seen)) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  }

  const idf = new Map<string, number>();
  for (const [term, count] of Array.from(df.entries())) {
    idf.set(term, Math.log((N + 1) / (count + 1)) + 1); // smoothed IDF
  }
  return idf;
}

/**
 * Convert a token array to a TF-IDF weighted dense vector over a fixed vocab.
 */
function toVector(tokens: string[], vocab: string[], idf: Map<string, number>): number[] {
  const tf = new Map<string, number>();
  for (const t of tokens) {
    tf.set(t, (tf.get(t) ?? 0) + 1);
  }

  const vec = new Float64Array(vocab.length);
  for (let i = 0; i < vocab.length; i++) {
    const term = vocab[i];
    const termFreq = (tf.get(term) ?? 0) / Math.max(tokens.length, 1);
    const invDocFreq = idf.get(term) ?? 0;
    vec[i] = termFreq * invDocFreq;
  }
  return Array.from(vec);
}

function l2norm(vec: number[]): number {
  return Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
}

export function cosineSimilarity(a: number[], b: number[], normA: number, normB: number): number {
  if (normA === 0 || normB === 0) return 0;
  let dot = 0;
  for (let i = 0; i < a.length; i++) dot += a[i] * b[i];
  return dot / (normA * normB);
}

// ─── VECTOR STORE ────────────────────────────────────────────────────────────

export class VectorStore {
  private vocab: string[] = [];
  private idf: Map<string, number> = new Map();
  private documents: EmbeddedDocument[] = [];

  /**
   * Build the store from an array of texts + metadata.
   * Call once at application startup.
   */
  build(
    items: Array<{ id: string; text: string; metadata: Record<string, unknown> }>
  ): void {
    // Tokenise all documents
    const tokenised = items.map((item) => filterTokens(tokenize(item.text)));

    // Build vocabulary (union of all terms)
    const vocabSet = new Set<string>();
    for (const tokens of tokenised) {
      for (const t of tokens) vocabSet.add(t);
    }
    this.vocab = Array.from(vocabSet);
    this.idf = buildIDF(tokenised);

    // Embed each document
    this.documents = items.map((item, idx) => {
      const vec = toVector(tokenised[idx], this.vocab, this.idf);
      const norm = l2norm(vec);
      return { id: item.id, vector: vec, norm, metadata: item.metadata };
    });
  }

  /**
   * Embed a query string and return the top-K most similar documents.
   */
  query(
    queryText: string,
    topK = 3
  ): Array<{ id: string; score: number; metadata: Record<string, unknown> }> {
    const tokens = filterTokens(tokenize(queryText));
    const qVec = toVector(tokens, this.vocab, this.idf);
    const qNorm = l2norm(qVec);

    const scored = this.documents.map((doc) => ({
      id: doc.id,
      score: cosineSimilarity(qVec, doc.vector, qNorm, doc.norm),
      metadata: doc.metadata,
    }));

    return scored.sort((a, b) => b.score - a.score).slice(0, topK);
  }

  get size(): number {
    return this.documents.length;
  }
}
