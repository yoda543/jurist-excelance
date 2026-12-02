/**
 * Types de la base Supabase.
 *
 * Écrits à la main pour refléter supabase/migrations. Une fois le projet
 * Supabase lié, vous pouvez les régénérer automatiquement :
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type AppRole = "super_admin" | "admin" | "juriste" | "assistant" | "comptable" | "client";
export type UserStatus = "actif" | "suspendu" | "desactive";
export type ClientType = "particulier" | "entreprise";
export type ClientStatus = "actif" | "inactif" | "archive";
export type LeadStatus = "nouveau" | "contacte" | "qualifie" | "converti" | "perdu";
export type CaseStatus = "ouvert" | "en_cours" | "en_attente" | "clos" | "archive";
export type CasePriority = "basse" | "normale" | "haute" | "urgente";
export type AppointmentMode = "presentiel" | "visioconference" | "telephone";
export type AppointmentStatus = "demande" | "confirme" | "annule" | "termine";
export type QuotationStatus = "brouillon" | "envoye" | "accepte" | "refuse" | "expire";
export type InvoiceStatus =
  | "brouillon"
  | "emise"
  | "partiellement_payee"
  | "payee"
  | "en_retard"
  | "annulee";
export type PaymentMethod = "especes" | "virement" | "cheque" | "mobile_money" | "carte";
export type PublicationStatus = "brouillon" | "publie" | "archive";
export type RequestType = "information" | "devis" | "accompagnement" | "rendez_vous";
export type DocumentType = "piece_identite" | "contrat" | "courrier" | "acte" | "justificatif" | "formulaire" | "rapport" | "facture" | "autre";
export type DocumentConfidentiality = "client" | "equipe" | "restreint";
export type CaseMemberRole = "collaborateur" | "assistant" | "observateur";
export type TaskStatus = "a_faire" | "en_cours" | "terminee" | "annulee";
export type PaymentStatus = "valide" | "annule";
export type ExpenseCategory = "loyer" | "salaires" | "fournitures" | "deplacements" | "frais_administratifs" | "honoraires_partenaires" | "telecommunications" | "informatique" | "communication" | "autre";
export type ExpenseStatus = "en_attente" | "approuvee" | "payee" | "rejetee";
export type ServiceType = "assistance-administrative" | "mise-en-relation" | "dossiers-pret-bancaire" | "coaching-developpement" | "solutions-informatiques-digitales" | "ressources-humaines" | "abonnement-mensuel" | "prestation-a-la-carte" | "creation-entreprise" | "gestion-documentaire" | "dossiers-financement" | "negociation-reglement-amiable" | "suivi-administratif" | "autre";

type Ts = string;
type Uuid = string;
type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Profile = {
  id: Uuid;
  role: AppRole;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  avatar_path: string | null;
  status: UserStatus;
  /** Colonne dérivée (status = 'actif'), en lecture seule */
  is_active: boolean;
  created_at: Ts;
  updated_at: Ts;
};

export type Employee = {
  id: Uuid;
  profile_id: Uuid;
  job_title: string;
  department: string | null;
  hire_date: string | null;
  is_active: boolean;
  created_at: Ts;
  updated_at: Ts;
}

