import type { BadgeTone } from "@/components/ui/badge";

type LabelMap = Record<string, { label: string; tone: BadgeTone }>;

export const CASE_STATUS: LabelMap = {
  ouvert: { label: "Ouvert", tone: "info" },
  en_cours: { label: "En cours", tone: "gold" },
  en_attente: { label: "En attente", tone: "warning" },
  clos: { label: "Clos", tone: "success" },
  archive: { label: "Archivé", tone: "neutral" },
};

export const CASE_PRIORITY: LabelMap = {
  basse: { label: "Basse", tone: "neutral" },
  normale: { label: "Normale", tone: "info" },
  haute: { label: "Haute", tone: "warning" },
  urgente: { label: "Urgente", tone: "danger" },
};

export const PROSPECT_STATUS: LabelMap = {
  nouveau: { label: "Nouveau", tone: "gold" },
  contacte: { label: "Contacté", tone: "info" },
  qualifie: { label: "Qualifié", tone: "navy" },
  converti: { label: "Converti", tone: "success" },
  perdu: { label: "Perdu", tone: "neutral" },
};

export const CLIENT_STATUS: LabelMap = {
  actif: { label: "Actif", tone: "success" },
  inactif: { label: "Inactif", tone: "warning" },
  archive: { label: "Archivé", tone: "neutral" },
};

export const APPOINTMENT_STATUS: LabelMap = {
  demande: { label: "Demandé", tone: "gold" },
  confirme: { label: "Confirmé", tone: "success" },
  annule: { label: "Annulé", tone: "danger" },
  termine: { label: "Terminé", tone: "neutral" },
};

export const APPOINTMENT_MODE: Record<string, string> = {
  presentiel: "À nos bureaux",
  visioconference: "Visioconférence",
  telephone: "Téléphone",
};

export const QUOTATION_STATUS: LabelMap = {
  brouillon: { label: "Brouillon", tone: "neutral" },
  envoye: { label: "Envoyé", tone: "info" },
  accepte: { label: "Accepté", tone: "success" },
  refuse: { label: "Refusé", tone: "danger" },
  expire: { label: "Expiré", tone: "warning" },
};

export const INVOICE_STATUS: LabelMap = {
  brouillon: { label: "Brouillon", tone: "neutral" },
  emise: { label: "Émise", tone: "info" },
  partiellement_payee: { label: "Partiellement payée", tone: "gold" },
  payee: { label: "Payée", tone: "success" },
  en_retard: { label: "En retard", tone: "danger" },
  annulee: { label: "Annulée", tone: "neutral" },
};

export const PAYMENT_METHOD: Record<string, string> = {
  especes: "Espèces",
  virement: "Virement",
  cheque: "Chèque",
  mobile_money: "Mobile Money",
  carte: "Carte bancaire",
};

export const CLIENT_TYPE: Record<string, string> = {
  particulier: "Particulier",
  entreprise: "Entreprise",
};

export const USER_STATUS: LabelMap = {
  actif: { label: "Actif", tone: "success" },
  suspendu: { label: "Suspendu", tone: "warning" },
  desactive: { label: "Désactivé", tone: "danger" },
};

export const SERVICE_TYPE: Record<string, string> = {
  "assistance-administrative": "Assistance administrative",
  "mise-en-relation": "Mise en relation professionnelle",
  "dossiers-pret-bancaire": "Dossier de prêt bancaire",
  "coaching-developpement": "Coaching d'entreprise",
  "solutions-informatiques-digitales": "Solutions digitales (BIG ITI)",
  "ressources-humaines": "Ressources humaines",
  "abonnement-mensuel": "Abonnement mensuel",
  "prestation-a-la-carte": "Prestation à la carte",
  // anciennes valeurs (dossiers existants)
  "creation-entreprise": "Création d'entreprise",
  "gestion-documentaire": "Gestion documentaire",
  "dossiers-financement": "Dossiers de financement",
  "negociation-reglement-amiable": "Négociation & amiable",
  "suivi-administratif": "Suivi administratif",
  autre: "Autre",
};

export const DOCUMENT_TYPE: Record<string, string> = {
  piece_identite: "Pièce d'identité",
  contrat: "Contrat",
  courrier: "Courrier",
  acte: "Acte",
  justificatif: "Justificatif",
  formulaire: "Formulaire",
  rapport: "Rapport",
  facture: "Facture",
  autre: "Autre",
};

export const DOCUMENT_CONFIDENTIALITY: LabelMap = {
  client: { label: "Partagé avec le client", tone: "info" },
  equipe: { label: "Équipe du dossier", tone: "neutral" },
  restreint: { label: "Restreint", tone: "danger" },
};

export const TASK_STATUS: LabelMap = {
  a_faire: { label: "À faire", tone: "neutral" },
  en_cours: { label: "En cours", tone: "gold" },
  terminee: { label: "Terminée", tone: "success" },
  annulee: { label: "Annulée", tone: "danger" },
};

export const EXPENSE_STATUS: LabelMap = {
  en_attente: { label: "En attente", tone: "warning" },
  approuvee: { label: "Approuvée", tone: "info" },
  payee: { label: "Payée", tone: "success" },
  rejetee: { label: "Rejetée", tone: "danger" },
};

export const EXPENSE_CATEGORY: Record<string, string> = {
  loyer: "Loyer",
  salaires: "Salaires",
  fournitures: "Fournitures",
  deplacements: "Déplacements",
  frais_administratifs: "Frais administratifs",
  honoraires_partenaires: "Honoraires partenaires",
  telecommunications: "Télécommunications",
  informatique: "Informatique",
  communication: "Communication",
  autre: "Autre",
};

export const REQUEST_STATUS: LabelMap = {
  nouveau: { label: "Reçue", tone: "gold" },
  contacte: { label: "En cours de traitement", tone: "info" },
  qualifie: { label: "En cours de traitement", tone: "info" },
  converti: { label: "Prise en charge", tone: "success" },
  perdu: { label: "Clôturée", tone: "neutral" },
};

export const ENTITY: Record<string, string> = {
  juris_excellence: "JURIS-EXCELLENCE",
  big_iti: "BIG ITI",
};

export const REQUEST_TYPE: Record<string, string> = {
  information: "Information",
  devis: "Devis",
  accompagnement: "Accompagnement",
  rendez_vous: "Rendez-vous",
};
