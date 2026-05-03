"use client";

import { motion } from "framer-motion";
import {
  Zap,
  Shield,
  LayoutGrid,
  Globe,
  Cpu,
  Code2,
} from "lucide-react";

const TECH_STACK = [
  { icon: Zap, label: "Next.js 14 App Router" },
  { icon: Code2, label: "TypeScript" },
  { icon: Shield, label: "Heuristic AI Engine" },
  { icon: LayoutGrid, label: "Tailwind CSS" },
  { icon: Cpu, label: "Framer Motion" },
  { icon: Globe, label: "Lucide Icons" },
];

const HOW_IT_WORKS_STEPS = [
  {
    num: "01",
    title: "Input Analysis",
    desc: "The engine accepts a phone number or message text and normalizes it for pattern matching.",
  },
  {
    num: "02",
    title: "Heuristic Scoring",
    desc: "40+ signals are evaluated including call frequency, geographic patterns, and linguistic red flags.",
  },
  {
    num: "03",
    title: "Pattern Matching",
    desc: "The message is compared against 60+ scam keyword templates across 6 scam categories.",
  },
  {
    num: "04",
    title: "Risk Score Output",
    desc: "A 0–100 risk score is computed and mapped to one of four risk levels with detailed reasoning.",
  },
];

export function AboutPage() {
  return (
    <div className="pb-20">
      {/* Hero */}
      <div className="text-center px-4 pt-16 pb-10 max-w-[720px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 bg-accent/8 border border-accent/20 text-accent text-[0.73rem] font-mono px-3.5 py-1.5 rounded-full mb-6"
        >
          <span
            className="w-1.5 h-1.5 rounded-full bg-accent"
            style={{ animation: "pulse 1.5s ease-in-out infinite" }}
          />
          About ScamShield AI
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-[2.4rem] leading-tight tracking-tight mb-4"
        >
          Protecting{" "}
          <span
            style={{
              background: "linear-gradient(135deg, #00c8ff, #7c3aed)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            millions
          </span>{" "}
          from digital fraud
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-text-secondary text-[0.95rem] leading-relaxed font-light"
        >
          Our AI-powered platform uses heuristic analysis and crowd-sourced
          threat intelligence to identify scams before they cause harm.
        </motion.p>
      </div>

      {/* Body */}
      <div className="max-w-[720px] mx-auto px-4 space-y-5">
        {/* How it works */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="glass-card p-6"
        >
          <h2 className="font-display font-bold text-[1.1rem] mb-5 text-accent">
            How It Works
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {HOW_IT_WORKS_STEPS.map((step) => (
              <div key={step.num} className="flex gap-4">
                <div className="font-mono text-[0.85rem] font-bold text-accent/40 pt-0.5 w-6 flex-shrink-0">
                  {step.num}
                </div>
                <div>
                  <div className="font-semibold text-sm mb-1">{step.title}</div>
                  <p className="text-text-secondary text-[0.8rem] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Tech Stack */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35 }}
          className="glass-card p-6"
        >
          <h2 className="font-display font-bold text-[1.1rem] mb-4 text-accent">
            Technology Stack
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {TECH_STACK.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 bg-bg-secondary/60 border border-border rounded-xl px-3.5 py-2.5 text-[0.8rem] text-text-secondary"
              >
                <Icon size={14} className="text-accent flex-shrink-0" />
                {label}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass-card p-6"
        >
          <h2 className="font-display font-bold text-[1.1rem] mb-4 text-accent">
            Disclaimer & Privacy
          </h2>
          <p className="text-text-secondary text-[0.85rem] leading-relaxed mb-3">
            ScamShield AI provides risk assessments based on heuristic analysis
            and is intended for informational purposes only. Results should not
            be treated as definitive proof of fraud. Always exercise caution and
            verify information through official channels before taking action.
          </p>
          <p className="text-text-secondary text-[0.85rem] leading-relaxed">
            This platform does not store personal data. All analysis is performed
            client-side using our heuristic scoring engine without transmitting
            sensitive information to external servers. Phone numbers and messages
            are never logged or stored.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
