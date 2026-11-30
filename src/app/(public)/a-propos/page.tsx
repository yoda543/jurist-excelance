import type { Metadata } from "next";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";

export const metadata: Metadata = { title: "Le cabinet", description: "Présentation de Juris-Excellence Conseil & Assistance, cabinet de conseil juridique à Abidjan." };

const values = [
  { title: "Écoute", text: "Comprendre précisément votre situation, vos contraintes et vos objectifs avant toute recommandation." },
  { title: "Expertise", text: "Une analyse fondée sur le droit ivoirien et le droit uniforme OHADA, régulièrement actualisée." },
  { title: "Pragmatisme", text: "Des solutions concrètes et opérationnelles, formulées dans un langage clair." },
  { title: "Éthique", text: "Indépendance, loyauté et secret professionnel guident chacune de nos interventions." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="Le cabinet"
        title="Conseil et assistance juridique au cœur d'Abidjan"
        intro="Juris-Excellence Conseil & Assistance a pour vocation de rendre le droit accessible et utile, aussi bien aux entreprises qu'aux particuliers."
      />
      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Notre mission" title="Sécuriser, anticiper, accompagner" />
          </div>
          <div className="space-y-5 leading-relaxed text-anthracite/90 lg:col-span-7">
            <p>
              Le cabinet intervient en amont, pour sécuriser vos projets et prévenir les litiges, comme en aval, pour vous assister lorsqu&apos;une difficulté survient. Notre approche repose sur une compréhension fine des réalités économiques et sociales de la Côte d&apos;Ivoire.
            </p>
            <p>
              Chaque client bénéficie d&apos;un interlocuteur dédié, d&apos;un suivi transparent de son dossier et d&apos;un espace en ligne sécurisé pour échanger ses documents et suivre l&apos;avancement des démarches.
            </p>
          </div>
        </div>
      </Section>
      <Section>
        <SectionHeading eyebrow="Nos valeurs" title="Ce qui guide notre pratique" align="center" />
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v, i) => (
            <div key={v.title} className="rounded-lg border border-navy/10 bg-white p-7">
              <p className="font-display text-sm text-gold-700">0{i + 1}</p>
              <h3 className="mt-3 text-2xl">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{v.text}</p>
            </div>
          ))}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
