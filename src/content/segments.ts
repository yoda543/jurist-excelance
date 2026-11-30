import { Building, Landmark, Rocket, Store, Users, type LucideIcon } from "lucide-react";

export type Segment = { id: string; title: string; icon: LucideIcon; text: string; needs: string[]; services: string[] };

export const businessSegments: Segment[] = [
  {
    id: "pme", title: "PME", icon: Building,
    text: "Un appui administratif externalisé pour les structures qui n'ont pas de service dédié.",
    needs: ["Externalisation des formalités", "Gestion administrative du personnel", "Accompagnement régulier"],
    services: ["assistance-administrative", "ressources-humaines", "abonnement-mensuel"],
  },
  {
    id: "entrepreneurs", title: "Entrepreneurs", icon: Rocket,
    text: "Un accompagnement pas à pas pour lancer et structurer votre activité.",
    needs: ["Création et développement de l'activité", "Dossier de prêt bancaire", "Outils numériques et visibilité"],
    services: ["coaching-developpement", "dossiers-pret-bancaire", "solutions-informatiques-digitales"],
  },
  {
    id: "societes", title: "Sociétés", icon: Landmark,
    text: "Un interlocuteur unique pour coordonner vos démarches et vos partenaires professionnels.",
    needs: ["Recherche de partenaires et d'experts", "Organisation RH", "Transformation numérique"],
    services: ["mise-en-relation", "ressources-humaines", "solutions-informatiques-digitales"],
  },
  {
    id: "commercants", title: "Commerçants", icon: Store,
    text: "Formaliser, organiser et sécuriser votre activité commerciale au quotidien.",
    needs: ["Formalisation de l'activité", "Accès au financement bancaire", "Marketing digital"],
    services: ["assistance-administrative", "dossiers-pret-bancaire", "solutions-informatiques-digitales"],
  },
  {
    id: "organisations", title: "Organisations", icon: Users,
    text: "Associations, ONG et structures collectives : une gestion administrative rigoureuse.",
    needs: ["Formalités et gestion documentaire", "Gestion administrative des collaborateurs", "Besoins ponctuels sur devis"],
    services: ["assistance-administrative", "ressources-humaines", "prestation-a-la-carte"],
  },
];

export const individualNeeds = [
  { title: "Démarches administratives", text: "Constitution de dossiers, demandes de documents officiels, réclamations et courriers." },
  { title: "Logement & foncier", text: "Préparation des dossiers et suivi des démarches, avec orientation vers un notaire partenaire pour les actes." },
  { title: "Vie familiale", text: "Organisation des pièces et démarches liées aux événements familiaux, en lien avec les professionnels compétents." },
  { title: "Dossier de prêt bancaire", text: "Constitution et organisation de votre dossier de financement, sans garantie d'obtention." },
  { title: "Mise en relation", text: "Orientation vers l'expert, le consultant ou le prestataire adapté à votre besoin." },
  { title: "Ivoiriens de la diaspora", text: "Suivi à distance de vos démarches en Côte d'Ivoire, avec compte rendu dans votre espace client." },
];
