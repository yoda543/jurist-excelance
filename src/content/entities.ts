import { BIG_ITI_URL } from "./big-iti";

export type GroupEntity = {
  key: "lbf" | "juris" | "big_iti";
  name: string;
  role: string;
  description: string;
  activities: string[];
  link?: { href: string; label: string; external?: boolean };
};

/** Le groupe LBF DISTRIBUTION et ses entités. */
export const groupEntities: GroupEntity[] = [
  {
    key: "lbf",
    name: "LBF DISTRIBUTION",
    role: "Structure mère du groupe",
    description: "LBF DISTRIBUTION porte le groupe et coordonne ses entités spécialisées.",
    activities: ["Pilotage du groupe", "Coordination des entités"],
  },
  {
    key: "juris",
    name: "JURIS-EXCELLENCE",
    role: "Conseil & assistance",
    description: "Assistance administrative, dossiers, accompagnement professionnel et ressources humaines.",
    activities: ["Assistance administrative", "Mise en relation", "Dossiers de prêt bancaire", "Coaching d'entreprise", "Ressources humaines"],
    link: { href: "/services", label: "Découvrir nos services" },
  },
  {
    key: "big_iti",
    name: "BIG ITI",
    role: "Entité technologique du groupe",
    description: "Intelligence artificielle, automatisation, développement informatique, cybersécurité, marketing digital et innovation.",
    activities: ["Intelligence artificielle", "Automatisation", "Développement", "Cybersécurité", "Marketing digital", "Innovation"],
    link: { href: BIG_ITI_URL, label: "Visiter big-iti.com", external: true },
  },
];
