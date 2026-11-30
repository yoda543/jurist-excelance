import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, UserRound } from "lucide-react";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { approach } from "@/content/company";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Nos services",
  description: "Assistance administrative, création d'entreprise, gestion documentaire, dossiers de financement, coaching, règlement amiable, mise en relation et suivi de dossiers.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Nos services"
        title="Un accompagnement complet, de la démarche à son aboutissement"
        intro="Huit expertises complémentaires pour simplifier et sécuriser vos démarches administratives, contractuelles et organisationnelles."
        crumbs={[{ href: "/services", label: "Services" }]}
      />
      <Section tone="white">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 4) * 70}><ServiceCard service={s} /></Reveal>
          ))}
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>

      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { href: "/services/entreprises", icon: Building2, title: "Vous êtes une entreprise", text: "PME, entrepreneurs, sociétés, commerçants et organisations." },
            { href: "/services/particuliers", icon: UserRound, title: "Vous êtes un particulier", text: "Démarches personnelles, projets, différends du quotidien, diaspora." },
          ].map((b) => (
            <Link key={b.href} href={b.href} className="group flex items-center gap-6 rounded-lg border border-navy/10 bg-white p-8 transition-colors hover:border-gold/60">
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

      <Section tone="white">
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
      <CtaBand />
    </>
  );
}
