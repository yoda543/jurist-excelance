import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { PageHero, Section } from "@/components/public/sections";
import { ContactForm } from "@/components/forms/contact-form";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Contactez Juris-Excellence Conseil & Assistance à Abidjan." };

export default function ContactPage() {
  const items = [
    { icon: MapPin, label: "Adresse", value: site.address ?? `${site.city}, ${site.country}` },
    site.phone && { icon: Phone, label: "Téléphone", value: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    site.email && { icon: Mail, label: "E-mail", value: site.email, href: `mailto:${site.email}` },
    site.openingHours && { icon: Clock, label: "Horaires", value: site.openingHours },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero eyebrow="Contact" title="Parlons de votre situation" intro="Remplissez le formulaire : votre demande est transmise directement à l'équipe du cabinet, qui vous recontacte." />
      <Section tone="white">
        <div className="grid gap-14 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <h2 className="text-2xl">Coordonnées</h2>
            <span className="gold-rule mt-4" />
            <ul className="mt-8 space-y-6">
              {items.map((i) => (
                <li key={i.label} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-md bg-navy text-gold"><i.icon className="size-4" aria-hidden /></span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">{i.label}</p>
                    {i.href ? <a href={i.href} className="mt-0.5 block text-navy hover:text-gold-700">{i.value}</a> : <p className="mt-0.5 text-navy">{i.value}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-10 rounded-md border border-navy/10 bg-ivory p-5 text-sm leading-relaxed text-muted">
              Les informations transmises sont confidentielles et utilisées uniquement pour le traitement de votre demande.
            </p>
          </aside>
          <div className="lg:col-span-8">
            <div className="rounded-lg border border-navy/10 bg-ivory/50 p-6 sm:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
