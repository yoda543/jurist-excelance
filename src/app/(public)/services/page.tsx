import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Building2, Check, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { BigItiExpertise } from "@/components/public/big-iti";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { GroupEntities } from "@/components/public/group-entities";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { ServiceIllustration } from "@/components/public/service-illustration";
import { approach } from "@/content/company";
import { domains, formulas, requestHref } from "@/content/services";

export const metadata: Metadata = pageMetadata({
  title: "Nos offres et services à Abidjan",
  description: "6 domaines et 2 formules : assistance administrative, mise en relation, prêt bancaire, coaching, solutions digitales BIG ITI, RH, abonnement mensuel.",
  path: "/services",
});

const anchors = [
  { id: "domaines", label: "Domaines de prestations" },
  { id: "big-iti", label: "BIG ITI — Expertise technologique" },
  { id: "formules", label: "Formules" },
  { id: "methode", label: "Méthode" },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos offres"
        title="6 domaines de prestations + 2 formules commerciales"
        intro="Un accompagnement administratif, professionnel et organisationnel complet, complété par les solutions technologiques de BIG ITI."
        crumbs={[{ href: "/services", label: "Services" }]}
      >
        <ButtonLink href="/demande-de-devis" variant="gold" size="lg">Demander un devis</ButtonLink>
        <ButtonLink href="#domaines" variant="light" size="lg">Parcourir les offres</ButtonLink>
      </PageHero>

      <nav aria-label="Sommaire" className="sticky top-20 z-20 border-b border-navy/10 bg-white/95 backdrop-blur">
        <ul className="container-page flex gap-6 overflow-x-auto py-4 text-sm whitespace-nowrap [scrollbar-width:none]">
          {anchors.map((a) => <li key={a.id}><a href={`#${a.id}`} className="text-muted transition-colors hover:text-navy">{a.label}</a></li>)}
        </ul>
      </nav>

      {/* DOMAINES */}
      <Section tone="white" id="domaines">
        <SectionHeading eyebrow="6 domaines de prestations" title="Nos domaines d'intervention" />
        <div className="mt-12 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
          {domains.map((s, i) => <Reveal key={s.slug} delay={(i % 3) * 70}><ServiceCard service={s} /></Reveal>)}
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>

      {/* BIG ITI */}
      <BigItiExpertise />
      <Section tone="white" className="!py-12">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <p className="max-w-2xl text-muted">
            À travers BIG ITI, notre entité spécialisée dans les technologies et l&apos;innovation, nous accompagnons les entreprises et les particuliers dans leur transformation numérique.
          </p>
          <ButtonLink href="/services/solutions-informatiques-digitales" variant="outline" size="lg">Voir le détail des 10 domaines</ButtonLink>
        </div>
      </Section>

      {/* FORMULES */}
      <Section tone="navy" id="formules">
        <SectionHeading light eyebrow="2 formules commerciales" title="Un besoin régulier ou ponctuel ?" align="center" intro="Les tarifs sont établis sur devis, selon vos besoins." />
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {formulas.map((f, i) => (
            <Reveal key={f.slug} delay={i * 90} className="flex flex-col overflow-hidden rounded-lg border border-ivory/10 bg-navy-800">
              <ServiceIllustration category={f.category} alt={f.title} className="aspect-[16/7] w-full" />
              <div className="flex flex-1 flex-col p-8">
                <p className="font-display text-sm text-gold">{f.number}</p>
                <h3 className="mt-1 text-3xl !text-ivory">{f.shortTitle}</h3>
                <p className="mt-3 text-ivory/70">{f.intro}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {f.included.map((a) => <li key={a} className="flex gap-2.5 text-sm text-ivory/85"><Check className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />{a}</li>)}
                </ul>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={requestHref(f.cta.type, f.slug)} variant="gold" className="h-auto min-h-12 whitespace-normal py-3 text-center uppercase tracking-wide">{f.cta.label}</ButtonLink>
                  <ButtonLink href={`/services/${f.slug}`} variant="light">En savoir plus</ButtonLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="white">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { href: "/services/entreprises", icon: Building2, title: "Vous êtes une entreprise", text: "PME, entrepreneurs, sociétés, commerçants et organisations." },
            { href: "/services/particuliers", icon: UserRound, title: "Vous êtes un particulier", text: "Démarches personnelles, prêt bancaire, mise en relation, diaspora." },
          ].map((b) => (
            <Link key={b.href} href={b.href} className="group flex items-center gap-6 rounded-lg border border-navy/10 bg-ivory p-8 transition-colors hover:border-gold/60">
              <span className="grid size-14 shrink-0 place-items-center rounded-md bg-navy text-gold"><b.icon className="size-6" aria-hidden /></span>
              <span className="flex-1">
                <span className="block font-display text-2xl text-navy">{b.title}</span>
                <span className="mt-1 block text-sm text-muted">{b.text}</span>
              </span>
              <ArrowRight className="size-5 text-navy transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ))}
        </div>
      </Section>

      <Section id="methode">
        <SectionHeading eyebrow="Méthode" title="Comment se déroule notre accompagnement" />
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {approach.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 60} className="border-t border-gold/60 pt-5">
              <p className="font-display text-3xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-medium text-navy">{s.title}</p>
              <p className="mt-1.5 text-sm text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <GroupEntities tone="white" />
      <CtaBand />
    </>
  );
}
