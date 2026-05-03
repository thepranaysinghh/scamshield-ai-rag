"use client";

import { HeroSection } from "@/components/ui/HeroSection";
import { AnalyzerTabs } from "@/components/ui/AnalyzerTabs";
import { RecentScamsSection } from "@/components/ui/RecentScamsSection";

export default function HomePage() {
  return (
    <div className="relative pb-20">
      <HeroSection />
      <div className="max-w-[700px] mx-auto px-4 -mt-4">
        <AnalyzerTabs />
      </div>
      <RecentScamsSection />
    </div>
  );
}
