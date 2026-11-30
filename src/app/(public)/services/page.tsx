import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { businessServices, individualServices } from "@/lib/services";

export const metadata: Metadata = { title: "Services", description: "Domaines d'intervention de Juris-Excellence pour les entreprises et les particuliers." };

const steps = [
  { t: "Prise de contact", d: "Vous nous exposez votre besoin via le formulaire ou par téléphone." },
  { t: "Premier échange", d: "Un membre du cabinet analyse votre situation et précise les enjeux." },
  { t: "Proposition", d: "Nous vous adressons un devis détaillé décrivant notre intervention." },
  { t: "Accompagnement", d: "Votre dossier est suivi et consultable depuis votre espace client." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services" title="Des domaines d'intervention complémentaires" intro="Conseil, rédaction, accompagnement dans les démarches et assistance en cas de litige : le cabinet intervient à chaque étape." />
      <Section tone="white">
        <div className="grid gap-6 lg:grid-cols-2">
          {[
            { href: "/services/entreprises", title: "Entreprises", items: businessServices },
            { href: "/services/particuliers", title: "Particuliers", items: individualServices },
          ].map((b) => (
            <Link key={b.href} href={b.href} className="group rounded-lg border border-navy/10 bg-ivory p-8 transition-colors hover:border-gold/60 sm:p-10">
              <p className="eyebrow">Pour les</p>
              <h2 className="mt-2 text-4xl">{b.title}</h2>
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {b.items.map((s) => (
                  <li key={s.title} className="flex items-start gap-3 text-sm">
                    <s.icon className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />{s.title}
                  </li>
                ))}
              </ul>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-navy">
                En savoir plus <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </Link>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="Méthode" title="Comment se déroule notre intervention" />
        <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.t} className="border-t border-gold/60 pt-5">
              <p className="font-display text-3xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-medium text-navy">{s.t}</p>
              <p className="mt-1.5 text-sm text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
      </Section>
      <CtaBand />
    </>
  );
}
