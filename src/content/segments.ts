import { Building, Landmark, Rocket, Store, Users, type LucideIcon } from "lucide-react";

export type Segment = { id: string; title: string; icon: LucideIcon; text: string; needs: string[]; services: string[] };

export const businessSegments: Segment[] = [
  {
    id: "pme", title: "PME", icon: Building,
    text: "Un appui administratif externalisé pour les structures qui n'ont pas de service dédié.",
    needs: ["Externalisation des formalités", "Organisation documentaire", "Suivi des échéances"],
    services: ["assistance-administrative", "gestion-documentaire", "suivi-administratif"],
  },
  {
    id: "entrepreneurs", title: "Entrepreneurs", icon: Rocket,
    text: "Un accompagnement pas à pas pour lancer et structurer votre activité.",
    needs: ["Création de l'entreprise", "Recherche de financement", "Structuration de l'activité"],
    services: ["creation-entreprise", "dossiers-financement", "coaching-developpement"],
  },
  {
    id: "societes", title: "Sociétés", icon: Landmark,
    text: "Un interlocuteur unique pour coordonner vos démarches et vos partenaires professionnels.",
    needs: ["Coordination des intervenants", "Suivi des dossiers en cours", "Résolution amiable des différends"],
    services: ["suivi-administratif", "mise-en-relation", "negociation-reglement-amiable"],
  },
  {
    id: "commercants", title: "Commerçants", icon: Store,
    text: "Formaliser, organiser et sécuriser votre activité commerciale au quotidien.",
    needs: ["Formalisation de l'activité", "Relances et impayés", "Accès au financement"],
    services: ["creation-entreprise", "negociation-reglement-amiable", "dossiers-financement"],
  },
  {
    id: "organisations", title: "Organisations", icon: Users,
    text: "Associations, ONG et structures collectives : une gestion administrative rigoureuse.",
    needs: ["Formalités et déclarations", "Archivage et traçabilité", "Accompagnement des dossiers de subvention"],
    services: ["assistance-administrative", "gestion-documentaire", "dossiers-financement"],
  },
];

export const individualNeeds = [
  { title: "Démarches administratives", text: "Constitution de dossiers, demandes de documents officiels, réclamations et courriers." },
  { title: "Logement & foncier", text: "Préparation des dossiers et suivi des démarches, avec orientation vers un notaire partenaire pour les actes." },
  { title: "Vie familiale", text: "Organisation des pièces et démarches liées aux événements familiaux, en lien avec les professionnels compétents." },
  { title: "Projets personnels", text: "Montage de dossiers de financement et accompagnement de vos projets." },
  { title: "Différends du quotidien", text: "Préparation d'échanges et recherche de solutions amiables avec un prestataire, un bailleur ou un voisin." },
  { title: "Ivoiriens de la diaspora", text: "Suivi à distance de vos démarches en Côte d'Ivoire, avec compte rendu dans votre espace client." },
];
