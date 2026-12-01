import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { BigItiButton, BigItiDomains, BigItiNotice } from "@/components/public/big-iti";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { bigItiOrganization, breadcrumbJsonLd } from "@/lib/structured-data";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "BIG ITI — Solutions informatiques et digitales à Abidjan",
  description: "BIG ITI, entité technologique du groupe LBF DISTRIBUTION : IA, automatisation, cybersécurité, développement, marketing digital, data et formation à Abidjan.",
  path: "/big-iti",
});

const steps = [
  { t: "Choisissez votre domaine", d: "Sélectionnez la catégorie « Solutions informatiques et digitales » puis le domaine BIG ITI qui vous concerne." },
  { t: "Votre demande est transmise à BIG ITI", d: "L'équipe de BIG ITI étudie votre besoin et vous recontacte." },
  { t: "Vous recevez une proposition", d: "BIG ITI vous adresse une proposition technique et un devis, selon votre projet." },
];

export default function BigItiPage() {
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", ...bigItiOrganization }} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "BIG ITI", path: "/big-iti" }])} />
      <PageHero
        eyebrow="BIG ITI · groupe LBF DISTRIBUTION"
        title="Solutions informatiques et digitales"
        intro="À travers BIG ITI, notre entité spécialisée dans les technologies et l'innovation, nous accompagnons les entreprises et les particuliers dans leur transformation numérique. Nous proposons des solutions informatiques, de l'intelligence artificielle, du marketing digital, du développement logiciel et de la cybersécurité."
        crumbs={[{ href: "/services", label: "Services" }, { href: "/big-iti", label: "BIG ITI" }]}
      >
        <ButtonLink href="/demande-de-devis?service=solutions-informatiques-digitales" variant="gold" size="lg">Demander un devis</ButtonLink>
        <BigItiButton variant="outline" className="!border-ivory/30 !text-ivory hover:!border-gold hover:!text-gold" />
      </PageHero>

      <Section tone="white">
        <SectionHeading eyebrow="10 domaines d'expertise" title="Les domaines d'intervention de BIG ITI" intro="IA · Automatisation · Cybersécurité · Développement · Marketing digital · Data · Infrastructures · Robotique · Formation · Solutions technologiques." />
        <div className="mt-12"><BigItiDomains /></div>
        <BigItiNotice className="mt-10" />
      </Section>

      <Section>
        <SectionHeading eyebrow="Comment faire une demande" title="Trois étapes simples" />
        <ol className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="border-t border-gold/60 pt-5">
              <p className="font-display text-4xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-medium text-navy">{s.t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-sm text-muted">Les tarifs sont établis sur devis par BIG ITI, selon la nature et l&apos;étendue du projet.</p>
      </Section>
      <CtaBand title="Un projet numérique ?" text="Décrivez-le nous : votre demande est transmise à BIG ITI, entité technologique du groupe LBF DISTRIBUTION." />
    </>
  );
}
