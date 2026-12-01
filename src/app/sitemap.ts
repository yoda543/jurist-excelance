import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { services } from "@/content/services";
import { createPublicClient } from "@/lib/supabase/public";

const STATIC: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" },
  { path: "/formules", priority: 0.8, changeFrequency: "monthly" },
  { path: "/big-iti", priority: 0.8, changeFrequency: "monthly" },
  { path: "/notre-groupe", priority: 0.7, changeFrequency: "monthly" },
  { path: "/a-propos", priority: 0.7, changeFrequency: "monthly" },
  { path: "/services/entreprises", priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/particuliers", priority: 0.8, changeFrequency: "monthly" },
  { path: "/partenaires", priority: 0.5, changeFrequency: "monthly" },
  { path: "/actualites", priority: 0.6, changeFrequency: "weekly" },
  { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  { path: "/demande-de-devis", priority: 0.8, changeFrequency: "monthly" },
];

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [
    ...STATIC.map((s) => ({ url: `${env.siteUrl}${s.path}`, lastModified: now, changeFrequency: s.changeFrequency, priority: s.priority })),
    ...services.map((s) => ({ url: `${env.siteUrl}/services/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];

  // Articles publiés (si Supabase est configuré) : un échec n'empêche pas la génération du plan du site
  try {
    const supabase = createPublicClient();
    if (supabase) {
      const { data } = await supabase.from("articles").select("slug, updated_at").eq("status", "publie").lte("published_at", now.toISOString()).limit(500);
      for (const a of data ?? []) entries.push({ url: `${env.siteUrl}/actualites/${a.slug}`, lastModified: new Date(a.updated_at), changeFrequency: "monthly", priority: 0.6 });
    }
  } catch {
    /* ignoré */
  }
  return entries;
}
