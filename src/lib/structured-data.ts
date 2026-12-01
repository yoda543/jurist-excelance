import { env } from "@/lib/env";
import { site } from "@/lib/site";
import { BIG_ITI_URL } from "@/content/big-iti";
import type { Service } from "@/content/services";

const abs = (path: string) => `${env.siteUrl}${path}`;

const area = [
  { "@type": "City", name: "Abidjan" },
  { "@type": "Country", name: "Côte d'Ivoire" },
];

export const lbfOrganization = { "@type": "Organization", name: "LBF DISTRIBUTION", description: "Structure mère du groupe LBF DISTRIBUTION." };
export const bigItiOrganization = {
  "@type": "Organization",
  name: "BIG ITI",
  url: BIG_ITI_URL,
  description: "Entité technologique du groupe LBF DISTRIBUTION : intelligence artificielle, automatisation, développement informatique, cybersécurité et marketing digital.",
  parentOrganization: lbfOrganization,
};

/** Organisation locale — uniquement avec les coordonnées réellement renseignées. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["ProfessionalService", "Organization"],
        "@id": abs("/#organisation"),
        name: site.legalName,
        alternateName: site.name,
        url: abs("/"),
        logo: abs("/images/brand/logo-lbf.png"),
        image: abs("/og-image.png"),
        description: site.description,
        areaServed: area,
        address: { "@type": "PostalAddress", addressLocality: "Abidjan", addressCountry: "CI", ...(site.address ? { streetAddress: site.address } : {}) },
        parentOrganization: lbfOrganization,
        ...(site.phone ? { telephone: site.phone } : {}),
        ...(site.email ? { email: site.email } : {}),
        ...(site.openingHours ? { openingHours: site.openingHours } : {}),
        knowsLanguage: "fr",
      },
      { "@type": "WebSite", "@id": abs("/#site"), url: abs("/"), name: site.legalName, inLanguage: "fr-CI", publisher: { "@id": abs("/#organisation") } },
    ],
  };
}

export function serviceJsonLd(s: Service) {
  const provider = s.entity === "big_iti" ? bigItiOrganization : { "@id": abs("/#organisation") };
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.summary,
    url: abs(`/services/${s.slug}`),
    provider,
    areaServed: area,
    serviceType: s.shortTitle,
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}
