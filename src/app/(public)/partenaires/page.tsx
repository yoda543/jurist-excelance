import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Image from "next/image";
import { ExternalLink, Handshake } from "lucide-react";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { partnerProfessions } from "@/content/company";
import { getPublishedPartners } from "@/lib/data/public-content";
import { publicAssetUrl } from "@/lib/supabase/public";

export const metadata: Metadata = pageMetadata({
  title: "Partenaires professionnels à Abidjan",
  description: "Le réseau de professionnels habilités partenaires de JURIS-EXCELLENCE : avocats, notaires, experts-comptables et spécialistes, à Abidjan.",
  path: "/partenaires",
});
export const revalidate = 300;

export default async function PartnersPage() {
  const partners = await getPublishedPartners();
  return (
    <>
      <PageHero
        eyebrow="Partenaires"
        title="Un réseau de professionnels habilités"
        intro="Pour les actes et prestations relevant de professions réglementées, nous collaborons avec des professionnels qualifiés, qui interviennent sous leur propre responsabilité."
        crumbs={[{ href: "/partenaires", label: "Partenaires" }]}
      />
      <Section tone="white">
        <SectionHeading eyebrow="Notre réseau" title="Les professions mobilisées selon vos besoins" />
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {partnerProfessions.map((p) => (
            <li key={p} className="rounded-md border border-navy/10 bg-ivory px-4 py-5 text-center text-sm font-medium text-navy">{p}</li>
          ))}
        </ul>

        <div className="mt-16">
          {partners.length === 0 ? (
            <div className="flex flex-col items-center rounded-lg border border-navy/10 bg-ivory px-6 py-14 text-center">
              <span className="grid size-12 place-items-center rounded-full border border-gold/40 bg-gold-50 text-gold-700"><Handshake className="size-5" aria-hidden /></span>
              <p className="mt-4 font-medium text-navy">Nos partenaires seront présentés prochainement.</p>
              <p className="mt-1 max-w-md text-sm text-muted">Les partenaires apparaissent ici après validation de leur accord de publication.</p>
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((p, i) => {
                const logo = publicAssetUrl(p.logo_path);
                return (
                  <Reveal as="li" key={p.id} delay={(i % 3) * 70} className="flex flex-col rounded-lg border border-navy/10 bg-ivory p-7">
                    <div className="flex h-16 items-center">
                      {logo ? <Image src={logo} alt={`Logo ${p.name}`} width={160} height={64} className="h-14 w-auto object-contain" /> : <span className="font-display text-2xl text-navy">{p.name}</span>}
                    </div>
                    {logo && <p className="mt-4 font-medium text-navy">{p.name}</p>}
                    {p.category && <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gold-700">{p.category}</p>}
                    {p.description && <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>}
                    {p.website_url && (
                      <a href={p.website_url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold-700">
                        Site web <ExternalLink className="size-3.5" aria-hidden />
                      </a>
                    )}
                  </Reveal>
                );
              })}
            </ul>
          )}
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>
      <CtaBand />
    </>
  );
}
