import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Info } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { ContactChannels } from "@/components/public/contact-channels";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section } from "@/components/public/sections";
import { ServiceCard } from "@/components/public/service-card";
import { getService, services } from "@/content/services";

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata(props: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const s = getService(slug);
  return s ? { title: s.title, description: s.summary } : {};
}

export default async function ServiceDetailPage(props: PageProps<"/services/[slug]">) {
  const { slug } = await props.params;
  const service = getService(slug);
  if (!service) notFound();

  const requestHref = `/contact?type=accompagnement&service=${encodeURIComponent(service.slug)}#formulaire`;
  const others = services.filter((s) => s.slug !== service.slug).slice(0, 3);
  const audienceLabel = service.audiences.length === 2 ? "Entreprises & particuliers" : service.audiences[0] === "entreprises" ? "Entreprises" : "Particuliers";

  return (
    <>
      <PageHero eyebrow={`Service ${service.number} · ${audienceLabel}`} title={service.title} intro={service.intro} crumbs={[{ href: "/services", label: "Services" }, { href: `/services/${service.slug}`, label: service.shortTitle }]}>
        <ButtonLink href={requestHref} variant="gold" size="lg">Demander un accompagnement <ArrowRight className="size-4" aria-hidden /></ButtonLink>
        <ButtonLink href={`/contact?type=rendez-vous&service=${encodeURIComponent(service.slug)}#formulaire`} variant="light" size="lg">
          <CalendarDays className="size-4" aria-hidden /> Prendre rendez-vous
        </ButtonLink>
      </PageHero>

      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="space-y-14 lg:col-span-8">
            <Reveal>
              <h2 className="text-3xl">Ce que comprend notre accompagnement</h2>
              <ul className="mt-8 grid gap-4">
                {service.included.map((item) => (
                  <li key={item} className="flex gap-4 rounded-md border border-navy/10 bg-ivory/60 p-4">
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-navy text-gold"><Check className="size-3.5" aria-hidden /></span>
                    <span className="text-anthracite">{item}</span>
                  </li>
                ))}
              </ul>
            </Reveal>

            <Reveal>
              <h2 className="text-3xl">Comment nous procédons</h2>
              <ol className="mt-8 grid gap-6 sm:grid-cols-3">
                {service.steps.map((step, i) => (
                  <li key={step.title} className="border-t border-gold/60 pt-5">
                    <p className="font-display text-3xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
                    <p className="mt-2 font-medium text-navy">{step.title}</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.text}</p>
                  </li>
                ))}
              </ol>
            </Reveal>

            <Reveal>
              <h2 className="text-3xl">Pour qui ?</h2>
              <ul className="mt-6 flex flex-wrap gap-3">
                {service.forWhom.map((w) => (
                  <li key={w} className="rounded-full border border-navy/15 px-4 py-2 text-sm text-anthracite">{w}</li>
                ))}
              </ul>
            </Reveal>

            {service.scopeNote && (
              <p className="flex gap-3 rounded-md border border-info/20 bg-info-bg p-4 text-sm leading-relaxed text-info">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden /> {service.scopeNote}
              </p>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 space-y-6">
              <div className="rounded-lg bg-navy p-8 text-ivory">
                <p className="font-display text-2xl !text-ivory">Besoin de ce service ?</p>
                <p className="mt-3 text-sm leading-relaxed text-ivory/70">Décrivez votre situation : nous vous recontactons pour un premier échange et vous adressons une proposition détaillée.</p>
                <ButtonLink href={requestHref} variant="gold" className="mt-6 w-full">Demander un accompagnement</ButtonLink>
              </div>
              <div className="rounded-lg border border-navy/10 bg-white p-6">
                <p className="mb-5 text-sm font-semibold text-navy">Nous joindre directement</p>
                <ContactChannels className="text-sm" />
              </div>
            </div>
          </aside>
        </div>
        <ComplianceNotice className="mt-14" />
      </Section>

      <Section>
        <div className="flex items-end justify-between gap-6">
          <h2 className="text-3xl">Autres services</h2>
          <Link href="/services" className="hidden items-center gap-2 text-sm font-medium text-navy hover:text-gold-700 sm:inline-flex">
            <ArrowLeft className="size-4" aria-hidden /> Tous les services
          </Link>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {others.map((s) => <ServiceCard key={s.slug} service={s} />)}
        </div>
      </Section>
      <CtaBand />
    </>
  );
}
