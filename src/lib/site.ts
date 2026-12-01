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
  /** Description pour les moteurs de recherche et les partages (≈ 150 caractères). */
  metaDescription:
    "Juris-Excellence Conseil & Assistance à Abidjan : assistance administrative, dossiers de prêt bancaire, coaching, RH et solutions digitales avec BIG ITI.",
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

export type NavItem = {
  href: string;
  label: string;
  /** `false` : lien présent dans le menu mobile et le pied de page uniquement. */
  desktop?: boolean;
  /** Sous-menu déroulant (ordinateur) / liste indentée (mobile). */
  children?: readonly { href: string; label: string }[];
};

export const publicNav: readonly NavItem[] = [
  { href: "/", label: "Accueil", desktop: false },
  { href: "/a-propos", label: "À propos" },
  { href: "/notre-groupe", label: "Notre groupe" },
  {
    href: "/services",
    label: "Services",
    children: [
      { href: "/services", label: "Toutes nos offres" },
      { href: "/formules", label: "Nos formules" },
      { href: "/big-iti", label: "BIG ITI — Solutions digitales" },
      { href: "/services/entreprises", label: "Pour les entreprises" },
      { href: "/services/particuliers", label: "Pour les particuliers" },
    ],
  },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/contact", label: "Contact" },
];

/** Liens du pied de page. */
export const footerNav = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/notre-groupe", label: "Notre groupe" },
  { href: "/services", label: "Nos services" },
  { href: "/formules", label: "Nos formules" },
  { href: "/big-iti", label: "BIG ITI" },
  { href: "/services/entreprises", label: "Entreprises" },
  { href: "/services/particuliers", label: "Particuliers" },
  { href: "/partenaires", label: "Partenaires" },
  { href: "/actualites", label: "Actualités" },
  { href: "/demande-de-devis", label: "Demande de devis" },
  { href: "/contact", label: "Contact" },
] as const;
