import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Check, Globe2 } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { Visual } from "@/components/public/visual";
import { individualNeeds } from "@/content/segments";
import { servicesFor } from "@/content/services";

export const metadata: Metadata = pageMetadata({
  title: "Assistance administrative pour particuliers à Abidjan",
  description: "Dossiers administratifs, prêt bancaire, mise en relation avec des professionnels : assistance aux particuliers à Abidjan et pour la diaspora ivoirienne.",
  path: "/services/particuliers",
});

export default function IndividualsPage() {
  return (
    <>
      <PageHero
        eyebrow="Particuliers"
        title="Vos démarches personnelles, entre de bonnes mains"
        intro="Nous vous aidons à constituer vos dossiers, à accomplir vos démarches et à trouver les bons interlocuteurs, avec discrétion et pédagogie."
        crumbs={[{ href: "/services", label: "Services" }, { href: "/services/particuliers", label: "Particuliers" }]}
      >
        <ButtonLink href="/contact?type=accompagnement#formulaire" variant="gold" size="lg">Demander un accompagnement</ButtonLink>
        <ButtonLink href="/contact?type=rendez-vous#formulaire" variant="light" size="lg">Prendre rendez-vous</ButtonLink>
      </PageHero>

      <Section tone="white">
        <SectionHeading eyebrow="Nos prestations" title="Une assistance pour chaque étape de la vie" />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {individualNeeds.map((n, i) => (
            <Reveal as="li" key={n.title} delay={(i % 3) * 70} className="rounded-lg border border-navy/10 bg-ivory/60 p-7">
              <p className="font-display text-sm text-gold-700">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-2 text-2xl">{n.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{n.text}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading eyebrow="Notre accompagnement" title="Simple, clair et rassurant" />
            <ul className="mt-8 space-y-4">
              {[
                "Une écoute attentive et des explications dans un langage clair",
                "La liste précise des pièces à réunir",
                "La prise en charge des démarches et des relances",
                "Un devis transparent avant toute intervention",
                "L'orientation vers un notaire, un avocat ou un commissaire de justice partenaire lorsque la loi l'exige",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-anthracite"><Check className="mt-1 size-4 shrink-0 text-gold-700" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <Visual slot="particuliers" className="aspect-[4/3] w-full" label="À votre écoute, en toute confidentialité" />
        </div>
      </Section>

      <Section tone="navy">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex gap-5">
            <Globe2 className="size-10 shrink-0 text-gold" aria-hidden />
            <div>
              <h2 className="text-3xl !text-ivory">Vous vivez hors de Côte d&apos;Ivoire ?</h2>
              <p className="mt-3 max-w-2xl text-ivory/70">Nous suivons vos démarches sur place et vous rendons compte de chaque étape dans votre espace client sécurisé. Les échanges se font par e-mail, téléphone, WhatsApp ou visioconférence.</p>
            </div>
          </div>
          <ButtonLink href="/contact?type=accompagnement#formulaire" variant="gold" size="lg" className="shrink-0">Nous écrire</ButtonLink>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading eyebrow="Services aux particuliers" title="Les prestations qui peuvent vous aider" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {servicesFor("particuliers").map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>
      <CtaBand title="Exposez-nous votre situation." />
    </>
  );
}
