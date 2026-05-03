"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-bg/85 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-[60px] flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-purple flex items-center justify-center flex-shrink-0"
          >
            <Shield size={16} strokeWidth={2.5} className="text-bg" />
          </motion.div>
          <span className="font-display font-extrabold text-[1.05rem] tracking-tight text-text">
            Scam<span className="text-accent">Shield</span> AI
          </span>
          <span className="bg-accent/10 border border-accent/20 text-accent text-[0.62rem] px-2 py-0.5 rounded-full font-mono hidden sm:block">
            BETA
          </span>
        </Link>

        {/* Nav Links */}
        <ul className="flex gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "text-sm font-medium px-3.5 py-1.5 rounded-lg transition-all duration-200 block",
                    isActive
                      ? "text-accent bg-accent/10"
                      : "text-text-secondary hover:text-accent hover:bg-accent/8"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
