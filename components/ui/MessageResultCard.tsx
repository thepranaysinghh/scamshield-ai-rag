"use client";

import { Info, AlertTriangle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { MessageAnalysisResult, RiskLevel } from "@/lib/types";
import { cn } from "@/lib/cn";

interface Props {
  result: MessageAnalysisResult;
}

const RISK_META: Record<
  RiskLevel,
  { label: string; color: string; badgeClass: string; Icon: React.ElementType }
> = {
  safe: { label: "SAFE", color: "#00e676", badgeClass: "badge-safe", Icon: CheckCircle2 },
  unknown: { label: "UNKNOWN", color: "#ffd600", badgeClass: "badge-unknown", Icon: HelpCircle },
  suspicious: { label: "SUSPICIOUS", color: "#ff6d00", badgeClass: "badge-suspicious", Icon: AlertTriangle },
  high_risk: { label: "HIGH RISK", color: "#ff1744", badgeClass: "badge-highrisk", Icon: XCircle },
};

export function MessageResultCard({ result }: Props) {
  const meta = RISK_META[result.riskLevel];
  const { Icon } = meta;

  return (
    <div className="glass-card-sm p-5 space-y-4">
      {/* Top row: probability + type */}
      <div className="flex justify-between items-start gap-4 flex-wrap">
        <div>
          <div className="text-[0.7rem] text-text-tertiary font-mono tracking-widest uppercase mb-1">
            Scam Probability
          </div>
          <div
            className="font-mono font-bold leading-none"
            style={{ fontSize: "2.2rem", color: meta.color }}
          >
            {result.score}%
          </div>
        </div>
        <div className="text-right">
          <div className="text-[0.7rem] text-text-tertiary font-mono tracking-widest uppercase mb-1">
            Scam Type
          </div>
          <span className="inline-block bg-accent-purple/12 border border-accent-purple/25 text-purple-300 text-[0.75rem] font-mono font-semibold px-3.5 py-1.5 rounded-full">
            {result.scamType}
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-bg-secondary/80 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-[0.8s] ease-out"
          style={{
            width: `${result.score}%`,
            background: `linear-gradient(90deg, ${meta.color}99, ${meta.color})`,
          }}
        />
      </div>

      {/* Badge */}
      <span className={cn("badge text-xs font-mono tracking-wider", meta.badgeClass)}>
        <Icon size={11} />
        {meta.label}
      </span>

      <div className="border-t border-border" />

      {/* Reasons */}
      <div>
        <div className="text-[0.7rem] text-text-tertiary font-mono tracking-widest uppercase mb-2.5">
          Detection Reasons
        </div>
        <ul className="space-y-2">
          {result.reasons.map((reason, i) => (
            <li
              key={i}
              className="flex items-center gap-2.5 text-[0.82rem] text-text-secondary bg-bg-secondary/60 border border-border rounded-lg px-3.5 py-2.5"
            >
              <span
                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ background: meta.color }}
              />
              {reason}
            </li>
          ))}
        </ul>
      </div>

      {/* Detected keywords */}
      {result.detectedKeywords && result.detectedKeywords.length > 0 && (
        <div>
          <div className="text-[0.7rem] text-text-tertiary font-mono tracking-widest uppercase mb-2">
            Flagged Keywords
          </div>
          <div className="flex flex-wrap gap-1.5">
            {result.detectedKeywords.map((kw) => (
              <span
                key={kw}
                className="text-[0.68rem] font-mono px-2 py-1 rounded-md"
                style={{
                  background: `${meta.color}15`,
                  color: meta.color,
                  border: `1px solid ${meta.color}30`,
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Suggested Action */}
      {result.score > 20 && (
        <div className="bg-accent/5 border border-accent/15 rounded-xl p-4 flex gap-3 items-start">
          <Info size={15} className="text-accent flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-[0.7rem] text-accent font-mono font-semibold tracking-widest uppercase mb-1.5">
              Suggested Action
            </div>
            <p className="text-[0.82rem] text-text-secondary leading-relaxed">
              {result.suggestedAction}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
