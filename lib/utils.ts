/**
 * ScamShield AI — utils.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Mock heuristic functions have been replaced by the real RAG pipeline in
 * lib/rag-pipeline.ts.  This file now only exports shared helpers used by
 * UI components (getRiskLevel, getRiskStatus).
 */

import type { RiskLevel } from "./types";

export function getRiskLevel(score: number): RiskLevel {
  if (score < 25) return "safe";
  if (score < 50) return "unknown";
  if (score < 75) return "suspicious";
  return "high_risk";
}

export interface RiskStatus {
  label: string;
  description: string;
  color: string;
  badgeClass: string;
}

export function getRiskStatus(level: RiskLevel): RiskStatus {
  switch (level) {
    case "safe":
      return {
        label: "Safe",
        description: "No known scam indicators found",
        color: "#00e676",
        badgeClass: "badge-safe",
      };
    case "unknown":
      return {
        label: "Unknown",
        description: "Insufficient data — exercise caution",
        color: "#ffd600",
        badgeClass: "badge-unknown",
      };
    case "suspicious":
      return {
        label: "Suspicious",
        description: "Multiple risk signals detected",
        color: "#ff9100",
        badgeClass: "badge-suspicious",
      };
    case "high_risk":
      return {
        label: "High Risk",
        description: "Strong scam indicators — do not engage",
        color: "#ff1744",
        badgeClass: "badge-high-risk",
      };
  }
}
