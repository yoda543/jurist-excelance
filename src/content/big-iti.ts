import {
  Bot, Boxes, ChartColumn, Code2, GraduationCap, Megaphone, Network, Server, ShieldCheck, Workflow,
  type LucideIcon,
} from "lucide-react";

export const BIG_ITI_URL = "https://big-iti.com/";

export const BIG_ITI_SUBCATEGORIES = [
  "intelligence_artificielle",
  "automatisation",
  "cybersecurite",
  "developpement",
  "marketing_digital",
  "data_bi",
  "materiel_infrastructures",
  "robotique_iot",
  "formation",
  "autre",
] as const;
export type BigItiSubcategory = (typeof BIG_ITI_SUBCATEGORIES)[number];

export type BigItiDomain = { key: BigItiSubcategory; letter: string; title: string; shortLabel: string; formLabel: string; icon: LucideIcon; items: string[] };

/** Domaines de BIG ITI — entité technologique du groupe LBF DISTRIBUTION. */
export const bigItiDomains: BigItiDomain[] = [
  { key: "intelligence_artificielle", shortLabel: "IA", letter: "A", title: "Intelligence artificielle", formLabel: "Intelligence artificielle", icon: Bot,
    items: ["Agents IA", "Assistants virtuels", "Chatbots", "Solutions IA pour entreprises", "IA locale et privée"] },
  { key: "automatisation", shortLabel: "Automatisation", letter: "B", title: "Automatisation", formLabel: "Automatisation", icon: Workflow,
    items: ["Automatisation des tâches administratives", "Automatisation commerciale", "Automatisation des processus", "Workflows intelligents", "Intégration de logiciels"] },
  { key: "cybersecurite", shortLabel: "Cybersécurité", letter: "C", title: "Cybersécurité", formLabel: "Cybersécurité", icon: ShieldCheck,
    items: ["Audit de sécurité", "Protection des données", "Sécurisation des comptes", "Sauvegarde", "Sensibilisation aux cybermenaces"] },
  { key: "developpement", shortLabel: "Développement", letter: "D", title: "Développement informatique", formLabel: "Développement informatique", icon: Code2,
    items: ["Création de sites web", "Développement d'applications web", "Développement d'applications mobiles", "Création de logiciels de gestion", "Solutions personnalisées"] },
  { key: "marketing_digital", shortLabel: "Marketing digital", letter: "E", title: "Marketing digital", formLabel: "Marketing digital", icon: Megaphone,
    items: [
      "Gestion des réseaux sociaux", "Community management", "Création de contenus", "Création de visuels publicitaires",
      "Publicité Facebook et Instagram", "Publicité TikTok", "Référencement SEO", "Stratégie digitale",
      "Branding et identité visuelle", "Création de logos", "Conception de campagnes publicitaires", "Analyse des performances marketing",
    ] },
  { key: "data_bi", shortLabel: "Data", letter: "F", title: "Data et Business Intelligence", formLabel: "Data et Business Intelligence", icon: ChartColumn,
    items: ["Analyse de données", "Tableaux de bord", "Power BI", "Rapports automatisés", "Indicateurs de performance"] },
  { key: "materiel_infrastructures", shortLabel: "Infrastructures", letter: "G", title: "Matériel et infrastructures informatiques", formLabel: "Matériel et infrastructures", icon: Server,
    items: ["Fourniture de matériel informatique", "Installation informatique", "Configuration de réseaux", "Serveurs", "Maintenance", "Infrastructures IT"] },
  { key: "robotique_iot", shortLabel: "Robotique", letter: "H", title: "Robotique et objets connectés", formLabel: "Robotique et IoT", icon: Network,
    items: ["Internet des objets", "Capteurs connectés", "Automatisation intelligente", "Vision par ordinateur", "Solutions connectées"] },
  { key: "formation", shortLabel: "Formation", letter: "I", title: "Formation technologique", formLabel: "Formation", icon: GraduationCap,
    items: ["Formation en intelligence artificielle", "Formation Excel", "Formation en informatique", "Formation en cybersécurité", "Formation en marketing digital", "Formation aux outils numériques"] },
  { key: "autre", shortLabel: "Solutions technologiques", letter: "J", title: "Autres solutions BIG ITI", formLabel: "Autre solution technologique", icon: Boxes,
    items: ["Solutions technologiques pour PME", "Boutique technologique", "Solutions numériques personnalisées", "Travail en ligne", "Innovations et projets technologiques"] },
];

/** « IA · Automatisation · … » */
export const bigItiSummary = bigItiDomains.map((d) => d.shortLabel).join(" · ");

export const getBigItiDomain = (k: string) => bigItiDomains.find((d) => d.key === k);
