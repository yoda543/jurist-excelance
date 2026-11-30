import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Service } from "@/content/services";
import { ServiceIllustration } from "./service-illustration";

/** Carte de prestation : image, icône, nom, description, « En savoir plus ». */
export function ServiceCard({ service, compact = false }: { service: Service; compact?: boolean }) {
  return (
    <Link
      href={`/services/${service.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-navy/10 bg-white transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-[0_12px_32px_rgb(16_30_53/0.10)]"
    >
      <div className="relative">
        <ServiceIllustration category={service.category} alt={service.title} className="aspect-[16/10] w-full" />
        <span className="absolute left-4 top-4 rounded-full bg-navy/80 px-2.5 py-1 font-display text-xs text-gold backdrop-blur">{service.number}</span>
        {service.entity === "big_iti" && (
          <span className="absolute right-4 top-4 rounded-full bg-gold px-2.5 py-1 text-[0.65rem] font-bold tracking-widest text-navy">BIG ITI</span>
        )}
        {service.kind === "formule" && (
          <span className="absolute right-4 top-4 rounded-full border border-gold/60 bg-navy/80 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-gold">Formule</span>
        )}
        <span className="absolute -bottom-6 left-6 grid size-12 place-items-center rounded-md border-2 border-white bg-navy text-gold shadow-md">
          <service.icon className="size-5" aria-hidden />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 pt-9">
        <h3 className={compact ? "text-xl leading-snug" : "text-[1.4rem] leading-snug"}>{service.shortTitle}</h3>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{service.summary}</p>
        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-navy">
          En savoir plus <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