export type Client = {
  id: Uuid;
  profile_id: Uuid | null;
  type: ClientType;
  status: ClientStatus;
  first_name: string | null;
  last_name: string | null;
  company_name: string | null;
  rccm: string | null;
  tax_id: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  secondary_phone: string | null;
  contact_person: string | null;
  contact_position: string | null;
  postal_box: string | null;
  district: string | null;
  assigned_to: Uuid | null;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

export type Lead = {
  id: Uuid;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  client_type: ClientType;
  service_interest: string | null;
  message: string;
  source: string;
  request_type: RequestType;
  entity: "juris_excellence" | "big_iti";
  service_category: string | null;
  big_iti_subcategory: string | null;
  /** Client connecté à l'origine de la demande (espace client) */
  client_id: Uuid | null;
  preferred_date: string | null;
  preferred_mode: AppointmentMode | null;
  status: LeadStatus;
  assigned_to: Uuid | null;
  converted_client_id: Uuid | null;
  converted_at: Ts | null;
  notes: string | null;
  consent_at: Ts;
  created_at: Ts;
  updated_at: Ts;
}

export type Case = {
  id: Uuid;
  reference: string;
  client_id: Uuid;
  title: string;
  description: string | null;
  category: string | null;
  service_type: ServiceType;
  status: CaseStatus;
  priority: CasePriority;
  /** Responsable du dossier */
  assigned_to: Uuid | null;
  opened_at: string;
  due_date: string | null;
  closed_at: string | null;
  /** Observations internes — jamais exposées au client */
  observations: string | null;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

export type CaseUpdate = {
  id: Uuid;
  case_id: Uuid;
  author_id: Uuid | null;
  content: string;
  visible_to_client: boolean;
  created_at: Ts;
}

export type CaseDocument = {
  id: Uuid;
  client_id: Uuid;
  case_id: Uuid;
  name: string;
  description: string | null;
  document_type: DocumentType;
  confidentiality: DocumentConfidentiality;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  /** Auteur du dépôt */
  uploaded_by: Uuid | null;
  created_at: Ts;
};

export type CaseMember = {
  case_id: Uuid;
  profile_id: Uuid;
  member_role: CaseMemberRole;
  added_by: Uuid | null;
  created_at: Ts;
};

export type CaseTask = {
  id: Uuid;
  case_id: Uuid;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: CasePriority;
  assigned_to: Uuid | null;
  due_date: string | null;
  completed_at: Ts | null;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
};

export type Appointment = {
  id: Uuid;
  client_id: Uuid;
  case_id: Uuid | null;
  staff_id: Uuid | null;
  subject: string;
  notes: string | null;
  mode: AppointmentMode;
  status: AppointmentStatus;
  scheduled_at: Ts;
  duration_minutes: number;
  requested_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

type FinancialDoc = {
  id: Uuid;
  number: string;
  client_id: Uuid;
  case_id: Uuid | null;
  issue_date: string;
  currency: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  notes: string | null;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

export type Quotation = FinancialDoc & {
  status: QuotationStatus;
  valid_until: string | null;
}

export type Invoice = FinancialDoc & {
  status: InvoiceStatus;
  quotation_id: Uuid | null;
  due_date: string | null;
  amount_paid: number;
}

export type LineItem = {
  id: Uuid;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  position: number;
}
export type QuotationItem = LineItem & {
  quotation_id: Uuid;
};
export type InvoiceItem = LineItem & {
  invoice_id: Uuid;
}

export type Payment = {
  id: Uuid;
  invoice_id: Uuid;
  amount: number;
  method: PaymentMethod;
  reference: string | null;
  paid_at: string;
  notes: string | null;
  status: PaymentStatus;
  cancelled_at: Ts | null;
  cancel_reason: string | null;
  recorded_by: Uuid | null;
  created_at: Ts;
}

export type Expense = {
  id: Uuid;
  number: string;
  category: ExpenseCategory;
  description: string;
  supplier: string | null;
  amount: number;
  currency: string;
  expense_date: string;
  status: ExpenseStatus;
  payment_method: PaymentMethod | null;
  paid_at: string | null;
  case_id: Uuid | null;
  is_rebillable: boolean;
  receipt_path: string | null;
  recorded_by: Uuid | null;
  approved_by: Uuid | null;
  notes: string | null;
  created_at: Ts;
  updated_at: Ts;
};

/** Vue : dossiers du client connecté, sans données internes */
export type ClientCase = Pick<Case, "id" | "reference" | "title" | "description" | "service_type" | "status" | "priority" | "opened_at" | "due_date" | "closed_at" | "updated_at">;

/** Journal des attributions de dossiers et de tâches (lecture seule, écrit par trigger) */
export type AssignmentHistory = {
  id: number;
  entity: "dossier" | "tache";
  entity_id: Uuid;
  case_id: Uuid | null;
  from_user: Uuid | null;
  to_user: Uuid | null;
  changed_by: Uuid | null;
  created_at: Ts;
};

/** Vue : charge de travail par employé (direction et comptabilité uniquement) */
export type StaffWorkload = {
  profile_id: Uuid;
  first_name: string;
  last_name: string;
  email: string;
  role: AppRole;
  job_title: string | null;
  department: string | null;
  open_cases: number;
  late_cases: number;
  open_tasks: number;
  late_tasks: number;
  done_tasks: number;
};

/** Vue : demandes envoyées par le client connecté (sans données internes) */
export type ClientRequest = Pick<Lead, "id" | "request_type" | "entity" | "service_category" | "big_iti_subcategory" | "service_interest" | "message" | "preferred_date" | "preferred_mode" | "status" | "created_at">;

/** Vue : historique des opérations financières (encaissements positifs, dépenses négatives) */
export type FinanceOperation = {
  id: Uuid;
  operation: "encaissement" | "depense";
  operation_date: string;
  amount: number;
  method: string | null;
  reference: string;
  client_id: Uuid | null;
  case_id: Uuid | null;
  status: string;
  created_at: Ts;
};

export type Partner = {
  id: Uuid;
  name: string;
  category: string | null;
  description: string | null;
  website_url: string | null;
  logo_path: string | null;
  is_published: boolean;
  sort_order: number;
  created_at: Ts;
  updated_at: Ts;
}

export type Article = {
  id: Uuid;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_path: string | null;
  status: PublicationStatus;
  published_at: Ts | null;
  author_id: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

export type Testimonial = {
  id: Uuid;
  author_name: string;
  author_title: string | null;
  client_id: Uuid | null;
  content: string;
  consent_obtained_at: Ts | null;
  is_published: boolean;
  sort_order: number;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
};

export type Notification = {
  id: Uuid;
  user_id: Uuid;
  title: string;
  body: string | null;
  link: string | null;
  read_at: Ts | null;
  created_at: Ts;
}

export type Setting = {
  key: string;
  value: Json;
  updated_by: Uuid | null;
  updated_at: Ts;
}

export type ActivityLog = {
  id: number;
  actor_id: Uuid | null;
  action: string;
  entity: string;
  entity_id: string | null;
  client_id: Uuid | null;
  case_id: Uuid | null;
  metadata: Json;
  created_at: Ts;
}

/** Colonnes générées ou fournies par défaut : optionnelles à l'insertion. */
type Generated = "id" | "created_at" | "updated_at";
type ReadOnlyCols = "amount" | "is_active";
type Insertable<R, Required extends keyof R> = Pick<R, Required> &
  Partial<Omit<R, Required | ReadOnlyCols>>;

type TableDef<R, Required extends keyof R> = {
  Row: R;
  Insert: Insertable<R, Required>;
  Update: Partial<Omit<R, Generated | ReadOnlyCols>>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<Profile, "id" | "email">;
      employees: TableDef<Employee, "profile_id" | "job_title">;
      clients: TableDef<Client, never>;
      leads: TableDef<Lead, "full_name" | "email" | "message">;
      cases: TableDef<Case, "client_id" | "title">;
      case_members: TableDef<CaseMember, "case_id" | "profile_id">;
      case_updates: TableDef<CaseUpdate, "case_id" | "content">;
      case_tasks: TableDef<CaseTask, "case_id" | "title">;
      case_documents: TableDef<CaseDocument, "case_id" | "client_id" | "name" | "storage_path">;
      appointments: TableDef<Appointment, "client_id" | "subject" | "scheduled_at">;
      quotations: TableDef<Quotation, "client_id">;
      quotation_items: TableDef<QuotationItem, "quotation_id" | "description">;
      invoices: TableDef<Invoice, "client_id">;
      invoice_items: TableDef<InvoiceItem, "invoice_id" | "description">;
      payments: TableDef<Payment, "invoice_id" | "amount" | "method">;
      expenses: TableDef<Expense, "category" | "description" | "amount">;
      partners: TableDef<Partner, "name">;
      articles: TableDef<Article, "title" | "slug">;
      testimonials: TableDef<Testimonial, "author_name" | "content">;
      notifications: TableDef<Notification, "user_id" | "title">;
      settings: TableDef<Setting, "key" | "value">;
      activity_logs: TableDef<ActivityLog, "action" | "entity">;
    };
    Views: {
      client_cases: { Row: ClientCase; Relationships: [] };
      finance_operations: { Row: FinanceOperation; Relationships: [] };
      client_requests: { Row: ClientRequest; Relationships: [] };
      staff_workload: { Row: StaffWorkload; Relationships: [] };
      assignment_history: { Row: AssignmentHistory; Relationships: [] };
    };
    Functions: {
      current_app_role: { Args: Record<string, never>; Returns: AppRole | null };
      is_staff: { Args: Record<string, never>; Returns: boolean };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      current_client_id: { Args: Record<string, never>; Returns: string | null };
      is_finance: { Args: Record<string, never>; Returns: boolean };
      is_reception: { Args: Record<string, never>; Returns: boolean };
      is_case_team: { Args: { p_case: string }; Returns: boolean };
      is_case_manager: { Args: { p_case: string }; Returns: boolean };
      can_access_client: { Args: { p_client: string }; Returns: boolean };
      respond_to_quotation: { Args: { p_quotation: string; p_accept: boolean }; Returns: QuotationStatus };
      promote_to_staff: { Args: { p_email: string; p_role: AppRole; p_job_title: string; p_department?: string | null }; Returns: string };
      cancel_my_appointment: { Args: { p_appointment: string; p_reason?: string | null }; Returns: undefined };
    };
    Enums: {
      app_role: AppRole;
      client_type: ClientType;
      client_status: ClientStatus;
      user_status: UserStatus;
      lead_status: LeadStatus;
      case_status: CaseStatus;
      case_priority: CasePriority;
      appointment_mode: AppointmentMode;
      appointment_status: AppointmentStatus;
      quotation_status: QuotationStatus;
      document_type: DocumentType;
      document_confidentiality: DocumentConfidentiality;
      case_member_role: CaseMemberRole;
      task_status: TaskStatus;
      payment_status: PaymentStatus;
      expense_category: ExpenseCategory;
      expense_status: ExpenseStatus;
      invoice_status: InvoiceStatus;
      payment_method: PaymentMethod;
      publication_status: PublicationStatus;
      request_type: RequestType;
    };
    CompositeTypes: { [_ in never]: never };
  };
}
