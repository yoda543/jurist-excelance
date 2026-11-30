import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PageHero({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy text-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 border-l border-gold/15 lg:block" />
      <div className="container-page relative py-20 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
        <h1 className="mt-5 max-w-3xl text-4xl leading-[1.1] text-ivory sm:text-5xl lg:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/75 sm:text-lg">{intro}</p>}
      </div>
    </section>
  );
}

export function Section({ children, className, tone = "ivory", id }: { children: ReactNode; className?: string; tone?: "ivory" | "white" | "navy"; id?: string }) {
  const tones = { ivory: "bg-ivory", white: "bg-white", navy: "bg-navy text-ivory" };
  return (
    <section id={id} className={cn(tones[tone], "py-20 sm:py-24", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, intro, align = "left", light }: { eyebrow: string; title: string; intro?: string; align?: "left" | "center"; light?: boolean }) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <p className={cn("eyebrow", light && "!text-gold")}>{eyebrow}</p>
      <h2 className={cn("mt-4 text-3xl leading-tight sm:text-4xl", light && "!text-ivory")}>{title}</h2>
      {intro && <p className={cn("mt-4 leading-relaxed", light ? "text-ivory/70" : "text-muted")}>{intro}</p>}
    </div>
  );
}

export function CtaBand() {
  return (
    <section className="bg-navy">
      <div className="container-page flex flex-col items-start justify-between gap-8 py-16 lg:flex-row lg:items-center">
        <div>
          <span className="gold-rule" />
          <h2 className="mt-5 max-w-2xl text-3xl !text-ivory sm:text-4xl">Exposez-nous votre situation.</h2>
          <p className="mt-3 max-w-xl text-ivory/70">
            Chaque demande est étudiée de manière confidentielle par un membre du cabinet, qui vous recontacte pour convenir d&apos;un premier échange.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/contact" variant="gold" size="lg">
            Nous contacter <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href="/espace-client/inscription" variant="light" size="lg">Créer un espace client</ButtonLink>
        </div>
      </div>
    </section>
  );
}
