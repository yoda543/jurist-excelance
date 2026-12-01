import {
  Briefcase, CalendarCheck, Cpu, FileStack, Landmark, Network, ReceiptText, UsersRound,
  type LucideIcon,
} from "lucide-react";

export type Audience = "entreprises" | "particuliers";
export type Entity = "juris_excellence" | "big_iti";

export type Service = {
  slug: string;
  /** Clé enregistrée en base (leads.service_category) */
  category: ServiceCategory;
  number: string;
  kind: "domaine" | "formule";
  entity: Entity;
  title: string;
  shortTitle: string;
  icon: LucideIcon;
  summary: string;
  intro: string;
  audiences: Audience[];
  objectives: string[];
  /** Prestations incluses (domaines) ou avantages (formules) */
  included: string[];
  includedLabel: string;
  forWhom: string[];
  modalities: { title: string; text: string }[];
  cta: { label: string; type: "devis" | "accompagnement" };
  /** Précision de périmètre affichée sur la page (conformité). */
  scopeNote?: string;
};

export const SERVICE_CATEGORIES = [
  "assistance_administrative",
  "mise_en_relation",
  "pret_bancaire",
  "coaching",
  "solutions_digitales",
  "ressources_humaines",
  "abonnement_mensuel",
  "prestation_carte",
] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

const DEVIS = { label: "Demander un devis", type: "devis" } as const;

/**
 * Catalogue officiel : 6 domaines de prestations + 2 formules commerciales.
 * Toute la navigation, les pages détaillées et les formulaires s'y réfèrent.
 */
