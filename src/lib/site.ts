/**
 * Informations institutionnelles.
 * Les coordonnées non encore communiquées sont laissées à null : elles ne sont
 * alors pas affichées (aucune donnée inventée). Renseignez-les ici ou via les
 * variables d'environnement correspondantes.
 */
export const site = {
  name: "Juris-Excellence",
  legalName: "JURIS-EXCELLENCE CONSEIL & ASSISTANCE",
  tagline: "Conseil & Assistance juridique",
  description:
    "Cabinet de conseil et d'assistance juridique à Abidjan, au service des entreprises et des particuliers.",
  city: "Abidjan",
  country: "Côte d'Ivoire",
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || null,
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || null,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  openingHours: process.env.NEXT_PUBLIC_CONTACT_HOURS || null,
} as const;

export const publicNav = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "Le cabinet" },
  { href: "/services", label: "Services" },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
] as const;
