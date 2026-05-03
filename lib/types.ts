// Risk levels
export type RiskLevel = "safe" | "unknown" | "suspicious" | "high_risk";

// Scam types — includes benign classifications for low-confidence results
export type ScamType =
  | "Bank Scam"
  | "Prize Scam"
  | "OTP Fraud"
  | "Loan Scam"
  | "Fake Support"
  | "Phishing"
  | "General Message"
  | "Benign / Safe Message"
  | "Unknown";

// Phone number analysis result
export interface PhoneAnalysisResult {
  score: number;
  riskLevel: RiskLevel;
  reasons: string[];
  reportCount?: number;
  lastReported?: string;
  numberType?: string;
}

// Message analysis result
export interface MessageAnalysisResult {
  score: number;
  riskLevel: RiskLevel;
  scamType: ScamType;
  reasons: string[];
  suggestedAction: string;
  detectedKeywords?: string[];
}

// Risk status display info
export interface RiskStatus {
  label: string;
  description: string;
  color: string;
  badgeClass: string;
}

// Scam card data type
export interface ScamCardData {
  id: string;
  icon: string;
  title: string;
  description: string;
  reportCount: string;
  trend: string;
  trendType: "up" | "stable" | "down";
  category: ScamType;
  bgColor: string;
}

// Tab type
export type AnalyzerTab = "phone" | "message";