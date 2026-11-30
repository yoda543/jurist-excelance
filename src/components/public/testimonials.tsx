import { Quote } from "lucide-react";
import { getPublishedTestimonials } from "@/lib/data/public-content";
import { Section, SectionHeading } from "./sections";
import { Reveal } from "./reveal";

/** Section affichée uniquement s'il existe des témoignages authentiques publiés. */
export async function Testimonials() {
  const items = await getPublishedTestimonials();
  if (items.length === 0) return null;
  return (
    <Section tone="white">
      <SectionHeading eyebrow="Témoignages" title="Ils nous ont fait confiance" align="center" />
      <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((t, i) => (
          <Reveal key={t.id} delay={i * 80}>
            <figure className="flex h-full flex-col rounded-lg border border-navy/10 bg-ivory p-8">
              <Quote className="size-7 text-gold-600" aria-hidden />
              <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed text-navy">« {t.content} »</blockquote>
              <figcaption className="mt-6 border-t border-navy/10 pt-5">
                <p className="font-medium text-navy">{t.author_name}</p>
                {t.author_title && <p className="text-sm text-muted">{t.author_title}</p>}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
