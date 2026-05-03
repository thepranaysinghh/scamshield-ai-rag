"use client";

import { useState } from "react";
import { Shield, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageResultCard } from "./MessageResultCard";
import type { MessageAnalysisResult } from "@/lib/types";

interface MessageRAGResult extends MessageAnalysisResult {
  ragContext?: string;
  mode?: "rag" | "heuristic";
}

const EXAMPLE_MESSAGES = [
  "Dear customer, your bank account has been suspended due to suspicious activity. Click here to verify immediately: bit.ly/verify-now",
  "Congratulations! You have won ₹5,00,000 in our lucky draw. Please share your OTP to claim your prize within 24 hours.",
  "Your UPI ID has been blocked. Call our helpdesk immediately at 9876543210 to restore access.",
];

export function MessageChecker() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MessageRAGResult | null>(null);
  const [error, setError] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim() || input.trim().length < 10) {
      setError(true);
      setTimeout(() => setError(false), 800);
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/analyze-message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input.trim() }),
      });
      if (!res.ok) throw new Error("API error");
      const data: MessageRAGResult = await res.json();
      setResult(data);
    } catch {
      setError(true);
      setTimeout(() => setError(false), 1200);
    } finally {
      setLoading(false);
    }
  };

  const loadExample = (msg: string) => {
    setInput(msg);
    setResult(null);
  };

  return (
    <div>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={"Paste the suspicious message here...\n\nExample: Dear customer, your account has been suspended..."}
        rows={5}
        className="cyber-input w-full p-4 rounded-xl text-sm placeholder:text-text-tertiary resize-none leading-relaxed"
        style={{
          border: error ? "1px solid #ff1744" : undefined,
          transition: "border-color 0.2s",
        }}
      />

      <div className="flex justify-between items-center mt-2 mb-3 gap-2 flex-wrap">
        <div className="flex gap-1.5 flex-wrap">
          {EXAMPLE_MESSAGES.map((msg, i) => (
            <button
              key={i}
              onClick={() => loadExample(msg)}
              className="text-[0.68rem] font-mono text-accent/70 hover:text-accent bg-accent/5 hover:bg-accent/10 border border-accent/15 px-2.5 py-1 rounded-md transition-all"
            >
              Example {i + 1}
            </button>
          ))}
        </div>
        <span className="text-[0.68rem] text-text-tertiary font-mono">{input.length} chars</span>
      </div>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="btn-primary w-full py-3.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : <Shield size={15} />}
        {loading ? "Analyzing Message..." : "Analyze Message"}
      </button>

      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 space-y-3">
            <div className="skeleton h-20 rounded-xl" />
            <div className="skeleton h-2.5 w-full rounded-full" />
            <div className="skeleton h-10 rounded-xl" />
            <div className="skeleton h-10 rounded-xl" />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {result && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-5"
          >
            <MessageResultCard result={result} />

            {result.ragContext && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mt-3 px-3.5 py-2.5 rounded-lg text-[0.7rem] font-mono leading-relaxed"
                style={{
                  background: "rgba(0,200,255,0.06)",
                  border: "1px solid rgba(0,200,255,0.2)",
                  color: "rgba(0,200,255,0.75)",
                }}
              >
                <span className="text-[0.62rem] uppercase tracking-widest opacity-60 block mb-0.5">
                  ⚡ RAG Context
                </span>
                {result.ragContext}
                {result.mode === "heuristic" && (
                  <span className="ml-2 opacity-50">(heuristic fallback — add ANTHROPIC_API_KEY for full LLM analysis)</span>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
