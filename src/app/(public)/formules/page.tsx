import type { Metadata } from "next";
import { Check, X } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { ServiceIllustration } from "@/components/public/service-illustration";
import { JsonLd } from "@/components/seo/json-ld";
import { formulas, requestHref } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Formules : abonnement mensuel et prestations à la carte",
  description: "Abonnement mensuel pour vos besoins réguliers ou prestations à la carte sur devis : choisissez la formule d'accompagnement adaptée, à Abidjan.",
  path: "/formules",
});

const rows: { label: string; abo: boolean | string; carte: boolean | string }[] = [
  { label: "Pour des besoins réguliers", abo: true, carte: false },
  { label: "Pour un besoin ponctuel ou spécifique", abo: false, carte: true },
  { label: "Interlocuteur dédié", abo: "Selon la formule", carte: "Accompagnement personnalisé" },
  { label: "Paiement", abo: "Mensuel, selon contrat", carte: "Par prestation" },
  { label: "Tarification", abo: "Sur devis, selon la formule", carte: "Sur devis préalable" },
];

const Cell = ({ v }: { v: boolean | string }) =>
  typeof v === "string" ? <span className="text-anthracite">{v}</span> : v ? <Check className="mx-auto size-5 text-success" aria-label="Oui" /> : <X className="mx-auto size-5 text-navy/30" aria-label="Non" />;

export default function FormulasPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Nos formules", path: "/formules" }])} />
      <PageHero
        eyebrow="Nos formules"
        title="Deux formules pour répondre à votre besoin"
        intro="Un accompagnement régulier avec l'abonnement mensuel, ou une prestation sur mesure avec l'offre à la carte. Aucun tarif public : une proposition vous est adressée sur devis."
        crumbs={[{ href: "/services", label: "Services" }, { href: "/formules", label: "Nos formules" }]}
      />
      <Section tone="white">
        <div className="grid gap-6 lg:grid-cols-2">
          {formulas.map((f, i) => (
            <Reveal key={f.slug} delay={i * 90} className="flex flex-col overflow-hidden rounded-lg border border-navy/10 bg-ivory">
              <ServiceIllustration category={f.category} alt={f.title} className="aspect-[16/7] w-full" />
              <div className="flex flex-1 flex-col p-8">
                <p className="font-display text-sm text-gold-700">Formule {f.number}</p>
                <h2 className="mt-1 text-3xl">{f.shortTitle}</h2>
                <p className="mt-3 text-muted">{f.intro}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {f.included.map((a) => <li key={a} className="flex gap-2.5 text-sm text-anthracite"><Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />{a}</li>)}
                </ul>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <ButtonLink href={requestHref(f.cta.type, f.slug)} className="h-auto min-h-12 whitespace-normal py-3 text-center uppercase tracking-wide">{f.cta.label}</ButtonLink>
                  <ButtonLink href={`/services/${f.slug}`} variant="outline">En savoir plus</ButtonLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="Comparer" title="Quelle formule choisir ?" />
        <div className="mt-10 overflow-x-auto rounded-lg border border-navy/10 bg-white" role="region" aria-label="Comparaison des formules (défilement horizontal possible)" tabIndex={0}>
          <table className="w-full min-w-[560px] text-sm">
            <caption className="sr-only">Comparaison de l&apos;abonnement mensuel et des prestations à la carte</caption>
            <thead>
              <tr className="border-b border-navy/10 bg-ivory/60 text-left">
                <th scope="col" className="px-6 py-4 font-semibold text-navy"><span className="sr-only">Critère</span></th>
                <th scope="col" className="px-6 py-4 text-center font-semibold text-navy">Abonnement mensuel</th>
                <th scope="col" className="px-6 py-4 text-center font-semibold text-navy">Prestations à la carte</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/5">
              {rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="px-6 py-4 text-left font-medium text-navy">{r.label}</th>
                  <td className="px-6 py-4 text-center"><Cell v={r.abo} /></td>
                  <td className="px-6 py-4 text-center"><Cell v={r.carte} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-sm text-muted">Les formules s&apos;appliquent aux domaines d&apos;intervention de JURIS-EXCELLENCE. Les prestations technologiques de BIG ITI font l&apos;objet de devis distincts.</p>
      </Section>
      <CtaBand title="Quelle formule vous convient ?" text="Décrivez votre besoin : nous vous orientons vers la formule la plus adaptée et vous adressons une proposition." />
    </>
  );
}
