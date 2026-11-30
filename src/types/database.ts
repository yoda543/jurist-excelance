/**
 * Types de la base Supabase.
 *
 * Écrits à la main pour refléter supabase/migrations. Une fois le projet
 * Supabase lié, vous pouvez les régénérer automatiquement :
 *   npx supabase gen types typescript --project-id <id> > src/types/database.ts
 */

export type AppRole = "super_admin" | "admin" | "juriste" | "assistant" | "client";
export type ClientType = "particulier" | "entreprise";
export type ClientStatus = "actif" | "inactif" | "archive";
export type ProspectStatus = "nouveau" | "contacte" | "qualifie" | "converti" | "perdu";
export type CaseStatus = "ouvert" | "en_cours" | "en_attente" | "clos" | "archive";
export type CasePriority = "basse" | "normale" | "haute" | "urgente";
export type AppointmentMode = "presentiel" | "visioconference" | "telephone";
export type AppointmentStatus = "demande" | "confirme" | "annule" | "termine";
export type QuoteStatus = "brouillon" | "envoye" | "accepte" | "refuse" | "expire";
export type InvoiceStatus =
  | "brouillon"
  | "emise"
  | "partiellement_payee"
  | "payee"
  | "en_retard"
  | "annulee";
export type PaymentMethod = "especes" | "virement" | "cheque" | "mobile_money" | "carte";
export type PublicationStatus = "brouillon" | "publie" | "archive";
export type RequestType = "information" | "accompagnement" | "rendez_vous";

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
  is_active: boolean;
  created_at: Ts;
  updated_at: Ts;
}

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
  assigned_to: Uuid | null;
  created_by: Uuid | null;
  created_at: Ts;
  updated_at: Ts;
}

export type Prospect = {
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
  preferred_date: string | null;
  preferred_mode: AppointmentMode | null;
  status: ProspectStatus;
  assigned_to: Uuid | null;
  converted_client_id: Uuid | null;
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
  status: CaseStatus;
  priority: CasePriority;
  assigned_to: Uuid | null;
  opened_at: string;
  closed_at: string | null;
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

export type DocumentRow = {
  id: Uuid;
  client_id: Uuid;
  case_id: Uuid | null;
  name: string;
  storage_path: string;
  mime_type: string | null;
  size_bytes: number | null;
  visible_to_client: boolean;
  uploaded_by: Uuid | null;
  created_at: Ts;
}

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

export type Quote = FinancialDoc & {
  status: QuoteStatus;
  valid_until: string | null;
}

export type Invoice = FinancialDoc & {
  status: InvoiceStatus;
  quote_id: Uuid | null;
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
export type QuoteItem = LineItem & {
  quote_id: Uuid;
}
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
  recorded_by: Uuid | null;
  created_at: Ts;
}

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

export type AuditLog = {
  id: number;
  actor_id: Uuid | null;
  action: string;
  entity: string;
  entity_id: string | null;
  metadata: Json;
  created_at: Ts;
}

/** Colonnes générées ou fournies par défaut : optionnelles à l'insertion. */
type Generated = "id" | "created_at" | "updated_at";
type Insertable<R, Required extends keyof R> = Pick<R, Required> &
  Partial<Omit<R, Required | "amount">>;

type TableDef<R, Required extends keyof R> = {
  Row: R;
  Insert: Insertable<R, Required>;
  Update: Partial<Omit<R, Generated | "amount">>;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<Profile, "id" | "email">;
      employees: TableDef<Employee, "profile_id" | "job_title">;
      clients: TableDef<Client, never>;
      prospects: TableDef<Prospect, "full_name" | "email" | "message">;
      cases: TableDef<Case, "client_id" | "title">;
      case_updates: TableDef<CaseUpdate, "case_id" | "content">;
      documents: TableDef<DocumentRow, "client_id" | "name" | "storage_path">;
      appointments: TableDef<Appointment, "client_id" | "subject" | "scheduled_at">;
      quotes: TableDef<Quote, "client_id">;
      quote_items: TableDef<QuoteItem, "quote_id" | "description">;
      invoices: TableDef<Invoice, "client_id">;
      invoice_items: TableDef<InvoiceItem, "invoice_id" | "description">;
      payments: TableDef<Payment, "invoice_id" | "amount" | "method">;
      partners: TableDef<Partner, "name">;
      articles: TableDef<Article, "title" | "slug">;
      testimonials: TableDef<Testimonial, "author_name" | "content">;
      notifications: TableDef<Notification, "user_id" | "title">;
      settings: TableDef<Setting, "key" | "value">;
      audit_logs: TableDef<AuditLog, "action" | "entity">;
    };
    Views: { [_ in never]: never };
    Functions: {
      current_app_role: { Args: Record<string, never>; Returns: AppRole | null };
      is_staff: { Args: Record<string, never>; Returns: boolean };
      is_admin: { Args: Record<string, never>; Returns: boolean };
      current_client_id: { Args: Record<string, never>; Returns: string | null };
    };
    Enums: {
      app_role: AppRole;
      client_type: ClientType;
      client_status: ClientStatus;
      prospect_status: ProspectStatus;
      case_status: CaseStatus;
      case_priority: CasePriority;
      appointment_mode: AppointmentMode;
      appointment_status: AppointmentStatus;
      quote_status: QuoteStatus;
      invoice_status: InvoiceStatus;
      payment_method: PaymentMethod;
      publication_status: PublicationStatus;
      request_type: RequestType;
    };
    CompositeTypes: { [_ in never]: never };
  };
}
