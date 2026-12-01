import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { ContactChannels } from "@/components/public/contact-channels";
import { PageHero, Section } from "@/components/public/sections";
import { JsonLd } from "@/components/seo/json-ld";
import { getBigItiDomain } from "@/content/big-iti";
import { getService } from "@/content/services";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata({
  title: "Demande de devis — assistance administrative à Abidjan",
  description: "Demandez un devis à JURIS-EXCELLENCE ou à BIG ITI : décrivez votre besoin, nous revenons vers vous avec une proposition détaillée à Abidjan.",
  path: "/demande-de-devis",
});

const steps = ["Vous décrivez votre besoin et choisissez la catégorie.", "Nous étudions votre demande et vous recontactons.", "Nous vous adressons un devis détaillé : aucune prestation ne démarre sans votre accord."];

export default async function QuotePage(props: PageProps<"/demande-de-devis">) {
  const sp = await props.searchParams;
  const service = typeof sp.service === "string" ? getService(sp.service) : undefined;
  const subdomain = service?.entity === "big_iti" && typeof sp.domaine === "string" ? getBigItiDomain(sp.domaine) : undefined;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Demande de devis", path: "/demande-de-devis" }])} />
      <PageHero eyebrow="Demande de devis" title="Recevez une proposition adaptée à votre besoin" intro="Les tarifs sont établis sur devis, selon la nature et l'étendue de votre demande. Aucun tarif n'est affiché a priori." crumbs={[{ href: "/demande-de-devis", label: "Demande de devis" }]} />
      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-12">
          <aside className="space-y-10 lg:col-span-4">
            <div>
              <h2 className="text-2xl">Comment ça se passe ?</h2>
              <span className="gold-rule mt-4" />
              <ol className="mt-6 space-y-4">
                {steps.map((s, i) => (
                  <li key={s} className="flex gap-3 text-sm text-anthracite">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full border border-gold font-display text-gold-700">{i + 1}</span>
                    <span className="pt-0.5 leading-relaxed">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h2 className="text-2xl">Nous joindre</h2>
              <ContactChannels className="mt-6 text-sm" />
            </div>
            <p className="flex gap-2 rounded-md border border-navy/10 bg-ivory p-4 text-sm leading-relaxed text-muted">
              <Check className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />
              Les demandes « solutions informatiques et digitales » sont transmises à BIG ITI, entité technologique du groupe LBF DISTRIBUTION.
            </p>
          </aside>
          <div className="lg:col-span-8" id="formulaire">
            <div className="scroll-mt-28 rounded-lg border border-navy/10 bg-ivory/50 p-6 sm:p-10">
              <h2 className="text-3xl">Votre demande de devis</h2>
              <p className="mb-8 mt-2 text-sm text-muted">Les champs marqués d&apos;un astérisque sont obligatoires.</p>
              <ContactForm key={`${service?.slug ?? ""}-${subdomain?.key ?? ""}`} defaultType="devis" defaultCategory={service?.category} defaultSubcategory={subdomain?.key} />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
