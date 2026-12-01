import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { redirect } from "next/navigation";
import { CalendarDays, Clock, FileText } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { ContactChannels } from "@/components/public/contact-channels";
import { MapEmbed } from "@/components/public/map-embed";
import { PageHero, Section } from "@/components/public/sections";
import { getService } from "@/content/services";
import { getBigItiDomain } from "@/content/big-iti";
import { site, whatsappUrl } from "@/lib/site";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/public/whatsapp-icon";

export const metadata: Metadata = pageMetadata({
  title: "Contact et rendez-vous à Abidjan",
  description: "Contactez JURIS-EXCELLENCE CONSEIL & ASSISTANCE à Abidjan : formulaire, téléphone, WhatsApp, e-mail et demande de rendez-vous.",
  path: "/contact",
});

const TYPES = { information: "information", devis: "devis", accompagnement: "accompagnement", "rendez-vous": "rendez_vous" } as const;

export default async function ContactPage(props: PageProps<"/contact">) {
  const sp = await props.searchParams;
  const typeParam = typeof sp.type === "string" ? sp.type : "";
  const defaultType = TYPES[typeParam as keyof typeof TYPES] ?? "information";
  if (defaultType === "devis") {
    const q = new URLSearchParams();
    for (const k of ["service", "domaine"]) if (typeof sp[k] === "string") q.set(k, sp[k] as string);
    redirect(`/demande-de-devis${q.size ? `?${q}` : ""}`);
  }
  const service = typeof sp.service === "string" ? getService(sp.service) : undefined;
  const subdomain = service?.entity === "big_iti" && typeof sp.domaine === "string" ? getBigItiDomain(sp.domaine) : undefined;
  const wa = whatsappUrl(service ? `Bonjour, je souhaite un accompagnement pour : ${service.title}.` : undefined);

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={defaultType === "rendez_vous" ? "Demander un rendez-vous" : "Parlons de votre situation"}
        intro="Votre demande est transmise directement à notre équipe, qui vous recontacte dans les meilleurs délais."
        crumbs={[{ href: "/contact", label: "Contact" }]}
      />
      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-12">
          <aside className="space-y-10 lg:col-span-4">
            <div>
              <h2 className="text-2xl">Coordonnées</h2>
              <span className="gold-rule mt-4" />
              <ContactChannels className="mt-8" />
              {wa && (
                <ButtonLink href={wa} target="_blank" rel="noopener noreferrer" variant="outline" className="mt-8 w-full">
                  <WhatsAppIcon className="size-4 text-[#1f7a4d]" /> Discuter sur WhatsApp
                </ButtonLink>
              )}
            </div>
            <ul className="space-y-4 rounded-lg border border-navy/10 bg-ivory p-6 text-sm">
              {[
                { icon: FileText, t: "Une demande claire", d: "Précisez votre situation et le service souhaité." },
                { icon: Clock, t: "Une réponse rapide", d: "Nous revenons vers vous pour un premier échange." },
                { icon: CalendarDays, t: "Un rendez-vous adapté", d: "À nos bureaux, par téléphone ou en visioconférence." },
              ].map((i) => (
                <li key={i.t} className="flex gap-3">
                  <i.icon className="mt-0.5 size-4 shrink-0 text-gold-700" aria-hidden />
                  <span><span className="block font-medium text-navy">{i.t}</span><span className="text-muted">{i.d}</span></span>
                </li>
              ))}
            </ul>
          </aside>
          <div className="lg:col-span-8" id="formulaire">
            <div className="scroll-mt-28 rounded-lg border border-navy/10 bg-ivory/50 p-6 sm:p-10">
              <h2 className="text-3xl">Votre demande</h2>
              <p className="mt-2 mb-8 text-sm text-muted">Les champs marqués d&apos;un astérisque sont obligatoires.</p>
              <ContactForm key={`${defaultType}-${service?.slug ?? ""}-${subdomain?.key ?? ""}`} defaultType={defaultType} defaultCategory={service?.category} defaultSubcategory={subdomain?.key} />
            </div>
          </div>
        </div>
      </Section>

      <section aria-label="Localisation" className="bg-ivory">
        <div className="container-page grid gap-8 py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-4">
            <p className="eyebrow">Localisation</p>
            <h2 className="mt-3 text-3xl">Abidjan, Côte d&apos;Ivoire</h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              {site.address ? site.address : "L'adresse exacte de nos bureaux vous est communiquée lors de la confirmation de votre rendez-vous."}
            </p>
          </div>
          <div className="overflow-hidden rounded-lg border border-navy/10 lg:col-span-8">
            <MapEmbed title="Carte d'Abidjan" src="https://www.openstreetmap.org/export/embed.html?bbox=-4.10%2C5.28%2C-3.90%2C5.42&layer=mapnik" />
          </div>
        </div>
      </section>

      <Section tone="white" className="!py-12">
        <ComplianceNotice />
      </Section>
    </>
  );
}
