import { Award, CheckCircle2, Eye, Lock, Scale, Sparkles, type LucideIcon } from "lucide-react";

/**
 * Textes institutionnels. À ADAPTER par la direction : ces formulations sont
 * volontairement générales et ne contiennent ni date, ni chiffre, ni nom
 * qui n'aurait pas été communiqué.
 */
export const about = {
  history: [
    "JURIS-EXCELLENCE CONSEIL & ASSISTANCE est née d'un constat simple : à Abidjan, entreprises et particuliers consacrent un temps considérable à des démarches administratives, contractuelles et organisationnelles souvent complexes, sans toujours savoir à qui s'adresser.",
    "La structure a été créée pour offrir un interlocuteur unique, rigoureux et discret, capable de prendre en charge ces démarches, de les suivre jusqu'à leur aboutissement et, lorsque la situation l'exige, d'orienter vers les professionnels habilités compétents.",
  ],
  mission: "Simplifier et sécuriser les démarches de nos clients en leur apportant un accompagnement méthodique, transparent et adapté à leur situation.",
  vision: "Devenir une référence de l'accompagnement administratif et organisationnel en Côte d'Ivoire, reconnue pour la qualité de son suivi et la confiance qu'elle inspire.",
};

export const values: { title: string; text: string; icon: LucideIcon }[] = [
  { title: "Intégrité", icon: Scale, text: "Nous agissons avec honnêteté et loyauté, dans le seul intérêt de nos clients." },
  { title: "Professionnalisme", icon: Award, text: "Chaque dossier est traité avec méthode, compétence et exigence." },
  { title: "Confidentialité", icon: Lock, text: "Les informations qui nous sont confiées restent strictement protégées." },
  { title: "Transparence", icon: Eye, text: "Nos conditions d'intervention sont claires et présentées par écrit avant tout engagement." },
  { title: "Excellence", icon: Sparkles, text: "Nous visons la qualité dans le moindre détail, du premier contact au suivi final." },
  { title: "Respect des engagements", icon: CheckCircle2, text: "Nous tenons nos délais et vous informons de chaque évolution." },
];

export const approach = [
  { title: "Écouter", text: "Comprendre précisément votre situation, vos contraintes et vos objectifs." },
  { title: "Analyser", text: "Identifier les démarches, les pièces, les délais et les interlocuteurs." },
  { title: "Proposer", text: "Vous remettre une proposition d'accompagnement claire, chiffrée par devis." },
  { title: "Accompagner", text: "Conduire les démarches et vous informer de chaque étape." },
  { title: "Suivre", text: "Assurer le suivi jusqu'à l'aboutissement, avec un compte rendu en ligne." },
];

export const organisation = [
  { title: "Accueil & relation client", text: "Premier interlocuteur, il reçoit vos demandes, organise les rendez-vous et vous oriente." },
  { title: "Pôle accompagnement administratif", text: "Constitution des dossiers, formalités, gestion documentaire et suivi des démarches." },
  { title: "Pôle développement des entreprises", text: "Création d'entreprise, dossiers de financement et coaching des dirigeants." },
  { title: "Réseau de professionnels habilités", text: "Avocats, notaires, commissaires de justice et experts partenaires, mobilisés pour les actes qui leur sont réservés." },
];

export const commitments = [
  { title: "Rigueur", text: "Une méthode éprouvée et des dossiers vérifiés à chaque étape." },
  { title: "Discrétion", text: "Vos informations sont traitées confidentiellement et conservées de manière sécurisée." },
  { title: "Transparence", text: "Un devis clair avant toute intervention, sans frais cachés." },
  { title: "Réactivité", text: "Un interlocuteur identifié et un suivi consultable en ligne." },
];

export const partnerProfessions = [
  "Avocats",
  "Notaires",
  "Commissaires de justice",
  "Experts-comptables",
  "Conseils en financement",
  "Traducteurs assermentés",
];

export const COMPLIANCE_TEXT =
  "JURIS-EXCELLENCE CONSEIL & ASSISTANCE n'est pas un cabinet d'avocats. Les consultations juridiques relevant d'une profession réglementée, la représentation et l'assistance en justice ainsi que les actes réservés sont réalisés par des professionnels habilités partenaires (avocats, notaires, commissaires de justice…), sous leur propre responsabilité et avec l'accord du client.";
