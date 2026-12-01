import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Info, Target } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { BigItiButton, BigItiDomains, BigItiNotice } from "@/components/public/big-iti";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { ContactChannels } from "@/components/public/contact-channels";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { ServiceIllustration } from "@/components/public/service-illustration";
import { getService, requestHref, services } from "@/content/services";
import { JsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/structured-data";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const s = getService(slug);
  return s
    ? pageMetadata({ title: `${s.shortTitle} à Abidjan`, description: `${s.summary} Sur devis, à Abidjan et en Côte d'Ivoire.`, path: `/services/${s.slug}` })
    : {};
}

export default async function ServiceDetailPage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const service = getService(slug);
  if (!service) notFound();

  const isBigIti = service.entity === "big_iti";
  const ctaHref = requestHref(service.cta.type, service.slug);
  const others = services.filter((s) => s.slug !== service.slug).slice(0, 4);
  const audienceLabel = service.audiences.length === 2 ? "Entreprises & particuliers" : service.audiences[0] === "entreprises" ? "Entreprises" : "Particuliers";
  const eyebrow = `${service.kind === "formule" ? "Formule" : "Domaine"} ${service.number} · ${isBigIti ? "BIG ITI · groupe LBF DISTRIBUTION" : audienceLabel}`;

  return (
    <>
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Accueil", path: "/" }, { name: "Services", path: "/services" }, { name: service.shortTitle, path: `/services/${service.slug}` }])} />
      <PageHero eyebrow={eyebrow} title={service.title} intro={service.intro} crumbs={[{ href: "/services", label: "Services" }, { href: `/services/${service.slug}`, label: service.shortTitle }]}>
        <ButtonLink href={ctaHref} variant="gold" size="lg" className="h-auto min-h-12 whitespace-normal py-3 text-center uppercase tracking-wide">{service.cta.label} <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        {isBigIti ? (
          <BigItiButton variant="outline" className="!border-ivory/30 !text-ivory hover:!border-gold hover:!text-gold" />
        ) : (
          <ButtonLink href={requestHref("rendez-vous", service.slug)} variant="light" size="lg">
            <CalendarDays className="size-4" aria-hidden /> Prendre rendez-vous
          </ButtonLink>
        )}
      </PageHero>

      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 space-y-14 lg:col-span-8">
            <Reveal>
              <ServiceIllustration category={service.category} alt={service.title} className="aspect-[16/7] w-full rounded-lg" />
            </Reveal>

            <Reveal>
              <h2 className="text-3xl">Présentation</h2>
              <p className="mt-4 leading-relaxed text-anthracite/90">{service.intro}</p>
              {isBigIti && <BigItiNotice className="mt-6" />}
            </Reveal>

            <Reveal>
              <h2 className="text-3xl">Objectifs</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-3">
                {service.objectives.map((o) => (
                  <li key={o} className="rounded-lg border border-gold/40 bg-gold-50 p-5">
                    <Target className="size-5 text-gold-700" aria-hidden />
                    <p className="mt-3 text-sm font-medium leading-relaxed text-navy">{o}</p>
                  </li>
                ))}
              </ul>
            </Reveal>

            {isBigIti ? (
              <div>
                <h2 className="text-3xl">{service.includedLabel}</h2>
                <p className="mt-3 text-muted">IA · Automatisation · Cybersécurité · Développement · Marketing digital · Data · Infrastructures · Robotique · Formation · Solutions technologiques — chacun accessible sur demande de devis.</p>
                <div className="mt-8"><BigItiDomains /></div>
                <div className="mt-8"><BigItiButton variant="primary" /></div>
              </div>
            ) : (
              <Reveal>
                <h2 className="text-3xl">{service.includedLabel}</h2>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {service.included.map((item) => (
                    <li key={item} className="flex gap-3 rounded-md border border-navy/10 bg-ivory/60 p-4">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy text-gold"><Check className="size-3.5" aria-hidden /></span>
                      <span className="text-anthracite">{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}

            <Reveal>
              <h2 className="text-3xl">Public concerné</h2>
              <ul className="mt-6 flex flex-wrap gap-3">
                {service.forWhom.map((w) => <li key={w} className="rounded-full border border-navy/15 px-4 py-2 text-sm text-anthracite">{w}</li>)}
              </ul>
            </Reveal>

            <Reveal>
              <h2 className="text-3xl">Modalités d&apos;accompagnement</h2>
              <ol className="mt-8 grid gap-6 sm:grid-cols-3">
                {service.modalities.map((step, i) => (
                  <li key={step.title} className="border-t border-gold/60 pt-5">
                    <p className="font-display text-3xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
                    <p className="mt-2 font-medium text-navy">{step.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-sm text-muted">Tarification établie sur devis, selon la nature et l&apos;étendue de votre besoin.</p>
            </Reveal>

            {service.scopeNote && (
              <p className="flex gap-3 rounded-md border border-info/20 bg-info-bg p-4 text-sm leading-relaxed text-info">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {service.scopeNote}
              </p>
            )}
          </div>

          <aside className="min-w-0 lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="rounded-lg bg-navy p-8 text-ivory">
                <p className="font-display text-2xl !text-ivory">{service.kind === "formule" ? "Intéressé(e) par cette formule ?" : "Besoin de cette prestation ?"}</p>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">
                  {isBigIti ? "Décrivez votre projet : il sera transmis à l'équipe BIG ITI, qui vous adressera une proposition." : "Décrivez votre situation : nous vous recontactons et vous adressons une proposition détaillée."}
                </p>
                <ButtonLink href={ctaHref} variant="gold" className="mt-6 w-full h-auto min-h-12 whitespace-normal py-3 text-center uppercase tracking-wide">{service.cta.label}</ButtonLink>
              </div>
              <div className="rounded-lg border border-navy/10 bg-white p-6">
                <p className="mb-5 text-sm font-semibold text-navy">Nous joindre directement</p>
                <ContactChannels className="text-sm" />
              </div>
            </div>
          </aside>
        </div>
        {!isBigIti && <ComplianceNotice className="mt-14" />}
      </Section>

      <Section>
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-3xl">Nos autres offres</h2>
          <Link href="/services" className="hidden items-center gap-2 text-sm font-medium text-navy hover:text-gold-700 sm:inline-flex">
            <ArrowLeft className="size-4" aria-hidden /> Toutes les offres
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {others.map((s) => <ServiceCard key={s.slug} service={s} compact />)}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