export const services: Service[] = [
  {
    slug: "assistance-administrative",
    category: "assistance_administrative",
    number: "01",
    kind: "domaine",
    entity: "juris_excellence",
    title: "Assistance administrative et accompagnement non contentieux",
    shortTitle: "Assistance administrative",
    icon: FileStack,
    summary: "Formalités administratives, constitution, organisation et suivi de vos dossiers.",
    intro: "Nous accompagnons les entreprises et les particuliers dans leurs formalités administratives et dans la constitution, l'organisation et le suivi de leurs dossiers.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Vous faire gagner du temps sur vos démarches",
      "Garantir des dossiers complets et bien organisés",
      "Assurer un suivi rigoureux jusqu'à l'aboutissement",
    ],
    includedLabel: "Prestations incluses",
    included: [
      "Constitution de dossiers administratifs",
      "Préparation de documents",
      "Classement et gestion documentaire",
      "Suivi des démarches administratives",
      "Assistance dans les formalités professionnelles",
      "Accompagnement administratif des entreprises",
      "Assistance administrative aux particuliers",
    ],
    forWhom: ["Entreprises et dirigeants", "Professionnels indépendants", "Associations et organisations", "Particuliers"],
    modalities: [
      { title: "Analyse du besoin", text: "Nous identifions la démarche, les délais et les pièces nécessaires." },
      { title: "Préparation", text: "Nous constituons et vérifions un dossier complet." },
      { title: "Suivi", text: "Nous assurons le dépôt, les relances et le compte rendu dans votre espace client." },
    ],
    cta: DEVIS,
    scopeNote: "Accompagnement exclusivement non contentieux. Les actes réservés aux professions réglementées sont confiés à des professionnels habilités partenaires.",
  },
  {
    slug: "mise-en-relation",
    category: "mise_en_relation",
    number: "02",
    kind: "domaine",
    entity: "juris_excellence",
    title: "Mise en relation professionnelle",
    shortTitle: "Mise en relation",
    icon: Network,
    summary: "Mise en relation avec des experts, consultants, investisseurs et prestataires adaptés à vos besoins.",
    intro: "Nous facilitons la mise en relation entre nos clients et des partenaires professionnels susceptibles de répondre à leurs besoins.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Trouver rapidement le bon interlocuteur",
      "Accéder à un réseau de professionnels qualifiés",
      "Faciliter les premiers échanges",
    ],
    includedLabel: "Prestations incluses",
    included: [
      "Mise en relation avec des experts",
      "Mise en relation avec des consultants",
      "Mise en relation avec des investisseurs",
      "Mise en relation avec des prestataires",
      "Recherche de partenaires professionnels",
      "Orientation vers des spécialistes adaptés aux besoins du client",
    ],
    forWhom: ["Entrepreneurs et porteurs de projet", "PME en recherche de partenaires", "Particuliers ayant besoin d'un spécialiste"],
    modalities: [
      { title: "Qualification", text: "Nous précisons la nature de votre besoin et vos critères." },
      { title: "Identification", text: "Nous recherchons les profils correspondants dans notre réseau." },
      { title: "Mise en relation", text: "Nous organisons le premier contact et suivons son déroulement." },
    ],
    cta: DEVIS,
    scopeNote: "Les professionnels mis en relation interviennent sous leur propre responsabilité ; vous restez libre de votre choix. Aucune levée de fonds n'est garantie.",
  },
  {
    slug: "dossiers-pret-bancaire",
    category: "pret_bancaire",
    number: "03",
    kind: "domaine",
    entity: "juris_excellence",
    title: "Accompagnement aux dossiers de prêt bancaire",
    shortTitle: "Dossiers de prêt bancaire",
    icon: Landmark,
    summary: "Constitution et organisation administrative de vos dossiers de financement bancaire.",
    intro: "Nous accompagnons les entreprises et les particuliers dans la constitution et l'organisation administrative de leurs dossiers de financement bancaire.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Présenter un dossier complet et ordonné",
      "Réunir les justificatifs attendus par l'établissement",
      "Suivre les demandes de compléments sans retard",
    ],
    includedLabel: "Prestations incluses",
    included: [
      "Constitution de dossiers de financement",
      "Organisation des justificatifs",
      "Préparation des pièces administratives",
      "Vérification de la complétude des dossiers",
      "Suivi des documents demandés",
      "Assistance administrative dans les démarches auprès des établissements financiers",
    ],
    forWhom: ["Entreprises en recherche de crédit", "Entrepreneurs", "Particuliers porteurs d'un projet"],
    modalities: [
      { title: "Diagnostic", text: "Nous recensons les exigences de l'établissement visé." },
      { title: "Constitution", text: "Nous organisons les justificatifs et vérifions la complétude." },
      { title: "Suivi", text: "Nous assurons le suivi des pièces demandées jusqu'à la décision." },
    ],
    cta: DEVIS,
    scopeNote: "Nous n'offrons aucune garantie d'obtention d'un prêt ou d'un financement : la décision appartient exclusivement à l'établissement financier. Nous ne sommes ni une banque ni un intermédiaire financier.",
  },
  {
    slug: "coaching-developpement",
    category: "coaching",
    number: "04",
    kind: "domaine",
    entity: "juris_excellence",
    title: "Coaching en développement d'entreprise",
    shortTitle: "Coaching entreprise",
    icon: Briefcase,
    summary: "Développement des activités, organisation et amélioration des performances.",
    intro: "Nous accompagnons les entrepreneurs et les entreprises dans le développement de leurs activités, leur organisation et l'amélioration de leurs performances.",
    audiences: ["entreprises"],
    objectives: [
      "Structurer l'organisation et les activités",
      "Définir des objectifs clairs et mesurables",
      "Améliorer durablement les performances",
    ],
    includedLabel: "Prestations incluses",
    included: [
      "Coaching entrepreneurial",
      "Accompagnement à la création et au développement d'entreprise",
      "Organisation administrative",
      "Structuration des activités",
      "Accompagnement dans la définition des objectifs",
      "Suivi de développement",
      "Conseils organisationnels",
      "Accompagnement à l'amélioration des performances",
    ],
    forWhom: ["Porteurs de projet", "Dirigeants de TPE et PME", "Commerçants souhaitant se structurer"],
    modalities: [
      { title: "Diagnostic", text: "Nous analysons votre organisation, vos forces et vos priorités." },
      { title: "Plan d'actions", text: "Nous définissons ensemble les objectifs et le calendrier." },
      { title: "Suivi", text: "Des points réguliers pour mesurer les progrès et ajuster." },
    ],
    cta: DEVIS,
  },
  {
    slug: "solutions-informatiques-digitales",
    category: "solutions_digitales",
    number: "05",
    kind: "domaine",
    entity: "big_iti",
    title: "Solutions informatiques et digitales",
    shortTitle: "Solutions informatiques / BIG ITI",
    icon: Cpu,
    summary: "Par BIG ITI : IA, automatisation, développement, cybersécurité, marketing digital et innovation.",
    intro: "À travers BIG ITI, notre entité spécialisée dans les technologies et l'innovation, nous accompagnons les entreprises et les particuliers dans leur transformation numérique. Nous proposons des solutions informatiques, de l'intelligence artificielle, du marketing digital, du développement logiciel et de la cybersécurité.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Accélérer votre transformation numérique",
      "Automatiser et sécuriser vos activités",
      "Développer votre visibilité et vos ventes en ligne",
    ],
    includedLabel: "10 domaines d'expertise technologique",
    included: [],
    forWhom: ["PME et grandes entreprises", "Entrepreneurs et commerçants", "Organisations", "Particuliers"],
    modalities: [
      { title: "Expression du besoin", text: "Vous nous décrivez votre projet via le formulaire en choisissant le domaine concerné." },
      { title: "Prise en charge par BIG ITI", text: "Votre demande est transmise à l'équipe BIG ITI, qui l'étudie et vous recontacte." },
      { title: "Proposition", text: "BIG ITI vous adresse une proposition technique et un devis." },
    ],
    cta: DEVIS,
    scopeNote: "Ces prestations sont réalisées par BIG ITI, entité technologique du groupe LBF DISTRIBUTION, qui en assume l'entière responsabilité. JURIS-EXCELLENCE oriente et transmet votre demande.",
  },
  {
    slug: "ressources-humaines",
    category: "ressources_humaines",
    number: "06",
    kind: "domaine",
    entity: "juris_excellence",
    title: "Ressources humaines (RH)",
    shortTitle: "Ressources humaines",
    icon: UsersRound,
    summary: "Organisation et gestion administrative de vos ressources humaines.",
    intro: "Nous accompagnons les entreprises dans l'organisation et la gestion administrative de leurs ressources humaines.",
    audiences: ["entreprises"],
    objectives: [
      "Disposer de dossiers du personnel complets et à jour",
      "Fluidifier le recrutement et l'intégration",
      "Organiser durablement la fonction RH",
    ],
    includedLabel: "Prestations incluses",
    included: [
      "Gestion administrative du personnel",
      "Constitution des dossiers employés",
      "Organisation des documents RH",
      "Assistance au recrutement",
      "Préparation des fiches de poste",
      "Suivi administratif des collaborateurs",
      "Classement et archivage des documents",
      "Accompagnement organisationnel RH",
    ],
    forWhom: ["PME sans service RH dédié", "Entreprises en croissance", "Organisations et associations"],
    modalities: [
      { title: "État des lieux", text: "Nous faisons le point sur vos pratiques et vos documents RH." },
      { title: "Organisation", text: "Nous structurons les dossiers, les fiches de poste et les procédures." },
      { title: "Suivi", text: "Nous assurons le suivi administratif selon la fréquence convenue." },
    ],
    cta: DEVIS,
  },
  {
    slug: "abonnement-mensuel",
    category: "abonnement_mensuel",
    number: "07",
    kind: "formule",
    entity: "juris_excellence",
    title: "Formules flexibles — Abonnement mensuel",
    shortTitle: "Abonnement mensuel",
    icon: CalendarCheck,
    summary: "Pour vos besoins réguliers : un accompagnement continu et des dépenses prévisibles.",
    intro: "Une formule destinée aux entreprises et aux particuliers ayant des besoins réguliers en assistance administrative et en accompagnement.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Bénéficier d'un accompagnement dans la durée",
      "Disposer d'un interlocuteur qui connaît vos dossiers",
      "Maîtriser votre budget",
    ],
    includedLabel: "Avantages",
    included: [
      "Accompagnement régulier",
      "Suivi des demandes",
      "Assistance administrative continue selon le contrat",
      "Interlocuteur dédié selon la formule",
      "Prévisibilité des dépenses",
    ],
    forWhom: ["Entreprises aux besoins administratifs récurrents", "Professionnels indépendants", "Particuliers ayant des démarches régulières"],
    modalities: [
      { title: "Analyse de vos besoins", text: "Nous évaluons la nature et la fréquence de vos demandes." },
      { title: "Proposition de formule", text: "Nous vous adressons une proposition d'abonnement adaptée, tarif sur devis." },
      { title: "Accompagnement continu", text: "Vos demandes sont traitées et suivies selon le contrat signé." },
    ],
    cta: { label: "Demander un abonnement", type: "accompagnement" },
  },
  {
    slug: "prestation-a-la-carte",
    category: "prestation_carte",
    number: "08",
    kind: "formule",
    entity: "juris_excellence",
    title: "Prestations à la carte — Offre personnalisée",
    shortTitle: "Prestations à la carte",
    icon: ReceiptText,
    summary: "Pour vos besoins ponctuels : une prestation sur mesure, sur devis préalable.",
    intro: "Une formule destinée aux clients ayant des besoins ponctuels ou spécifiques.",
    audiences: ["entreprises", "particuliers"],
    objectives: [
      "Répondre précisément à un besoin ponctuel",
      "Ne payer que la prestation réalisée",
      "Connaître le coût avant tout engagement",
    ],
    includedLabel: "Avantages",
    included: [
      "Paiement par prestation",
      "Tarification selon le besoin",
      "Souplesse dans les demandes",
      "Accompagnement personnalisé",
      "Devis préalable",
    ],
    forWhom: ["Entreprises ayant un besoin ponctuel", "Particuliers", "Clients souhaitant tester nos services"],
    modalities: [
      { title: "Description du besoin", text: "Vous nous exposez votre demande." },
      { title: "Devis préalable", text: "Nous vous adressons un devis détaillé, sans engagement." },
      { title: "Réalisation", text: "La prestation démarre après acceptation du devis." },
    ],
    cta: DEVIS,
  },
];

