import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { BIG_ITI_URL, bigItiDomains, bigItiSummary } from "@/content/big-iti";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

export function BigItiButton({ className, variant = "gold" }: { className?: string; variant?: "gold" | "primary" | "outline" }) {
  return (
    <a href={BIG_ITI_URL} target="_blank" rel="noopener noreferrer" className={buttonClasses(variant, "lg", cn("h-auto min-h-12 w-full whitespace-normal py-3 text-center sm:w-auto", className))}>
      Découvrir toutes les solutions BIG ITI <ArrowUpRight className="size-4" aria-hidden />
    </a>
  );
}

/** Les 10 domaines de BIG ITI, chacun avec ses prestations et un lien de demande. */
export function BigItiDomains({ withRequestLinks = true }: { withRequestLinks?: boolean }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {bigItiDomains.map((d, i) => (
        <Reveal as="li" key={d.key} delay={(i % 3) * 60} className={cn("flex flex-col rounded-lg border border-navy/10 bg-white p-6", d.key === "marketing_digital" && "sm:col-span-2 xl:col-span-1 xl:row-span-2")}>
          <div className="flex items-center gap-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-md bg-navy text-gold"><d.icon className="size-5" aria-hidden /></span>
            <div>
              <p className="font-display text-sm text-gold-700">{d.letter}.</p>
              <h3 className="text-xl leading-tight">{d.title}</h3>
            </div>
          </div>
          <ul className="mt-5 flex-1 space-y-2">
            {d.items.map((it) => (
              <li key={it} className="flex gap-2.5 text-sm text-anthracite"><Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />{it}</li>
            ))}
          </ul>
          {withRequestLinks && (
            <Link href={`/contact?type=devis&service=solutions-informatiques-digitales&domaine=${d.key}#formulaire`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-gold-700">
              Demander un devis <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </Reveal>
      ))}
    </ul>
  );
}

export function BigItiNotice({ className }: { className?: string }) {
  return (
    <p className={cn("rounded-md border border-navy/10 bg-ivory p-4 text-sm leading-relaxed text-muted", className)}>
      <strong className="text-navy">BIG ITI</strong> est l&apos;entité technologique du groupe <strong className="text-navy">LBF DISTRIBUTION</strong>. Elle réalise ses propres prestations technologiques et en assume l&apos;entière responsabilité ; JURIS-EXCELLENCE vous oriente et transmet votre demande.
    </p>
  );
}

/**
 * Bloc « BIG ITI — Expertise technologique du groupe » :
 * 10 domaines d'expertise technologique, chacun menant à une demande de devis.
 */
export function BigItiExpertise({ id = "big-iti" }: { id?: string }) {
  return (
    <section id={id} className="scroll-mt-24 bg-navy py-20 text-ivory sm:py-28">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 px-4 py-1.5 text-xs font-bold tracking-[0.2em] text-gold">
            BIG ITI · GROUPE LBF DISTRIBUTION
          </p>
          <h2 className="mt-6 text-3xl leading-tight !text-ivory sm:text-[2.8rem]">BIG ITI — Expertise technologique du groupe</h2>
          <p className="mt-4 font-display text-2xl text-gold">10 domaines d&apos;expertise technologique</p>
          <p className="mt-4 text-sm leading-relaxed text-ivory/70 sm:text-base">{bigItiSummary}.</p>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {bigItiDomains.map((d, i) => (
            <Reveal as="li" key={d.key} delay={(i % 5) * 50}>
              <Link
                href={`/contact?type=devis&service=solutions-informatiques-digitales&domaine=${d.key}#formulaire`}
                className="group flex h-full flex-col items-center gap-3 rounded-lg border border-ivory/10 bg-navy-800 px-4 py-6 text-center transition-colors hover:border-gold/60 hover:bg-navy-700"
              >
                <span className="grid size-12 place-items-center rounded-md border border-gold/30 text-gold transition-colors group-hover:bg-gold group-hover:text-navy">
                  <d.icon className="size-5" aria-hidden />
                </span>
                <span className="font-display text-sm text-gold/70">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-sm font-medium leading-snug text-ivory">{d.shortLabel}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <div className="mt-12 flex flex-col items-center gap-4">
          <BigItiButton />
          <p className="max-w-2xl text-center text-xs leading-relaxed text-ivory/50">
            BIG ITI est l&apos;entité technologique du groupe LBF DISTRIBUTION ; elle réalise ses propres prestations et en assume la responsabilité.
          </p>
        </div>
      </div>
    </section>
  );
}
