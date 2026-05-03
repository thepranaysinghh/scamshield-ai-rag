"use client";

import { motion } from "framer-motion";
import { SITE_STATS } from "@/data/scams";

export function HeroSection() {
  return (
    <section className="text-center px-4 pt-20 pb-12 max-w-[820px] mx-auto">
      {/* Badge */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="inline-flex items-center gap-2 bg-accent/8 border border-accent/20 text-accent text-[0.73rem] font-mono px-3.5 py-1.5 rounded-full mb-7"
      >
        <span
          className="w-1.5 h-1.5 rounded-full bg-accent pulse-dot"
          style={{ animation: "pulse 1.5s ease-in-out infinite" }}
        />
        AI-Powered Threat Detection Engine
      </motion.div>

      {/* Title */}
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="font-display font-extrabold leading-[1.08] tracking-[-0.03em] mb-5"
        style={{ fontSize: "clamp(2.4rem, 6vw, 3.8rem)" }}
      >
        Detect Scams.{" "}
        <span
          style={{
            background: "linear-gradient(135deg, #00c8ff, #7c3aed)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          Stay Protected.
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-text-secondary text-[1rem] font-light leading-relaxed max-w-[520px] mx-auto mb-10"
      >
        Instantly analyze phone numbers and messages to detect scam calls, spam
        numbers, and fraudulent content with our advanced AI scoring engine.
      </motion.p>

      {/* Stats Row */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="flex gap-3 justify-center flex-wrap mb-12"
      >
        {[
          { num: SITE_STATS.numbersScanned, label: "Numbers Scanned" },
          { num: SITE_STATS.accuracy, label: "Accuracy Rate" },
          { num: SITE_STATS.scamsBlockedToday, label: "Scams Blocked Today" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-bg-secondary/60 border border-border rounded-xl px-5 py-3 text-center min-w-[110px]"
          >
            <div className="font-mono text-accent font-bold text-[1.15rem] leading-none">
              {stat.num}
            </div>
            <div className="text-text-tertiary text-[0.68rem] mt-1.5">
              {stat.label}
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
