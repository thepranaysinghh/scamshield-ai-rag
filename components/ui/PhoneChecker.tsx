"use client";

import { useState } from "react";
import { Phone, Search, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { PhoneResultCard } from "./PhoneResultCard";
import type { PhoneAnalysisResult } from "@/lib/types";

interface PhoneRAGResult extends PhoneAnalysisResult {
  ragContext?: string;
  mode?: "rag" | "heuristic";
}

export function PhoneChecker() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PhoneRAGResult | null>(null);
  const [error, setError] = useState(false);

  const handleAnalyze = async () => {
    if (!input.trim()) {
      setError(true);
      setTimeout(() => setError(false), 800);
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/analyze-phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneNumber: input.trim() }),
      });
      if (!res.ok) throw new Error("API error");
      const data: PhoneRAGResult = await res.json();
      setResult(data);
    } catch {
      setError(true);
      setTimeout(() => setError(false), 1200);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="flex gap-2.5 items-stretch">
        <div className="relative flex-1">
          <Phone
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none"
          />
          <input
            type="tel"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAnalyze()}
            placeholder="Enter phone number (e.g. +91 98765 43210)"
            className="cyber-input w-full pl-9 pr-4 py-3.5 rounded-xl text-sm placeholder:text-text-tertiary"
            style={{
              border: error ? "1px solid #ff1744" : undefined,
              transition: "border-color 0.2s",
            }}
          />
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="btn-primary px-5 rounded-xl text-sm font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      <AnimatePresence>
        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 space-y-3">
            <div className="skeleton h-24 rounded-xl" />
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
            <PhoneResultCard result={result} phoneNumber={input.trim()} />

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
