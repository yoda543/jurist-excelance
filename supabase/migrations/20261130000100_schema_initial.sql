-- =============================================================================
-- JURIS-EXCELLENCE CONSEIL & ASSISTANCE — Schéma initial
-- Migration 001 : types, tables, index, triggers techniques
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- Types énumérés
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('super_admin', 'admin', 'juriste', 'assistant', 'client');
create type public.client_type as enum ('particulier', 'entreprise');
create type public.client_status as enum ('actif', 'inactif', 'archive');
create type public.prospect_status as enum ('nouveau', 'contacte', 'qualifie', 'converti', 'perdu');
create type public.case_status as enum ('ouvert', 'en_cours', 'en_attente', 'clos', 'archive');
create type public.case_priority as enum ('basse', 'normale', 'haute', 'urgente');
create type public.appointment_mode as enum ('presentiel', 'visioconference', 'telephone');
create type public.appointment_status as enum ('demande', 'confirme', 'annule', 'termine');
create type public.quote_status as enum ('brouillon', 'envoye', 'accepte', 'refuse', 'expire');
create type public.invoice_status as enum ('brouillon', 'emise', 'partiellement_payee', 'payee', 'en_retard', 'annulee');
create type public.payment_method as enum ('especes', 'virement', 'cheque', 'mobile_money', 'carte');
create type public.publication_status as enum ('brouillon', 'publie', 'archive');

-- -----------------------------------------------------------------------------
-- Trigger générique updated_at
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Profils (1-1 avec auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role public.app_role not null default 'client',
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  phone text,
  avatar_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Employés (informations RH des comptes internes)
-- -----------------------------------------------------------------------------
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles (id) on delete cascade,
  job_title text not null,
  department text,
  hire_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger employees_updated_at before update on public.employees
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Clients (avec ou sans compte en ligne)
-- -----------------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid unique references public.profiles (id) on delete set null,
  type public.client_type not null default 'particulier',
  status public.client_status not null default 'actif',
  first_name text,
  last_name text,
  company_name text,
  rccm text,                -- Registre du Commerce et du Crédit Mobilier
  tax_id text,              -- Compte contribuable (NCC)
  email text,
  phone text,
  address text,
  city text default 'Abidjan',
  country text default 'Côte d''Ivoire',
  assigned_to uuid references public.profiles (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clients_identity_chk check (
    (type = 'entreprise' and coalesce(company_name, '') <> '')
    or (type = 'particulier' and coalesce(last_name, '') <> '')
  )
);
create index clients_assigned_idx on public.clients (assigned_to);
create index clients_status_idx on public.clients (status);
create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Prospects (demandes entrantes du site public)
-- -----------------------------------------------------------------------------
create table public.prospects (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 254),
  phone text check (char_length(phone) <= 30),
  company_name text check (char_length(company_name) <= 160),
  client_type public.client_type not null default 'particulier',
  service_interest text check (char_length(service_interest) <= 120),
  message text not null check (char_length(message) between 10 and 5000),
  source text not null default 'site_contact',
  status public.prospect_status not null default 'nouveau',
  assigned_to uuid references public.profiles (id) on delete set null,
  converted_client_id uuid references public.clients (id) on delete set null,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index prospects_status_idx on public.prospects (status, created_at desc);
create trigger prospects_updated_at before update on public.prospects
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Dossiers
-- -----------------------------------------------------------------------------
create sequence public.case_reference_seq;

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  title text not null check (char_length(title) between 3 and 200),
  description text,
  category text,
  status public.case_status not null default 'ouvert',
  priority public.case_priority not null default 'normale',
  assigned_to uuid references public.profiles (id) on delete set null,
  opened_at date not null default current_date,
  closed_at date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cases_client_idx on public.cases (client_id);
create index cases_status_idx on public.cases (status);
create index cases_assigned_idx on public.cases (assigned_to);
create trigger cases_updated_at before update on public.cases
  for each row execute function public.set_updated_at();

create or replace function public.set_case_reference()
returns trigger
language plpgsql
as $$
begin
  if new.reference is null or new.reference = '' then
    new.reference := 'JE-' || to_char(now(), 'YYYY') || '-'
      || lpad(nextval('public.case_reference_seq')::text, 5, '0');
  end if;
  return new;
end;
$$;
create trigger cases_reference before insert on public.cases
  for each row execute function public.set_case_reference();

-- Suivi chronologique d'un dossier (notes internes ou visibles par le client)
create table public.case_updates (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  content text not null check (char_length(content) between 1 and 10000),
  visible_to_client boolean not null default false,
  created_at timestamptz not null default now()
);
create index case_updates_case_idx on public.case_updates (case_id, created_at desc);

-- -----------------------------------------------------------------------------
-- Documents (fichiers stockés dans le bucket privé "documents")
-- -----------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  case_id uuid references public.cases (id) on delete set null,
  name text not null check (char_length(name) between 1 and 255),
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint check (size_bytes >= 0),
  visible_to_client boolean not null default true,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index documents_client_idx on public.documents (client_id, created_at desc);
create index documents_case_idx on public.documents (case_id);

-- -----------------------------------------------------------------------------
-- Rendez-vous
-- -----------------------------------------------------------------------------
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  case_id uuid references public.cases (id) on delete set null,
  staff_id uuid references public.profiles (id) on delete set null,
  subject text not null check (char_length(subject) between 3 and 200),
  notes text,
  mode public.appointment_mode not null default 'presentiel',
  status public.appointment_status not null default 'demande',
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60 check (duration_minutes between 15 and 480),
  requested_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index appointments_client_idx on public.appointments (client_id, scheduled_at);
create index appointments_staff_idx on public.appointments (staff_id, scheduled_at);
create trigger appointments_updated_at before update on public.appointments
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Devis, factures, paiements (montants en FCFA — XOF)
-- -----------------------------------------------------------------------------
create sequence public.quote_number_seq;
create sequence public.invoice_number_seq;

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  case_id uuid references public.cases (id) on delete set null,
  status public.quote_status not null default 'brouillon',
  issue_date date not null default current_date,
  valid_until date,
  currency char(3) not null default 'XOF',
  subtotal numeric(14, 2) not null default 0 check (subtotal >= 0),
  tax_rate numeric(5, 2) not null default 18 check (tax_rate between 0 and 100),
  tax_amount numeric(14, 2) not null default 0 check (tax_amount >= 0),
  total numeric(14, 2) not null default 0 check (total >= 0),
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index quotes_client_idx on public.quotes (client_id);
create trigger quotes_updated_at before update on public.quotes
  for each row execute function public.set_updated_at();

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  description text not null,
  quantity numeric(10, 2) not null default 1 check (quantity > 0),
  unit_price numeric(14, 2) not null default 0 check (unit_price >= 0),
  amount numeric(14, 2) generated always as (round(quantity * unit_price, 2)) stored,
  position integer not null default 0
);
create index quote_items_quote_idx on public.quote_items (quote_id, position);

