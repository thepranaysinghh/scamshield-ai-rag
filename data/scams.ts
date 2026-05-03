import type { ScamCardData } from "@/lib/types";

export const RECENT_SCAM_DATA: ScamCardData[] = [
  {
    id: "bank-kyc",
    icon: "🏦",
    title: "Bank KYC Scam",
    description:
      "Fraudsters impersonate bank representatives to collect KYC documents and steal credentials.",
    reportCount: "14,230 reports",
    trend: "↑ 34%",
    trendType: "up",
    category: "Bank Scam",
    bgColor: "rgba(255,23,68,0.1)",
  },
  {
    id: "fake-prize",
    icon: "🎁",
    title: "Fake Prize Lottery",
    description:
      "Victims are told they've won a prize and asked to pay fees or share details to claim it.",
    reportCount: "8,912 reports",
    trend: "↑ 18%",
    trendType: "up",
    category: "Prize Scam",
    bgColor: "rgba(255,214,0,0.08)",
  },
  {
    id: "otp-harvest",
    icon: "🔐",
    title: "OTP Harvesting",
    description:
      "Callers pose as bank officials and trick victims into sharing one-time passwords.",
    reportCount: "22,441 reports",
    trend: "↑ 67%",
    trendType: "up",
    category: "OTP Fraud",
    bgColor: "rgba(124,58,237,0.12)",
  },
  {
    id: "loan-fraud",
    icon: "💰",
    title: "Instant Loan Fraud",
    description:
      "Fake loan apps collect sensitive data and photos for blackmail and identity theft.",
    reportCount: "6,780 reports",
    trend: "↑ 12%",
    trendType: "up",
    category: "Loan Scam",
    bgColor: "rgba(0,200,255,0.08)",
  },
  {
    id: "tech-support",
    icon: "🖥️",
    title: "Tech Support Scam",
    description:
      "Fake alerts about device compromise direct victims to call fraudulent support lines.",
    reportCount: "4,560 reports",
    trend: "→ Stable",
    trendType: "stable",
    category: "Fake Support",
    bgColor: "rgba(0,230,118,0.07)",
  },
  {
    id: "phishing-sms",
    icon: "📧",
    title: "SMS Phishing Links",
    description:
      "Fake bank or government SMS messages with malicious links to capture login credentials.",
    reportCount: "31,100 reports",
    trend: "↑ 89%",
    trendType: "up",
    category: "Phishing",
    bgColor: "rgba(255,109,0,0.08)",
  },
];

export const SITE_STATS = {
  numbersScanned: "2.4M+",
  accuracy: "98.2%",
  scamsBlockedToday: "12K+",
};
