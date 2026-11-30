import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { BIG_ITI_URL, bigItiDomains } from "@/content/big-iti";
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
