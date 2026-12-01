import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type Crumb = { href: string; label: string };

export function PageHero({ eyebrow, title, intro, crumbs, children }: { eyebrow: string; title: string; intro?: string; crumbs?: Crumb[]; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-navy text-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -right-40 -top-40 size-[34rem] rounded-full border border-gold/10" />
        <div className="absolute -right-20 -top-20 size-[22rem] rounded-full border border-gold/15" />
      </div>
      <div className="container-page relative py-16 sm:py-24">
        {crumbs && (
          <nav aria-label="Fil d'Ariane" className="mb-8">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-ivory/70">
              <li><Link href="/" className="hover:text-gold">Accueil</Link></li>
              {crumbs.map((c) => (
                <li key={c.href} className="flex items-center gap-1.5">
                  <ChevronRight className="size-3" aria-hidden />
                  <Link href={c.href} className="hover:text-gold">{c.label}</Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.1] !text-ivory sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">{intro}</p>}
        {children && <div className="mt-10 flex flex-wrap gap-3">{children}</div>}
      </div>
    </section>
  );
}

export function Section({ children, className, tone = "ivory", id }: { children: ReactNode; className?: string; tone?: "ivory" | "white" | "navy"; id?: string }) {
  const tones = { ivory: "bg-ivory", white: "bg-white", navy: "bg-navy text-ivory" };
  return (
    <section id={id} className={cn(tones[tone], "scroll-mt-24 py-20 sm:py-28", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, align = "left", light, className }: { eyebrow: string; title: string; intro?: string; align?: "left" | "center"; light?: boolean; className?: string }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className={cn("eyebrow", light && "!text-gold")}>{eyebrow}</p>
      <h2 className={cn("mt-4 text-3xl leading-tight sm:text-[2.6rem]", light && "!text-ivory")}>{title}</h2>
      {intro && <p className={cn("mt-5 leading-relaxed", light ? "text-ivory/70" : "text-muted")}>{intro}</p>}
    </div>
  );
}

export function CtaBand({ title = "Confiez-nous vos démarches.", text = "Chaque demande est étudiée de manière confidentielle. Un membre de notre équipe vous recontacte pour convenir d'un premier échange." }: { title?: string; text?: string }) {
  return (
    <section className="bg-navy">
      <div className="container-page flex flex-col items-start justify-between gap-8 py-16 sm:py-20 lg:flex-row lg:items-center">
        <div>
          <span className="gold-rule" />
          <h2 className="mt-5 max-w-2xl text-3xl !text-ivory sm:text-4xl">{title}</h2>
          <p className="mt-3 max-w-xl text-ivory/70">{text}</p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <ButtonLink href="/contact?type=accompagnement#formulaire" variant="gold" size="lg">
            Demander un accompagnement <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href="/demande-de-devis" variant="light" size="lg">Demander un devis</ButtonLink>
        </div>
      </div>
    </section>
  );
}
