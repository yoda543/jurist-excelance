import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { Visual } from "@/components/public/visual";
import { businessSegments } from "@/content/segments";
import { getService, servicesFor } from "@/content/services";

export const metadata: Metadata = pageMetadata({
  title: "Assistance administrative pour entreprises à Abidjan",
  description: "PME, entrepreneurs, sociétés, commerçants, organisations : assistance administrative, prêt bancaire, RH, coaching et solutions digitales en Côte d'Ivoire.",
  path: "/services/entreprises",
});

export default function BusinessPage() {
  return (
    <>
      <PageHero
        eyebrow="Entreprises"
        title="Un appui administratif et organisationnel pour votre structure"
        intro="Déléguez vos démarches, structurez votre organisation et sécurisez vos projets avec un interlocuteur unique et exigeant."
        crumbs={[{ href: "/services", label: "Services" }, { href: "/services/entreprises", label: "Entreprises" }]}
      >
        <ButtonLink href="/contact?type=accompagnement#formulaire" variant="gold" size="lg">Demander un accompagnement</ButtonLink>
        <ButtonLink href="/contact?type=rendez-vous#formulaire" variant="light" size="lg">Prendre rendez-vous</ButtonLink>
      </PageHero>

      <nav aria-label="Profils" className="border-b border-navy/10 bg-white">
        <ul className="container-page flex gap-3 overflow-x-auto py-4 [scrollbar-width:none]">
          {businessSegments.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-navy/15 px-4 py-2 text-sm text-navy transition-colors hover:border-gold hover:bg-gold-50">
                <s.icon className="size-4 text-gold-700" aria-hidden /> {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Section tone="white">
        <div className="space-y-6">
          {businessSegments.map((seg, i) => (
            <Reveal key={seg.id}>
              <article id={seg.id} className="scroll-mt-28 grid gap-8 rounded-lg border border-navy/10 bg-ivory/50 p-7 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <span className="grid size-12 place-items-center rounded-md bg-navy text-gold"><seg.icon className="size-5" aria-hidden /></span>
                  <p className="mt-5 font-display text-sm text-gold-700">{String(i + 1).padStart(2, "0")}</p>
                  <h2 className="mt-1 text-3xl">{seg.title}</h2>
                  <p className="mt-3 leading-relaxed text-muted">{seg.text}</p>
                </div>
                <div className="lg:col-span-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Vos besoins</p>
                  <ul className="mt-4 space-y-3">
                    {seg.needs.map((n) => (
                      <li key={n} className="flex gap-2.5 text-sm text-anthracite"><Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />{n}</li>
                    ))}
                  </ul>
                </div>
                <div className="lg:col-span-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">Nos solutions</p>
                  <ul className="mt-4 space-y-2">
                    {seg.services.map((slug) => {
                      const s = getService(slug);
                      if (!s) return null;
                      return (
                        <li key={slug}>
                          <Link href={`/services/${slug}`} className="group flex items-center justify-between gap-3 rounded-md border border-navy/10 bg-white px-4 py-3 text-sm text-navy transition-colors hover:border-gold/60">
                            {s.shortTitle}
                            <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Visual slot="entreprises" className="aspect-[4/3] w-full" label="Un interlocuteur unique pour vos démarches" />
          <div>
            <SectionHeading eyebrow="Pourquoi nous confier vos démarches" title="Gagnez du temps, gagnez en sérénité" />
            <ul className="mt-8 space-y-4">
              {[
                "Un interlocuteur dédié qui connaît votre dossier",
                "Une proposition chiffrée avant toute intervention",
                "Un suivi consultable dans votre espace client",
                "La coordination des professionnels habilités lorsque nécessaire",
              ].map((t) => (
                <li key={t} className="flex gap-3 text-anthracite"><Check className="mt-1 size-4 shrink-0 text-gold-700" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading eyebrow="Services aux entreprises" title="Toutes nos prestations pour votre structure" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {servicesFor("entreprises").map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>
      <CtaBand title="Parlons de votre entreprise." />
    </>
  );
}
