import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { groupEntities } from "@/content/entities";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/layout/logo";
import { Section, SectionHeading } from "./sections";
import { Reveal } from "./reveal";

function EntityMark({ k, dark = true }: { k: string; dark?: boolean }) {
  if (k === "lbf") {
    return <Image src="/images/brand/logo-lbf.png" alt="Logo LBF" width={96} height={98} className="size-24 rounded-md object-cover" />;
  }
  if (k === "juris") return <Logo tone={dark ? "light" : "dark"} compact mark="je" href="/" />;
  return (
    <span className="grid size-12 place-items-center rounded-md border border-gold/40 bg-navy font-sans text-[0.7rem] font-bold tracking-[0.18em] text-gold">BIG<br />ITI</span>
  );
}

/** Section « Nos entités » : le groupe LBF DISTRIBUTION, JURIS-EXCELLENCE et BIG ITI. */
export function GroupEntities({ tone = "navy" }: { tone?: "navy" | "white" }) {
  const dark = tone === "navy";
  const lbf = groupEntities[0]!;
  const children = groupEntities.slice(1);
  return (
    <Section tone={dark ? "navy" : "white"} id="nos-entites">
      <SectionHeading light={dark} eyebrow="Nos entités" title="Un groupe, des expertises complémentaires" align="center"
        intro="JURIS-EXCELLENCE et BIG ITI font partie du groupe LBF DISTRIBUTION. Chaque entité propose ses propres offres et répond de ses prestations." />
      <Reveal className="mx-auto mt-14 max-w-3xl">
        <div className={cn("flex flex-col items-center gap-6 rounded-lg border p-8 text-center sm:flex-row sm:text-left", dark ? "border-gold/30 bg-ivory/[0.03]" : "border-navy/10 bg-ivory")}>
          <EntityMark k="lbf" />
          <div>
            <p className={cn("text-xs font-semibold uppercase tracking-[0.18em]", dark ? "text-gold" : "text-gold-700")}>{lbf.role}</p>
            <h3 className={cn("mt-1 text-3xl", dark && "!text-ivory")}>{lbf.name}</h3>
            <p className={cn("mt-2 text-sm leading-relaxed", dark ? "text-ivory/70" : "text-muted")}>{lbf.description}</p>
          </div>
        </div>
      </Reveal>
      <div aria-hidden className="mx-auto hidden h-10 w-px bg-gold/40 md:block" />
      <div aria-hidden className="mx-auto hidden h-px max-w-xl bg-gold/40 md:block" />
      <ul className="mt-6 grid gap-6 md:mt-0 md:grid-cols-2 md:pt-10">
        {children.map((e, i) => (
          <Reveal as="li" key={e.key} delay={i * 90} className={cn("flex flex-col rounded-lg border p-8", dark ? "border-ivory/10 bg-navy-800" : "border-navy/10 bg-white")}>
            <div className="flex items-center justify-between gap-4">
              <EntityMark k={e.key} dark={dark} />
              <span className={cn("rounded-full px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider", dark ? "bg-gold/15 text-gold" : "bg-gold-100 text-gold-800")}>{e.role}</span>
            </div>
            <h3 className={cn("mt-6 text-3xl", dark && "!text-ivory")}>{e.name}</h3>
            <p className={cn("mt-3 leading-relaxed", dark ? "text-ivory/70" : "text-muted")}>{e.description}</p>
            <ul className="mt-6 flex flex-1 flex-wrap content-start gap-2">
              {e.activities.map((a) => (
                <li key={a} className={cn("rounded-full border px-3 py-1 text-xs", dark ? "border-ivory/15 text-ivory/80" : "border-navy/15 text-anthracite")}>{a}</li>
              ))}
            </ul>
            {e.link && (
              e.link.external ? (
                <a href={e.link.href} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-gold-300">
                  {e.link.label} <ArrowUpRight className="size-4" aria-hidden />
                </a>
              ) : (
                <Link href={e.link.href} className={cn("mt-8 inline-flex items-center gap-2 text-sm font-semibold", dark ? "text-gold hover:text-gold-300" : "text-navy hover:text-gold-700")}>
                  {e.link.label} <ArrowUpRight className="size-4" aria-hidden />
                </Link>
              )
            )}
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
