import {
  Briefcase, Building2, FileStack, FolderSearch, HandCoins, Handshake, Network, Rocket,
  type LucideIcon,
} from "lucide-react";

export type Audience = "entreprises" | "particuliers";

export type Service = {
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  icon: LucideIcon;
  summary: string;
  intro: string;
  audiences: Audience[];
  forWhom: string[];
  included: string[];
  steps: { title: string; text: string }[];
  /** Précision de périmètre affichée sur la page du service (conformité). */
  scopeNote?: string;
};

/**
 * Catalogue des prestations. Contenu éditorial modifiable ici :
 * toute la navigation, les pages détaillées et le formulaire de contact s'y réfèrent.
 */
export const services: Service[] = [
  {
    slug: "assistance-administrative",
    number: "01",
    title: "Assistance administrative",
    shortTitle: "Assistance administrative",
    icon: FileStack,
    summary: "Constitution de dossiers, rédaction de courriers et accomplissement de vos formalités auprès des administrations.",
    intro: "Les démarches administratives demandent du temps, de la méthode et une parfaite connaissance des pièces exigées. Nous prenons en charge leur préparation et leur suivi pour vous permettre de vous concentrer sur l'essentiel.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Particuliers confrontés à une démarche complexe", "Dirigeants souhaitant déléguer les formalités", "Associations et organisations"],
    included: [
      "Identification des pièces et des conditions requises",
      "Constitution et vérification du dossier",
      "Rédaction de courriers, demandes et réclamations",
      "Dépôt et suivi auprès des services compétents",
      "Information régulière sur l'avancement",
    ],
    steps: [
      { title: "Analyse du besoin", text: "Nous identifions la démarche, les délais et les pièces nécessaires." },
      { title: "Préparation", text: "Nous constituons un dossier complet et conforme." },
      { title: "Suivi", text: "Nous assurons le dépôt et les relances jusqu'à l'aboutissement." },
    ],
  },
  {
    slug: "creation-entreprise",
    number: "02",
    title: "Accompagnement à la création d'entreprise",
    shortTitle: "Création d'entreprise",
    icon: Rocket,
    summary: "Du projet à l'immatriculation : choix de la structure, constitution du dossier et formalités de création.",
    intro: "Créer son entreprise en Côte d'Ivoire suppose de faire les bons choix dès le départ. Nous vous guidons à chaque étape pour une création sereine et conforme.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Porteurs de projet et entrepreneurs", "Commerçants souhaitant formaliser leur activité", "Investisseurs créant une structure locale"],
    included: [
      "Présentation des formes de sociétés et de leurs implications pratiques",
      "Préparation des pièces du dossier de création",
      "Accompagnement dans les formalités d'immatriculation",
      "Organisation des premières obligations administratives",
      "Orientation vers un professionnel habilité pour la rédaction des statuts lorsque requis",
    ],
    steps: [
      { title: "Cadrage du projet", text: "Activité, associés, capital : nous clarifions votre projet." },
      { title: "Constitution du dossier", text: "Nous rassemblons et vérifions l'ensemble des pièces." },
      { title: "Formalités", text: "Nous suivons la procédure jusqu'à l'obtention des documents officiels." },
    ],
    scopeNote: "La rédaction d'actes juridiques réservés et les conseils juridiques réglementés sont assurés par des professionnels habilités partenaires.",
  },
  {
    slug: "gestion-documentaire",
    number: "03",
    title: "Gestion et suivi documentaire",
    shortTitle: "Gestion documentaire",
    icon: FolderSearch,
    summary: "Classement, archivage et suivi des échéances de vos documents administratifs et contractuels.",
    intro: "Un document introuvable ou une échéance oubliée peut coûter cher. Nous organisons vos documents et mettons en place un suivi rigoureux de leurs dates clés.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["PME sans service administratif dédié", "Professionnels indépendants", "Familles gérant un patrimoine documentaire important"],
    included: [
      "Inventaire et classement de vos documents",
      "Mise en place d'une organisation physique et numérique",
      "Suivi des dates d'échéance et de renouvellement",
      "Mise à disposition sécurisée via votre espace client",
      "Alerte avant chaque échéance importante",
    ],
    steps: [
      { title: "Inventaire", text: "Nous recensons vos documents et leurs échéances." },
      { title: "Organisation", text: "Nous structurons un classement clair et durable." },
      { title: "Suivi continu", text: "Nous vous alertons avant chaque date clé." },
    ],
  },
  {
    slug: "dossiers-financement",
    number: "04",
    title: "Accompagnement dans les dossiers de financement",
    shortTitle: "Dossiers de financement",
    icon: HandCoins,
    summary: "Préparation de dossiers de demande de financement auprès des banques, fonds et programmes d'appui.",
    intro: "Un dossier de financement solide doit être complet, cohérent et convaincant. Nous vous aidons à le structurer et à réunir les justificatifs attendus par les financeurs.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Entreprises en recherche de crédit ou de subvention", "Entrepreneurs candidats à des programmes d'appui", "Porteurs de projets personnels"],
    included: [
      "Identification des pièces exigées par le financeur",
      "Aide à la structuration de la présentation du projet",
      "Vérification de la cohérence et de la complétude du dossier",
      "Suivi des échanges et des demandes de compléments",
    ],
    steps: [
      { title: "Diagnostic", text: "Nous évaluons votre projet et les exigences du financeur visé." },
      { title: "Montage", text: "Nous structurons le dossier et réunissons les justificatifs." },
      { title: "Dépôt et suivi", text: "Nous accompagnons le dépôt et répondons aux demandes de compléments." },
    ],
    scopeNote: "Nous ne sommes ni un établissement de crédit ni un intermédiaire financier : la décision de financement appartient exclusivement à l'organisme sollicité.",
  },
  {
    slug: "coaching-developpement",
    number: "05",
    title: "Coaching en développement d'entreprise",
    shortTitle: "Coaching d'entreprise",
    icon: Briefcase,
    summary: "Accompagnement des dirigeants dans l'organisation, la structuration et le développement de leur activité.",
    intro: "Développer une entreprise, c'est aussi structurer son organisation. Nous accompagnons les dirigeants dans la mise en place de méthodes et d'outils adaptés à leur croissance.",
    audiences: ["entreprises"],
    forWhom: ["Dirigeants de TPE et PME", "Entrepreneurs en phase de croissance", "Commerçants souhaitant se structurer"],
    included: [
      "Diagnostic organisationnel et administratif",
      "Définition d'un plan d'actions priorisé",
      "Mise en place de procédures et d'outils de suivi",
      "Points d'étape réguliers avec le dirigeant",
    ],
    steps: [
      { title: "Diagnostic", text: "Nous analysons votre organisation et vos objectifs." },
      { title: "Plan d'actions", text: "Nous définissons ensemble les priorités et le calendrier." },
      { title: "Accompagnement", text: "Nous suivons la mise en œuvre et ajustons si nécessaire." },
    ],
  },
  {
    slug: "negociation-reglement-amiable",
    number: "06",
    title: "Assistance à la négociation et au règlement amiable",
    shortTitle: "Négociation & amiable",
    icon: Handshake,
    summary: "Préparation et facilitation des échanges pour trouver une issue amiable à un différend.",
    intro: "Beaucoup de différends trouvent une solution satisfaisante sans procédure. Nous vous aidons à préparer vos échanges, à formaliser vos propositions et à favoriser le dialogue.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Entreprises confrontées à un impayé ou à un désaccord commercial", "Particuliers en litige avec un prestataire, un bailleur ou un voisin"],
    included: [
      "Analyse factuelle de la situation et des pièces",
      "Préparation des échanges et des propositions",
      "Rédaction de courriers de relance et de propositions amiables",
      "Facilitation des échanges entre les parties",
      "Orientation vers un avocat ou un commissaire de justice partenaire si une procédure devient nécessaire",
    ],
    steps: [
      { title: "Analyse", text: "Nous examinons les faits, les pièces et vos objectifs." },
      { title: "Préparation", text: "Nous élaborons une stratégie d'échange et des propositions." },
      { title: "Dialogue", text: "Nous facilitons la recherche d'un accord entre les parties." },
    ],
    scopeNote: "La représentation et l'assistance en justice relèvent exclusivement des professionnels habilités (avocats, commissaires de justice) avec lesquels nous collaborons.",
  },
  {
    slug: "mise-en-relation",
    number: "07",
    title: "Mise en relation avec des professionnels qualifiés",
    shortTitle: "Mise en relation",
    icon: Network,
    summary: "Orientation vers des avocats, notaires, commissaires de justice, experts-comptables et autres professionnels habilités.",
    intro: "Certaines situations nécessitent l'intervention d'un professionnel réglementé. Nous vous orientons vers des partenaires qualifiés et assurons la coordination de votre dossier.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Toute personne ayant besoin d'un professionnel habilité", "Entreprises souhaitant un interlocuteur unique pour coordonner leurs dossiers"],
    included: [
      "Identification du professionnel adapté à votre besoin",
      "Préparation et transmission de votre dossier",
      "Coordination des échanges et des échéances",
      "Suivi de l'avancement pour votre compte",
    ],
    steps: [
      { title: "Qualification", text: "Nous identifions précisément la nature de votre besoin." },
      { title: "Orientation", text: "Nous vous présentons un professionnel habilité partenaire." },
      { title: "Coordination", text: "Nous facilitons les échanges et suivons le dossier." },
    ],
    scopeNote: "Les professionnels partenaires interviennent sous leur propre responsabilité, selon les règles de leur profession. Vous restez libre de votre choix.",
  },
  {
    slug: "suivi-administratif",
    number: "08",
    title: "Suivi administratif des dossiers",
    shortTitle: "Suivi de dossiers",
    icon: Building2,
    summary: "Suivi rigoureux de vos dossiers en cours, relances et compte rendu régulier via votre espace client.",
    intro: "Un dossier déposé n'est pas un dossier traité. Nous assurons le suivi, les relances et vous tenons informé de chaque évolution jusqu'à son aboutissement.",
    audiences: ["entreprises", "particuliers"],
    forWhom: ["Clients ayant plusieurs dossiers en cours", "Personnes résidant hors d'Abidjan ou à l'étranger", "Entreprises souhaitant externaliser le suivi"],
    included: [
      "Tableau de suivi de chaque dossier",
      "Relances auprès des interlocuteurs concernés",
      "Compte rendu des étapes dans votre espace client",
      "Alerte en cas de pièce manquante ou de délai",
    ],
    steps: [
      { title: "Reprise du dossier", text: "Nous faisons le point sur l'état d'avancement." },
      { title: "Relances", text: "Nous suivons activement chaque démarche." },
      { title: "Compte rendu", text: "Vous êtes informé à chaque étape, en ligne." },
    ],
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const servicesFor = (a: Audience) => services.filter((s) => s.audiences.includes(a));

export const SERVICE_OTHER = "Autre demande";
const titles = services.map((s) => s.title);
export const SERVICE_TITLES: [string, ...string[]] = [titles[0]!, ...titles.slice(1), SERVICE_OTHER];
