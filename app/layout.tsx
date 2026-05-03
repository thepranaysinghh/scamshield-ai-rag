import type { Metadata } from "next";
import { Inter, Space_Mono, Syne } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BackgroundEffects } from "@/components/ui/BackgroundEffects";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-space-mono",
  display: "swap",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScamShield AI | Detect Scam Calls & Fraudulent Messages",
  description:
    "AI-powered platform to detect scam phone numbers and suspicious messages. Get instant risk scores and protect yourself from fraud.",
  keywords: ["scam detector", "fraud detection", "spam calls", "phishing", "cybersecurity"],
  openGraph: {
    title: "ScamShield AI",
    description: "Detect scam calls, spam numbers, and fraudulent messages instantly.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceMono.variable} ${syne.variable}`}>
      <body className="bg-bg text-text font-sans min-h-screen overflow-x-hidden">
        <BackgroundEffects />
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
