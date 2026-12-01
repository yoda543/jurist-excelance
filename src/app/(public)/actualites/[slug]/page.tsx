import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Section } from "@/components/public/sections";
import { createPublicClient } from "@/lib/supabase/public";
import { formatDate } from "@/lib/utils";

export const revalidate = 300;

async function getArticle(slug: string) {
  const supabase = createPublicClient();
  if (!supabase || !/^[a-z0-9-]{1,200}$/.test(slug)) return null;
  const { data } = await supabase
    .from("articles")
    .select("title, excerpt, content, published_at")
    .eq("slug", slug)
    .eq("status", "publie")
    .lte("published_at", new Date().toISOString())
    .maybeSingle();
  return data;
}

export async function generateMetadata(props: PageProps<"/actualites/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await getArticle(slug);
  return article
    ? pageMetadata({ title: article.title, description: (article.excerpt ?? `${article.title} — actualité JURIS-EXCELLENCE, Abidjan.`).slice(0, 160), path: `/actualites/${slug}` })
    : { title: "Article introuvable", robots: { index: false } };
}

export default async function ArticlePage(props: PageProps<"/actualites/[slug]">) {
  const { slug } = await props.params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <Section tone="white">
      <article className="mx-auto max-w-3xl">
        <Link href="/actualites" className="inline-flex items-center gap-2 text-sm text-muted hover:text-navy">
          <ArrowLeft className="size-4" aria-hidden /> Toutes les actualités
        </Link>
        <p className="mt-8 text-sm text-gold-700">{formatDate(article.published_at)}</p>
        <h1 className="mt-3 text-4xl leading-tight sm:text-5xl">{article.title}</h1>
        {article.excerpt && <p className="mt-6 text-lg leading-relaxed text-muted">{article.excerpt}</p>}
        <div className="mt-10 space-y-5 border-t border-navy/10 pt-10 leading-relaxed text-anthracite/90">
          {/* Contenu affiché en texte brut (pas d'injection HTML) */}
          {article.content.split(/\n{2,}/).map((para, i) => (
            <p key={i} className="whitespace-pre-line">{para}</p>
          ))}
        </div>
      </article>
    </Section>
  );
}
