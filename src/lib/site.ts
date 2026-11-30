/**
 * Informations institutionnelles.
 * Les coordonnées non encore communiquées restent à null : elles ne sont alors
 * pas affichées (aucune donnée inventée). Renseignez-les dans .env.local.
 */
const whatsappDigits = (process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "").replace(/\D/g, "");

export const site = {
  name: "Juris-Excellence",
  legalName: "JURIS-EXCELLENCE CONSEIL & ASSISTANCE",
  tagline: "Conseil & Assistance",
  description:
    "Cabinet de conseil et d'assistance à Abidjan : accompagnement des entreprises et des particuliers dans leurs démarches administratives, contractuelles et organisationnelles.",
  city: "Abidjan",
  country: "Côte d'Ivoire",
  address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS || null,
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || null,
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || null,
  openingHours: process.env.NEXT_PUBLIC_CONTACT_HOURS || null,
  whatsapp: whatsappDigits.length >= 8 ? whatsappDigits : null,
} as const;

export const whatsappUrl = (text = "Bonjour, je souhaite être accompagné(e) par Juris-Excellence.") =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : null;

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** `desktop: false` : lien affiché dans le menu mobile et le pied de page uniquement. */
export const publicNav: readonly { href: string; label: string; desktop?: boolean }[] = [
  { href: "/", label: "Accueil", desktop: false },
  { href: "/a-propos", label: "À propos" },
  { href: "/services", label: "Services" },
  { href: "/services/entreprises", label: "Entreprises" },
  { href: "/services/particuliers", label: "Particuliers" },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
];
