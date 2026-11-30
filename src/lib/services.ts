import {
  Briefcase, Building, FileSignature, Gavel, HandCoins, Home, Landmark, Scale, ShieldCheck, Users,
  type LucideIcon,
} from "lucide-react";

export type ServiceItem = { title: string; description: string; icon: LucideIcon };

/** Domaines d'intervention présentés sur le site public. */
export const businessServices: ServiceItem[] = [
  { icon: Building, title: "Création & vie des sociétés", description: "Choix de la forme sociale, rédaction des statuts, formalités d'immatriculation, assemblées, modifications statutaires et opérations sur le capital, conformément aux Actes uniformes OHADA." },
  { icon: FileSignature, title: "Contrats commerciaux", description: "Rédaction, relecture et négociation de vos contrats : prestations, distribution, partenariats, baux commerciaux, conditions générales." },
  { icon: Users, title: "Droit du travail & social", description: "Contrats de travail, règlement intérieur, procédures disciplinaires, ruptures, relations avec les représentants du personnel et obligations sociales." },
  { icon: HandCoins, title: "Recouvrement de créances", description: "Relances, mises en demeure, procédures simplifiées de recouvrement et suivi des voies d'exécution." },
  { icon: ShieldCheck, title: "Conformité & veille juridique", description: "Audit juridique, mise en conformité réglementaire, veille et accompagnement régulier de la direction." },
  { icon: Gavel, title: "Assistance précontentieuse & contentieuse", description: "Analyse des risques, stratégie, recherche de solutions amiables et coordination avec les auxiliaires de justice en cas de procédure." },
];

export const individualServices: ServiceItem[] = [
  { icon: Home, title: "Immobilier & foncier", description: "Sécurisation des acquisitions, vérifications foncières, baux d'habitation, accompagnement dans les démarches administratives." },
  { icon: Users, title: "Famille & successions", description: "Mariage, régimes matrimoniaux, divorce, filiation, successions et libéralités : conseil et accompagnement dans les démarches." },
  { icon: Briefcase, title: "Salariés", description: "Analyse de votre contrat, conseils en cas de litige avec l'employeur, rupture du contrat de travail et droits associés." },
  { icon: Scale, title: "Litiges du quotidien", description: "Consommation, voisinage, assurances, dettes : évaluation de votre situation et recherche de la meilleure issue." },
  { icon: Landmark, title: "Démarches administratives", description: "Constitution de dossiers, rédaction de courriers et requêtes, suivi auprès des administrations." },
  { icon: FileSignature, title: "Rédaction d'actes", description: "Reconnaissances de dette, procurations, contrats entre particuliers et tout acte sous seing privé." },
];
