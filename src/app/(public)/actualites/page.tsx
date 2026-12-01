import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import { EmptyState } from "@/components/ui/feedback";
import { PageHero, Section } from "@/components/public/sections";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Actualités et informations pratiques",
  description: "Informations utiles, évolutions réglementaires et conseils pratiques publiés par JURIS-EXCELLENCE pour les entreprises et particuliers en Côte d'Ivoire.",
  path: "/actualites",
});
export const revalidate = 300;

async function getArticles() {
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("articles")
    .select("id, title, slug, excerpt, published_at")
    .eq("status", "publie")
    .lte("published_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .limit(30);
  if (error) console.error("[actualites]", error.message);
  return data ?? [];
}

export default async function NewsPage() {
  const articles = await getArticles();
  return (
    <>
      <PageHero eyebrow="Actualités" title="Actualités et informations pratiques" intro="Informations utiles, évolutions réglementaires et conseils pratiques publiés par notre équipe." />
      <Section tone="white">
        {articles.length === 0 ? (
          <div className="rounded-lg border border-navy/10 bg-ivory">
            <EmptyState icon={Newspaper} title="Aucune actualité publiée pour le moment." description="Nos premières publications apparaîtront ici." />
          </div>
        ) : (
          <ul className="divide-y divide-navy/10 border-y border-navy/10">
            {articles.map((a) => (
              <li key={a.id}>
                <Link href={`/actualites/${a.slug}`} className="group grid gap-3 py-8 md:grid-cols-12 md:gap-8">
                  <p className="text-sm text-muted md:col-span-3">{formatDate(a.published_at)}</p>
                  <div className="md:col-span-8">
                    <h2 className="text-2xl transition-colors group-hover:text-gold-700 sm:text-3xl">{a.title}</h2>
                    {a.excerpt && <p className="mt-2 text-muted">{a.excerpt}</p>}
                  </div>
                  <ArrowRight className="hidden size-5 self-center text-navy transition-transform group-hover:translate-x-1 md:col-span-1 md:block" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
