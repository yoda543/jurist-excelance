import type { Metadata } from "next";
import Image from "next/image";
import { ExternalLink, Handshake } from "lucide-react";
import { EmptyState } from "@/components/ui/feedback";
import { CtaBand, PageHero, Section } from "@/components/public/sections";
import { createPublicClient, publicAssetUrl } from "@/lib/supabase/public";

export const metadata: Metadata = { title: "Partenaires" };
export const revalidate = 300;

async function getPartners() {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("partners")
    .select("id, name, category, description, website_url, logo_path")
    .eq("is_published", true)
    .order("sort_order")
    .order("name");
  if (error) console.error("[partenaires]", error.message);
  return data ?? [];
}

export default async function PartnersPage() {
  const partners = await getPartners();
  return (
    <>
      <PageHero eyebrow="Partenaires" title="Un réseau au service de nos clients" intro="Le cabinet collabore avec des professionnels de confiance afin d'offrir un accompagnement complet." />
      <Section tone="white">
        {partners.length === 0 ? (
          <div className="rounded-lg border border-navy/10 bg-ivory">
            <EmptyState icon={Handshake} title="Nos partenaires seront présentés prochainement." description="Cette page est mise à jour par le cabinet depuis son espace d'administration." />
          </div>
        ) : (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {partners.map((p) => {
              const logo = publicAssetUrl(p.logo_path);
              return (
                <li key={p.id} className="flex flex-col rounded-lg border border-navy/10 bg-ivory p-7">
                  <div className="flex h-16 items-center">
                    {logo ? (
                      <Image src={logo} alt={`Logo ${p.name}`} width={160} height={64} className="h-14 w-auto object-contain" />
                    ) : (
                      <span className="font-display text-2xl text-navy">{p.name}</span>
                    )}
                  </div>
                  {logo && <p className="mt-4 font-medium text-navy">{p.name}</p>}
                  {p.category && <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gold-700">{p.category}</p>}
                  {p.description && <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>}
                  {p.website_url && (
                    <a href={p.website_url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-navy hover:text-gold-700">
                      Site web <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </Section>
      <CtaBand />
    </>
  );
}
