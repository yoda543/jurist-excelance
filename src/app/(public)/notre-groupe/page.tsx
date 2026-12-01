import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { BigItiButton } from "@/components/public/big-iti";
import { GroupEntities } from "@/components/public/group-entities";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { BIG_ITI_URL, bigItiDomains } from "@/content/big-iti";
import { domains } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Notre groupe : LBF DISTRIBUTION et ses entités",
  description: "LBF DISTRIBUTION, structure mère, et ses entités : JURIS-EXCELLENCE (assistance administrative, RH) et BIG ITI (IA, cybersécurité, marketing digital).",
  path: "/notre-groupe",
});

const juris = domains.filter((d) => d.entity === "juris_excellence");

export default function GroupPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Notre groupe", path: "/notre-groupe" }])} />
      <PageHero
        eyebrow="Notre groupe"
        title="LBF DISTRIBUTION et ses entités spécialisées"
        intro="Un groupe, deux entités aux offres distinctes : JURIS-EXCELLENCE pour l'assistance administrative et l'accompagnement professionnel, BIG ITI pour la technologie et l'innovation."
        crumbs={[{ href: "/notre-groupe", label: "Notre groupe" }]}
      />
      <GroupEntities tone="white" />

      <Section>
        <SectionHeading eyebrow="Deux entités, deux offres" title="Qui fait quoi ?" intro="Chaque entité répond de ses propres prestations. Vous choisissez la catégorie de votre demande, elle est transmise à l'entité compétente." />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <Reveal className="rounded-lg border border-navy/10 bg-white p-8">
            <p className="eyebrow">JURIS-EXCELLENCE</p>
            <h3 className="mt-3 text-3xl">Assistance et accompagnement</h3>
            <ul className="mt-6 space-y-2.5">
              {juris.map((s) => <li key={s.slug} className="flex gap-2.5 text-sm text-anthracite"><Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />{s.shortTitle}</li>)}
              <li className="flex gap-2.5 text-sm text-anthracite"><Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />Formules : abonnement mensuel et prestations à la carte</li>
            </ul>
            <ButtonLink href="/services" className="mt-8">Découvrir nos services</ButtonLink>
          </Reveal>
          <Reveal delay={90} className="rounded-lg bg-navy p-8 text-ivory">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">BIG ITI — entité technologique</p>
            <h3 className="mt-3 text-3xl !text-ivory">Technologie et innovation</h3>
            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {bigItiDomains.map((d) => <li key={d.key} className="flex gap-2.5 text-sm text-ivory/85"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />{d.title}</li>)}
            </ul>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/big-iti" variant="gold">Voir les domaines BIG ITI</ButtonLink>
              <a href={BIG_ITI_URL} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center justify-center rounded-md border border-ivory/30 px-5 text-sm font-medium text-ivory transition-colors hover:border-gold hover:text-gold">big-iti.com ↗</a>
            </div>
          </Reveal>
        </div>
        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-muted">
          JURIS-EXCELLENCE ne réalise pas directement les prestations technologiques : elles sont assurées par BIG ITI, sous sa propre responsabilité. Réciproquement, BIG ITI n&apos;intervient pas dans l&apos;assistance administrative de JURIS-EXCELLENCE.
        </p>
      </Section>
      <Section tone="white" className="!py-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-2xl text-muted">Découvrez l&apos;ensemble des solutions technologiques du groupe sur le site de BIG ITI.</p>
          <BigItiButton variant="primary" />
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
