import type { Metadata } from "next";
import { CtaBand, PageHero, Section } from "@/components/public/sections";
import { ServiceGrid } from "@/components/public/service-grid";
import { businessServices } from "@/lib/services";

export const metadata: Metadata = { title: "Services aux entreprises" };

export default function BusinessServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services · Entreprises" title="Un partenaire juridique pour votre activité" intro="De la création à la croissance, le cabinet accompagne dirigeants et équipes dans la sécurisation de leurs décisions et de leurs relations d'affaires." />
      <Section tone="white"><ServiceGrid items={businessServices} /></Section>
      <CtaBand />
    </>
  );
}
