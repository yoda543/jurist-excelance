import { ArrowRight, Building2, Lock, MessagesSquare, UserRound } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CtaBand, Section, SectionHeading } from "@/components/public/sections";
import { businessServices, individualServices } from "@/lib/services";

const commitments = [
  { title: "Confidentialité", text: "Vos informations et documents sont traités avec la plus stricte discrétion et conservés dans un espace sécurisé." },
  { title: "Rigueur", text: "Chaque dossier fait l'objet d'une analyse méthodique, fondée sur les textes applicables en Côte d'Ivoire et dans l'espace OHADA." },
  { title: "Disponibilité", text: "Un interlocuteur identifié suit votre dossier et vous tient informé de chaque étape." },
  { title: "Transparence", text: "Les conditions d'intervention sont présentées par devis avant tout engagement." },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden bg-navy text-ivory">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute right-[8%] top-0 h-full w-px bg-gold/15" />
          <div className="absolute right-[22%] top-0 h-full w-px bg-gold/10" />
        </div>
        <div className="container-page relative grid gap-12 py-24 sm:py-32 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">Cabinet de conseil juridique · Abidjan</p>
            <h1 className="mt-6 text-5xl leading-[1.05] !text-ivory sm:text-6xl lg:text-7xl">
              Le droit, au service <br className="hidden sm:block" />de vos <em className="font-medium not-italic text-gold">décisions</em>.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ivory/75">
              Juris-Excellence Conseil &amp; Assistance accompagne les entreprises et les particuliers dans la sécurisation de leurs projets et la résolution de leurs difficultés juridiques.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ButtonLink href="/contact" variant="gold" size="lg">
                Prendre rendez-vous <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/services" variant="light" size="lg">Découvrir nos services</ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <Section tone="white">
        <SectionHeading eyebrow="Nos clientèles" title="Un accompagnement adapté à chaque situation" />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {[
            { href: "/services/entreprises", icon: Building2, title: "Entreprises", text: "Start-up, PME, groupes et associations : du conseil quotidien aux opérations structurantes.", items: businessServices.slice(0, 4) },
            { href: "/services/particuliers", icon: UserRound, title: "Particuliers", text: "Famille, patrimoine, travail, logement : des réponses claires à vos questions juridiques.", items: individualServices.slice(0, 4) },
          ].map((block) => (
            <a key={block.href} href={block.href} className="group flex flex-col rounded-lg border border-navy/10 bg-ivory p-8 transition-colors hover:border-gold/60 sm:p-10">
              <span className="grid size-12 place-items-center rounded-md bg-navy text-gold"><block.icon className="size-5" aria-hidden /></span>
              <h3 className="mt-6 text-3xl">{block.title}</h3>
              <p className="mt-3 text-muted">{block.text}</p>
              <ul className="mt-6 space-y-2 border-t border-navy/10 pt-6 text-sm">
                {block.items.map((s) => (
                  <li key={s.title} className="flex items-center gap-3"><span className="size-1 rounded-full bg-gold-600" aria-hidden />{s.title}</li>
                ))}
              </ul>
              <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-navy">
                Voir les services <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </a>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeading eyebrow="Nos engagements" title="Une exigence de chaque instant" />
          </div>
          <dl className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-8">
            {commitments.map((c) => (
              <div key={c.title} className="border-t border-gold/50 pt-5">
                <dt className="font-display text-2xl text-navy">{c.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-muted">{c.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section tone="white">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <SectionHeading
            eyebrow="Espace client"
            title="Suivez vos dossiers en toute sécurité"
            intro="Votre espace personnel vous permet de consulter l'avancement de vos dossiers, d'accéder aux documents que le cabinet met à votre disposition et de demander un rendez-vous."
          />
          <ul className="grid gap-4">
            {[
              { icon: Lock, t: "Accès sécurisé et personnel", d: "Authentification individuelle et données cloisonnées par client." },
              { icon: MessagesSquare, t: "Suivi de l'avancement", d: "Les étapes clés de vos dossiers, publiées par votre interlocuteur." },
              { icon: UserRound, t: "Demandes de rendez-vous", d: "Proposez un créneau, le cabinet vous confirme la date." },
            ].map((f) => (
              <li key={f.t} className="flex gap-4 rounded-lg border border-navy/10 bg-ivory p-5">
                <f.icon className="mt-0.5 size-5 shrink-0 text-gold-700" aria-hidden />
                <div><p className="font-medium text-navy">{f.t}</p><p className="mt-1 text-sm text-muted">{f.d}</p></div>
              </li>
            ))}
            <li className="mt-2"><ButtonLink href="/espace-client/inscription">Créer mon espace client</ButtonLink></li>
          </ul>
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
