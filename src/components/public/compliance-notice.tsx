import { ShieldCheck } from "lucide-react";
import { COMPLIANCE_TEXT } from "@/content/company";
import { cn } from "@/lib/utils";

/** Mention de conformité : la structure n'est pas un cabinet d'avocats. */
export function ComplianceNotice({ tone = "light", className }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <aside
      aria-label="Cadre d'intervention"
      className={cn(
        "flex gap-4 rounded-lg border p-5 text-sm leading-relaxed",
        tone === "light" ? "border-gold/40 bg-gold-50 text-anthracite" : "border-ivory/10 bg-ivory/[0.03] text-ivory/65",
        className,
      )}
    >
      <ShieldCheck className={cn("mt-0.5 size-5 shrink-0", tone === "light" ? "text-gold-700" : "text-gold")} aria-hidden />
      <div>
        <p className={cn("font-semibold", tone === "light" ? "text-navy" : "text-ivory")}>Cadre de notre intervention</p>
        <p className="mt-1">{COMPLIANCE_TEXT}</p>
      </div>
    </aside>
  );
}
