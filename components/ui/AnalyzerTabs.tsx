"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, MessageSquare } from "lucide-react";
import { PhoneChecker } from "./PhoneChecker";
import { MessageChecker } from "./MessageChecker";
import type { AnalyzerTab } from "@/lib/types";
import { cn } from "@/lib/cn";

const TABS: { id: AnalyzerTab; label: string; icon: React.ElementType }[] = [
  { id: "phone", label: "Phone Number Check", icon: Phone },
  { id: "message", label: "Message Check", icon: MessageSquare },
];

export function AnalyzerTabs() {
  const [activeTab, setActiveTab] = useState<AnalyzerTab>("phone");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4 }}
      className="glass-card p-6"
    >
      {/* Tab Buttons */}
      <div className="flex bg-bg-secondary/80 border border-border rounded-xl p-1 mb-6">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-200",
                activeTab === tab.id
                  ? "bg-bg-surface2 text-text border border-border-hover"
                  : "text-text-secondary hover:text-text"
              )}
            >
              <Icon size={14} />
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">
                {tab.id === "phone" ? "Phone" : "Message"}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "phone" ? <PhoneChecker /> : <MessageChecker />}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