create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  client_id uuid not null references public.clients (id) on delete restrict,
  quote_id uuid references public.quotes (id) on delete set null,
  case_id uuid references public.cases (id) on delete set null,
  status public.invoice_status not null default 'brouillon',
  issue_date date not null default current_date,
  due_date date,
  currency char(3) not null default 'XOF',
  subtotal numeric(14, 2) not null default 0 check (subtotal >= 0),
  tax_rate numeric(5, 2) not null default 18 check (tax_rate between 0 and 100),
  tax_amount numeric(14, 2) not null default 0 check (tax_amount >= 0),
  total numeric(14, 2) not null default 0 check (total >= 0),
  amount_paid numeric(14, 2) not null default 0 check (amount_paid >= 0),
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index invoices_client_idx on public.invoices (client_id);
create index invoices_status_idx on public.invoices (status);
create trigger invoices_updated_at before update on public.invoices
  for each row execute function public.set_updated_at();

create table public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete cascade,
  description text not null,
  quantity numeric(10, 2) not null default 1 check (quantity > 0),
  unit_price numeric(14, 2) not null default 0 check (unit_price >= 0),
  amount numeric(14, 2) generated always as (round(quantity * unit_price, 2)) stored,
  position integer not null default 0
);
create index invoice_items_invoice_idx on public.invoice_items (invoice_id, position);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices (id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0),
  method public.payment_method not null,
  reference text,
  paid_at date not null default current_date,
  notes text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index payments_invoice_idx on public.payments (invoice_id);

create or replace function public.set_document_numbers()
returns trigger
language plpgsql
as $$
begin
  if new.number is null or new.number = '' then
    if tg_table_name = 'quotes' then
      new.number := 'DEV-' || to_char(now(), 'YYYY') || '-'
        || lpad(nextval('public.quote_number_seq')::text, 5, '0');
    else
      new.number := 'FAC-' || to_char(now(), 'YYYY') || '-'
        || lpad(nextval('public.invoice_number_seq')::text, 5, '0');
    end if;
  end if;
  return new;
end;
$$;
create trigger quotes_number before insert on public.quotes
  for each row execute function public.set_document_numbers();
create trigger invoices_number before insert on public.invoices
  for each row execute function public.set_document_numbers();

-- Recalcul du montant payé et du statut de la facture après chaque paiement
create or replace function public.refresh_invoice_payment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_invoice_id uuid := coalesce(new.invoice_id, old.invoice_id);
  v_paid numeric(14, 2);
  v_total numeric(14, 2);
  v_status public.invoice_status;
begin
  select coalesce(sum(amount), 0) into v_paid
    from public.payments where invoice_id = v_invoice_id;
  select total, status into v_total, v_status
    from public.invoices where id = v_invoice_id;

  if v_status not in ('brouillon', 'annulee') then
    v_status := case
      when v_paid >= v_total and v_total > 0 then 'payee'::public.invoice_status
      when v_paid > 0 then 'partiellement_payee'::public.invoice_status
      when v_status in ('payee', 'partiellement_payee') then 'emise'::public.invoice_status
      else v_status
    end;
  end if;

  update public.invoices
     set amount_paid = v_paid, status = v_status
   where id = v_invoice_id;
  return null;
end;
$$;
create trigger payments_refresh_invoice
  after insert or update or delete on public.payments
  for each row execute function public.refresh_invoice_payment_status();

-- -----------------------------------------------------------------------------
-- Partenaires & actualités (contenus publics gérés depuis l'administration)
-- -----------------------------------------------------------------------------
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text,
  description text,
  website_url text,
  logo_path text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger partners_updated_at before update on public.partners
  for each row execute function public.set_updated_at();

create table public.articles (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  excerpt text,
  content text not null default '',
  cover_path text,
  status public.publication_status not null default 'brouillon',
  published_at timestamptz,
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index articles_published_idx on public.articles (status, published_at desc);
create trigger articles_updated_at before update on public.articles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Notifications in-app
-- -----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, read_at, created_at desc);

-- -----------------------------------------------------------------------------
-- Paramètres de l'entreprise (clé / valeur)
-- -----------------------------------------------------------------------------
create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles (id) on delete set null,
  updated_at timestamptz not null default now()
);
create trigger settings_updated_at before update on public.settings
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Journal d'audit
-- -----------------------------------------------------------------------------
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_entity_idx on public.audit_logs (entity, entity_id);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
