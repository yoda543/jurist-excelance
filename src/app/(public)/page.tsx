import Link from "next/link";
import { ArrowRight, Building2, CheckCircle2, Lock, MessagesSquare, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CtaBand, Section, SectionHeading } from "@/components/public/sections";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { ContactChannels } from "@/components/public/contact-channels";
import { PartnersShowcase } from "@/components/public/partners-showcase";
import { GroupEntities } from "@/components/public/group-entities";
import { BigItiButton } from "@/components/public/big-iti";
import { Reveal } from "@/components/public/reveal";
import { ServiceCard } from "@/components/public/service-card";
import { Testimonials } from "@/components/public/testimonials";
import { Visual } from "@/components/public/visual";
import { about, commitments } from "@/content/company";
import { businessSegments, individualNeeds } from "@/content/segments";
import { services } from "@/content/services";

export const revalidate = 300;

export default function HomePage() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy text-ivory">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute -left-32 bottom-0 size-[28rem] rounded-full border border-gold/10" />
        </div>
        <div className="container-page relative grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-12 lg:py-28">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-gold">
              <span className="h-px w-8 bg-gold" aria-hidden /> Conseil & assistance · Abidjan
            </p>
            <h1 className="mt-7 text-[2.6rem] leading-[1.06] !text-ivory sm:text-6xl lg:text-[4.2rem]">
              Vos démarches méritent un accompagnement <span className="text-gold">d&apos;excellence</span>.
            </h1>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg">
              Nous accompagnons les entreprises et les particuliers dans leurs démarches administratives, contractuelles et organisationnelles avec rigueur, discrétion et professionnalisme.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/services" variant="gold" size="lg">
                Découvrir nos services <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/contact?type=accompagnement" variant="light" size="lg">Demander un accompagnement</ButtonLink>
            </div>
            <ul className="mt-12 grid max-w-xl gap-3 text-sm text-ivory/70 sm:grid-cols-3">
              {["Interlocuteur dédié", "Devis avant engagement", "Suivi en ligne"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-gold" aria-hidden />{t}</li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <Visual slot="hero" priority className="aspect-[4/5] w-full max-lg:max-h-[420px] max-lg:aspect-[16/10]" label="Rigueur · Discrétion · Professionnalisme" />
          </div>
        </div>
      </section>

      {/* PRÉSENTATION */}
      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-5">
            <Visual slot="about" className="aspect-[4/3] w-full" label="Un interlocuteur unique pour vos démarches" />
          </Reveal>
          <Reveal className="lg:col-span-7 lg:pl-8" delay={80}>
            <SectionHeading eyebrow="Qui sommes-nous" title="Un partenaire de confiance pour toutes vos démarches" />
            <p className="mt-6 leading-relaxed text-anthracite/90">{about.history[0]}</p>
            <p className="mt-4 leading-relaxed text-muted">{about.mission}</p>
            <ButtonLink href="/a-propos" variant="outline" className="mt-8">En savoir plus sur nous</ButtonLink>
          </Reveal>
        </div>
      </Section>

      {/* OFFRES */}
      <Section id="offres">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading eyebrow="Nos offres" title="Six domaines de prestations, deux formules" intro="Choisissez l'accompagnement qui correspond à votre besoin, ponctuel ou régulier." />
          <ButtonLink href="/services" variant="outline">Voir le détail des offres</ButtonLink>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <Reveal key={s.slug} delay={(i % 4) * 70}><ServiceCard service={s} /></Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-col items-start gap-4 rounded-lg border border-navy/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            <strong className="text-navy">Solutions informatiques et digitales :</strong> réalisées par BIG ITI, entité technologique du groupe LBF DISTRIBUTION.
          </p>
          <BigItiButton variant="primary" className="shrink-0" />
        </div>
      </Section>

      {/* ENTREPRISES */}
      <Section tone="white" id="entreprises">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="eyebrow flex items-center gap-2"><Building2 className="size-4" aria-hidden /> Entreprises</p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-[2.6rem]">Concentrez-vous sur votre activité, nous gérons vos démarches</h2>
            <p className="mt-5 leading-relaxed text-muted">PME, entrepreneurs, sociétés, commerçants et organisations : nous adaptons notre accompagnement à votre taille, à votre secteur et à vos priorités.</p>
            <ButtonLink href="/services/entreprises" className="mt-8">Solutions entreprises <ArrowRight className="size-4" aria-hidden /></ButtonLink>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2">
            {businessSegments.map((seg, i) => (
              <Reveal as="li" key={seg.id} delay={i * 60} className={i === 4 ? "sm:col-span-2" : undefined}>
                <Link href={`/services/entreprises#${seg.id}`} className="group flex h-full gap-4 rounded-lg border border-navy/10 bg-ivory p-5 transition-colors hover:border-gold/60">
                  <seg.icon className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
                  <span>
                    <span className="block font-medium text-navy">{seg.title}</span>
                    <span className="mt-1 block text-sm text-muted">{seg.text}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </Section>

      {/* PARTICULIERS */}
      <Section id="particuliers">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <Reveal className="lg:order-2">
            <p className="eyebrow flex items-center gap-2"><UserRound className="size-4" aria-hidden /> Particuliers</p>
            <h2 className="mt-4 text-3xl leading-tight sm:text-[2.6rem]">Des démarches personnelles prises en charge avec soin</h2>
            <p className="mt-5 leading-relaxed text-muted">Dossiers administratifs, prêt bancaire, mise en relation, projets personnels : nous vous guidons pas à pas, en toute confidentialité, y compris à distance pour la diaspora.</p>
            <ButtonLink href="/services/particuliers" className="mt-8">Solutions particuliers <ArrowRight className="size-4" aria-hidden /></ButtonLink>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2 lg:order-1">
            {individualNeeds.map((n, i) => (
              <Reveal as="li" key={n.title} delay={i * 60} className="rounded-lg border border-navy/10 bg-white p-5">
                <p className="font-medium text-navy">{n.title}</p>
                <p className="mt-1 text-sm text-muted">{n.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </Section>

      {/* ENGAGEMENTS */}
      <Section tone="white">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Nos engagements" title="Une exigence de chaque instant" />
          </div>
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {commitments.map((c, i) => (
              <Reveal key={c.title} delay={i * 70} className="border-t border-gold/60 pt-5">
                <dt className="font-display text-2xl text-navy">{c.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">{c.text}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
        <div className="mt-16 grid gap-4 rounded-lg border border-navy/10 bg-ivory p-6 sm:grid-cols-3 sm:p-8">
          {[
            { icon: Lock, t: "Espace client sécurisé", d: "Vos documents et dossiers, accessibles à vous seul." },
            { icon: MessagesSquare, t: "Suivi transparent", d: "Chaque étape publiée par votre interlocuteur." },
            { icon: CheckCircle2, t: "Rendez-vous en ligne", d: "Proposez un créneau, nous le confirmons." },
          ].map((f) => (
            <div key={f.t} className="flex gap-4">
              <f.icon className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
              <div><p className="font-medium text-navy">{f.t}</p><p className="mt-1 text-sm text-muted">{f.d}</p></div>
            </div>
          ))}
        </div>
      </Section>

      <PartnersShowcase />

      <GroupEntities tone="white" />

      <Testimonials />

      {/* COORDONNÉES */}
      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Coordonnées" title="Parlons de votre projet" intro="Nous vous recevons à Abidjan, ou échangeons par téléphone et visioconférence." />
            <ContactChannels withAppointment className="mt-10" />
          </div>
          <div className="lg:col-span-7">
            <ComplianceNotice className="mb-6" />
            <div className="rounded-lg border border-navy/10 bg-white p-8">
              <p className="font-display text-2xl text-navy">Comment se passe un premier contact ?</p>
              <ol className="mt-6 space-y-5">
                {[
                  "Vous nous décrivez votre besoin via le formulaire, par téléphone ou WhatsApp.",
                  "Nous analysons votre demande et vous recontactons pour un premier échange.",
                  "Nous vous adressons une proposition d'accompagnement et un devis.",
                ].map((s, i) => (
                  <li key={s} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-gold font-display text-gold-700">{i + 1}</span>
                    <span className="pt-1 text-sm leading-relaxed text-anthracite">{s}</span>
                  </li>
                ))}
              </ol>
              <ButtonLink href="/contact" className="mt-8">Nous contacter</ButtonLink>
            </div>
          </div>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
