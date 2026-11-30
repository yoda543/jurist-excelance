import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { partnerProfessions } from "@/content/company";
import { getPublishedPartners } from "@/lib/data/public-content";
import { publicAssetUrl } from "@/lib/supabase/public";
import { Section, SectionHeading } from "./sections";

/**
 * Présente le réseau de professionnels habilités. Les partenaires nommés
 * n'apparaissent que s'ils ont été publiés depuis l'administration.
 */
export async function PartnersShowcase() {
  const partners = await getPublishedPartners(8);
  return (
    <Section tone="navy">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <SectionHeading
            light
            eyebrow="Partenaires"
            title="Un réseau de professionnels habilités"
            intro="Lorsque votre situation requiert l'intervention d'un professionnel réglementé, nous vous orientons vers des partenaires qualifiés et coordonnons votre dossier."
          />
          <Link href="/partenaires" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-gold hover:text-gold-300">
            Découvrir notre réseau <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="lg:col-span-7">
          {partners.length > 0 ? (
            <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-ivory/10 bg-ivory/10 sm:grid-cols-4">
              {partners.map((p) => {
                const logo = publicAssetUrl(p.logo_path);
                return (
                  <li key={p.id} className="grid min-h-28 place-items-center bg-navy p-5 text-center">
                    {logo ? (
                      <Image src={logo} alt={p.name} width={140} height={56} className="h-12 w-auto object-contain opacity-80 brightness-0 invert" />
                    ) : (
                      <span className="font-display text-lg text-ivory/85">{p.name}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {partnerProfessions.map((p) => (
                <li key={p} className="rounded-md border border-ivory/10 px-4 py-5 text-center text-sm text-ivory/80">{p}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Section>
  );
}