export const getService = (slug: string) => services.find((s) => s.slug === slug);
export const getServiceByCategory = (c: string) => services.find((s) => s.category === c);
export const servicesFor = (a: Audience) => services.filter((s) => s.audiences.includes(a));
export const domains = services.filter((s) => s.kind === "domaine");
export const formulas = services.filter((s) => s.kind === "formule");

/** Libellés courts proposés dans les formulaires (ordre officiel). */
export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  assistance_administrative: "Assistance administrative",
  mise_en_relation: "Mise en relation professionnelle",
  pret_bancaire: "Dossier de prêt bancaire",
  coaching: "Coaching en développement d'entreprise",
  solutions_digitales: "Solutions informatiques et digitales / BIG ITI",
  ressources_humaines: "Ressources humaines",
  abonnement_mensuel: "Abonnement mensuel",
  prestation_carte: "Prestation à la carte",
};

/** Anciennes adresses de services, redirigées vers le catalogue actuel. */
export const LEGACY_SERVICE_REDIRECTS: Record<string, string> = {
  "creation-entreprise": "coaching-developpement",
  "gestion-documentaire": "assistance-administrative",
  "suivi-administratif": "assistance-administrative",
  "dossiers-financement": "dossiers-pret-bancaire",
  "negociation-reglement-amiable": "assistance-administrative",
};

/** Lien vers le formulaire adapté (devis → page dédiée, sinon page Contact). */
export function requestHref(type: "devis" | "accompagnement" | "rendez-vous", service?: string, domaine?: string) {
  const q = new URLSearchParams();
  if (service) q.set("service", service);
  if (domaine) q.set("domaine", domaine);
  if (type === "devis") return `/demande-de-devis${q.size ? `?${q}` : ""}`;
  q.set("type", type);
  return `/contact?${q}#formulaire`;
}
