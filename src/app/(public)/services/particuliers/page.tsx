import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/public/sections";
import { ServiceGrid } from "@/components/public/service-grid";
import { individualServices } from "@/lib/services";

export const metadata: Metadata = { title: "Services aux particuliers" };

export default function IndividualServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services · Particuliers" title="Des réponses claires à vos questions juridiques" intro="Famille, logement, travail, patrimoine : nous vous aidons à comprendre vos droits et à engager les bonnes démarches." />
      <Section tone="white"><ServiceGrid items={individualServices} /></Section>
      <CtaBand />
    </>
  );
}
