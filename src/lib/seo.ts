import type { Metadata } from "next";
import { env } from "@/lib/env";
import { site } from "@/lib/site";

export const OG_IMAGE = { url: "/og-image.png", width: 1200, height: 630, alt: "Juris-Excellence Conseil & Assistance — Abidjan, groupe LBF DISTRIBUTION" };

export const SEO_KEYWORDS = [
  "assistance administrative Abidjan",
  "accompagnement administratif Côte d'Ivoire",
  "constitution de dossiers Abidjan",
  "dossier de prêt bancaire Abidjan",
  "coaching d'entreprise Abidjan",
  "création d'entreprise Côte d'Ivoire",
  "ressources humaines PME Abidjan",
  "solutions digitales Abidjan",
  "BIG ITI",
  "LBF DISTRIBUTION",
  "Juris-Excellence",
];

/** Métadonnées d'une page publique : titre, description, URL canonique, partage social. */
export function pageMetadata({ title, description, path, noindex = false }: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const url = `${env.siteUrl}${path}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_CI", siteName: site.legalName, title: `${title} · ${site.name}`, description, url, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images: [OG_IMAGE.url] },
    ...(noindex ? { robots: { index: false, follow: false } } : {}),
  };
}
