"use client";

import { motion } from "framer-motion";
import { AlertTriangle, TrendingUp, Minus } from "lucide-react";
import { RECENT_SCAM_DATA } from "@/data/scams";
import { cn } from "@/lib/cn";

export function RecentScamsSection() {
  return (
    <section className="max-w-[900px] mx-auto px-4 mt-16">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2.5 mb-2">
          <AlertTriangle size={18} className="text-risk-high" />
          <h2 className="font-display font-bold text-[1.3rem] tracking-tight">
            Recent Reported Scam Types
          </h2>
        </div>
        <p className="text-text-secondary text-sm">
          Common scam patterns detected in the last 30 days
        </p>
      </motion.div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {RECENT_SCAM_DATA.map((card, i) => (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.55 + i * 0.07 }}
          >
            <ScamCard card={card} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function ScamCard({ card }: { card: (typeof RECENT_SCAM_DATA)[0] }) {
  const isUp = card.trendType === "up";

  return (
    <div className="bg-bg-surface/60 border border-border hover:border-border-hover rounded-xl p-4.5 transition-all duration-200 hover:-translate-y-0.5 hover:bg-bg-surface2/70 group cursor-default p-[18px]">
      {/* Icon */}
      <div
        className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-xl"
        style={{ background: card.bgColor }}
      >
        {card.icon}
      </div>

      {/* Title & description */}
      <h3 className="font-display font-semibold text-[0.88rem] mb-1.5 group-hover:text-text transition-colors">
        {card.title}
      </h3>
      <p className="text-text-secondary text-[0.75rem] leading-relaxed mb-3">
        {card.description}
      </p>

      {/* Meta row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-text-tertiary text-[0.68rem] font-mono">
          {card.reportCount}
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[0.65rem] font-mono font-semibold px-2 py-0.5 rounded-full",
            isUp
              ? "bg-risk-high/10 text-risk-high border border-risk-high/20"
              : "bg-risk-unknown/8 text-risk-unknown border border-risk-unknown/15"
          )}
        >
          {isUp ? <TrendingUp size={9} /> : <Minus size={9} />}
          {card.trend}
        </span>
      </div>
    </div>
  );
}
