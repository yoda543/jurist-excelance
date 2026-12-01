import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Compass, Target } from "lucide-react";
import { ComplianceNotice } from "@/components/public/compliance-notice";
import { Reveal } from "@/components/public/reveal";
import { CtaBand, PageHero, Section, SectionHeading } from "@/components/public/sections";
import { Visual } from "@/components/public/visual";
import { GroupEntities } from "@/components/public/group-entities";
import { about, approach, organisation, values } from "@/content/company";

export const metadata: Metadata = pageMetadata({
  title: "À propos — conseil et assistance à Abidjan",
  description: "Histoire, mission, vision et valeurs de JURIS-EXCELLENCE CONSEIL & ASSISTANCE, entité du groupe LBF DISTRIBUTION à Abidjan, Côte d'Ivoire.",
  path: "/a-propos",
});

const anchors = [
  { id: "histoire", label: "Notre histoire" },
  { id: "mission", label: "Mission & vision" },
  { id: "valeurs", label: "Nos valeurs" },
  { id: "approche", label: "Notre approche" },
  { id: "organisation", label: "Notre organisation" },
  { id: "nos-entites", label: "Nos entités" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="À propos"
        title="L'exigence au service de vos démarches"
        intro="JURIS-EXCELLENCE CONSEIL & ASSISTANCE accompagne entreprises et particuliers à Abidjan avec rigueur, discrétion et professionnalisme."
        crumbs={[{ href: "/a-propos", label: "À propos" }]}
      />
      <nav aria-label="Sommaire de la page" className="sticky top-20 z-20 border-b border-navy/10 bg-white/95 backdrop-blur">
        <ul className="container-page flex gap-6 overflow-x-auto py-4 text-sm whitespace-nowrap [scrollbar-width:none]">
          {anchors.map((a) => (
            <li key={a.id}><a href={`#${a.id}`} className="text-muted transition-colors hover:text-navy">{a.label}</a></li>
          ))}
        </ul>
      </nav>

      <Section tone="white" id="histoire">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-6">
            <SectionHeading eyebrow="Notre histoire" title="Née d'un besoin d'accompagnement fiable" />
            <div className="mt-6 space-y-5 leading-relaxed text-anthracite/90">
              {about.history.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}
            </div>
          </Reveal>
          <Reveal className="lg:col-span-6" delay={80}>
            <Visual slot="about" className="aspect-[4/3] w-full" label="Abidjan, Côte d'Ivoire" />
          </Reveal>
        </div>
      </Section>

      <Section id="mission">
        <div className="grid gap-6 md:grid-cols-2">
          {[
            { icon: Target, eyebrow: "Notre mission", text: about.mission },
            { icon: Compass, eyebrow: "Notre vision", text: about.vision },
          ].map((b, i) => (
            <Reveal key={b.eyebrow} delay={i * 80} className="rounded-lg border border-navy/10 bg-white p-8 sm:p-10">
              <b.icon className="size-7 text-gold-700" aria-hidden />
              <p className="eyebrow mt-6">{b.eyebrow}</p>
              <p className="mt-4 font-display text-2xl leading-snug text-navy sm:text-3xl">{b.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <Section tone="navy" id="valeurs">
        <SectionHeading light eyebrow="Nos valeurs" title="Six principes qui guident chacune de nos actions" align="center" />
        <ul className="mt-14 grid gap-px overflow-hidden rounded-lg border border-ivory/10 bg-ivory/10 sm:grid-cols-2 lg:grid-cols-3">
          {values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={(i % 3) * 70} className="bg-navy p-8">
              <v.icon className="size-6 text-gold" aria-hidden />
              <h3 className="mt-5 text-2xl !text-ivory">{v.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/65">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </Section>

      <Section tone="white" id="approche">
        <SectionHeading eyebrow="Notre approche" title="Une méthode claire, de la première écoute au suivi final" />
        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
          {approach.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 60} className="relative border-t border-gold/60 pt-6">
              <p className="font-display text-4xl text-gold-700">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 font-medium text-navy">{s.title}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.text}</p>
            </Reveal>
          ))}
        </ol>
      </Section>

      <Section id="organisation">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Notre organisation" title="Des pôles complémentaires et un réseau habilité" />
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
            {organisation.map((o, i) => (
              <Reveal key={o.title} delay={i * 60} className="rounded-lg border border-navy/10 bg-white p-7">
                <p className="font-display text-xl text-navy">{o.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{o.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <ComplianceNotice className="mt-12" />
      </Section>

      <GroupEntities />
      <CtaBand />
    </>
  );
}
