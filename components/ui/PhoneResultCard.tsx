"use client";

import { AlertTriangle, CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import type { PhoneAnalysisResult, RiskLevel } from "@/lib/types";
import { cn } from "@/lib/cn";

interface Props {
  result: PhoneAnalysisResult;
  phoneNumber: string;
}

const RISK_CONFIG: Record<
  RiskLevel,
  { label: string; description: string; color: string; badgeClass: string; Icon: React.ElementType }
> = {
  safe: {
    label: "SAFE",
    description: "This appears to be a legitimate number with no reported issues.",
    color: "#00e676",
    badgeClass: "badge-safe",
    Icon: CheckCircle2,
  },
  unknown: {
    label: "UNKNOWN",
    description: "Insufficient data. Exercise caution before answering.",
    color: "#ffd600",
    badgeClass: "badge-unknown",
    Icon: HelpCircle,
  },
  suspicious: {
    label: "SUSPICIOUS",
    description: "Multiple risk signals detected. Avoid sharing personal info.",
    color: "#ff6d00",
    badgeClass: "badge-suspicious",
    Icon: AlertTriangle,
  },
  high_risk: {
    label: "HIGH RISK",
    description: "Likely scam or spam caller. Do not engage or share any information.",
    color: "#ff1744",
    badgeClass: "badge-highrisk",
    Icon: XCircle,
  },
};

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 38;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;

  return (
    <svg width={100} height={100} className="flex-shrink-0">
      {/* Track */}
      <circle
        cx={50}
        cy={50}
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.05)"
        strokeWidth={7}
      />
      {/* Fill */}
      <circle
        cx={50}
        cy={50}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeDasharray={`${fill} ${circ}`}
        strokeDashoffset={circ * 0.25}
        strokeLinecap="round"
        style={{
          transition: "stroke-dasharray 1s ease",
          filter: `drop-shadow(0 0 6px ${color}60)`,
        }}
      />
      {/* Score text */}
      <text
        x={50}
        y={45}
        textAnchor="middle"
        fill={color}
        fontSize={20}
        fontWeight={700}
        fontFamily="Space Mono, monospace"
      >
        {score}
      </text>
      <text
        x={50}
        y={61}
        textAnchor="middle"
        fill="#4a6080"
        fontSize={9}
        fontFamily="Space Mono, monospace"
      >
        RISK
      </text>
    </svg>
  );
}

export function PhoneResultCard({ result, phoneNumber }: Props) {
  const config = RISK_CONFIG[result.riskLevel];
  const { Icon } = config;

  return (
    <div className="glass-card-sm p-5">
      {/* Header: ring + meta */}
      <div className="flex items-center gap-6 mb-5">
        <ScoreRing score={result.score} color={config.color} />
        <div>
          <span
            className={cn("badge text-xs font-mono tracking-wider", config.badgeClass)}
          >
            <Icon size={11} />
            {config.label}
          </span>
          <div className="font-mono text-text-secondary text-sm mt-2 mb-1">
            {phoneNumber}
          </div>
          <p className="text-xs text-text-tertiary leading-relaxed max-w-[240px]">
            {config.description}
          </p>
        </div>
      </div>

      {/* Extra meta */}
      {(result.reportCount !== undefined || result.lastReported) && (
        <div className="flex gap-3 flex-wrap mb-4">
          {result.reportCount !== undefined && (
            <div className="bg-bg-secondary/60 border border-border rounded-lg px-3 py-1.5 text-xs">
              <span className="text-text-tertiary">Reports: </span>
              <span className="text-text font-medium font-mono">{result.reportCount.toLocaleString()}</span>
            </div>
          )}
          {result.lastReported && (
            <div className="bg-bg-secondary/60 border border-border rounded-lg px-3 py-1.5 text-xs">
              <span className="text-text-tertiary">Last reported: </span>
              <span className="text-text font-medium">{result.lastReported}</span>
            </div>
          )}
          {result.numberType && result.numberType !== "Unknown" && (
            <div className="bg-bg-secondary/60 border border-border rounded-lg px-3 py-1.5 text-xs">
              <span className="text-text-tertiary">Type: </span>
              <span className="text-text font-medium">{result.numberType}</span>
            </div>
          )}
        </div>
      )}

      <div className="border-t border-border mb-4" />

      {/* Reasons */}
      <div className="text-[0.73rem] text-text-tertiary font-mono tracking-widest mb-3 uppercase">
        Risk Signals Detected
      </div>
      <ul className="space-y-2">
        {result.reasons.map((reason, i) => (
          <li
            key={i}
            className="flex items-center gap-2.5 text-[0.82rem] text-text-secondary bg-bg-secondary/60 border border-border rounded-lg px-3.5 py-2.5"
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{ background: config.color }}
            />
            {reason}
          </li>
        ))}
      </ul>
    </div>
  );
}
