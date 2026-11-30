import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowUpRight } from "lucide-react";

export function StatCard({ label, value, icon: Icon, href, hint }: { label: string; value: string | number; icon: LucideIcon; href?: string; hint?: string }) {
  const content = (
    <>
      <div className="flex items-start justify-between">
        <span className="grid size-10 place-items-center rounded-md bg-navy text-gold">
          <Icon className="size-[18px]" aria-hidden />
        </span>
        {href && <ArrowUpRight className="size-4 text-muted transition-colors group-hover:text-gold-700" aria-hidden />}
      </div>
      <p className="mt-5 font-display text-4xl leading-none text-navy">{value}</p>
      <p className="mt-2 text-sm font-medium text-anthracite">{label}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </>
  );
  const cls = "group block rounded-lg border border-navy/10 bg-white p-5 shadow-[var(--shadow-card)] transition-colors";
  return href ? <Link href={href} className={`${cls} hover:border-gold/60`}>{content}</Link> : <div className={cls}>{content}</div>;
}
