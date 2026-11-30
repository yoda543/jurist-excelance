import Link from "next/link";
import { cn } from "@/lib/utils";

/** Monogramme + logotype. `tone="light"` pour les fonds bleu nuit. */
export function Logo({ tone = "dark", href = "/", compact = false }: { tone?: "dark" | "light"; href?: string; compact?: boolean }) {
  const text = tone === "light" ? "text-ivory" : "text-navy";
  return (
    <Link href={href} className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap" aria-label="Juris-Excellence — accueil">
      <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden>
        <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="2" fill={tone === "light" ? "transparent" : "#101E35"} stroke="#D4AF67" strokeWidth="1.5" />
        <text x="20" y="26.5" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="18" fontWeight="600" fill="#D4AF67" letterSpacing="0.5">
          JE
        </text>
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={cn("font-display text-[1.35rem] font-semibold tracking-wide", text)}>Juris-Excellence</span>
          <span className={cn("mt-1 text-[0.62rem] font-medium uppercase tracking-[0.22em]", tone === "light" ? "text-gold" : "text-gold-700")}>
            Conseil &amp; Assistance
          </span>
        </span>
      )}
    </Link>
  );
}
