import { AlertTriangle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-bg/90 border-t border-border mt-auto">
      <div className="max-w-4xl mx-auto px-4 py-5 text-center">
        <div className="flex items-start justify-center gap-2.5">
          <AlertTriangle
            size={14}
            className="text-risk-unknown flex-shrink-0 mt-0.5"
          />
          <p className="text-[0.73rem] text-text-tertiary leading-relaxed">
            <span className="text-text-secondary font-medium">
              Cyber Safety Disclaimer:
            </span>{" "}
            ScamShield AI is an informational tool only. Risk scores are based on
            heuristic analysis and should not be considered legal or law
            enforcement determinations. If you believe you are a victim of fraud,
            contact{" "}
            <span className="text-text-secondary">
              National Cyber Crime Helpline: 1930
            </span>{" "}
            or visit{" "}
            <span className="text-accent">cybercrime.gov.in</span>. Never share
            OTPs, passwords, or banking credentials with anyone.
          </p>
        </div>
        <p className="text-[0.68rem] text-text-tertiary mt-3">
          © 2024 ScamShield AI · Built for cyber safety awareness
        </p>
      </div>
    </footer>
  );
}
