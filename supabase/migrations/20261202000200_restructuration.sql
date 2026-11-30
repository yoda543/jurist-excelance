-- =============================================================================
-- Migration 006 : restructuration de la base
--   - renommages : prospects→leads, documents→case_documents,
--                  quotes→quotations, quote_items→quotation_items,
--                  audit_logs→activity_logs
--   - statut des utilisateurs, champs des dossiers, confidentialité des documents
--   - nouvelles tables : case_members, case_tasks, expenses
--   - calcul automatique des montants, contrôle des paiements, numérotation
-- Les politiques RLS sont entièrement reconstruites dans la migration 007.
-- =============================================================================

-- 0. Suppression préalable des politiques (certaines dépendent de colonnes modifiées)
do $$
declare r record;
begin
  for r in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on %I.%I', r.policyname, r.schemaname, r.tablename);
  end loop;
  for r in select policyname from pg_policies
            where schemaname = 'storage' and tablename = 'objects'
              and (policyname like 'documents:%' or policyname like 'public-assets:%') loop
    execute format('drop policy %I on storage.objects', r.policyname);
  end loop;
end $$;

-- =============================================================================
-- 1. Nouveaux types
-- =============================================================================
create type public.user_status as enum ('actif', 'suspendu', 'desactive');
create type public.document_type as enum (
  'piece_identite', 'contrat', 'courrier', 'acte', 'justificatif', 'formulaire',
  'rapport', 'facture', 'autre'
);
-- client   : visible par le client et l'équipe du dossier
-- equipe   : équipe du dossier uniquement
-- restreint: responsable du dossier, auteur du document et administrateurs
create type public.document_confidentiality as enum ('client', 'equipe', 'restreint');
create type public.case_member_role as enum ('collaborateur', 'assistant', 'observateur');
create type public.task_status as enum ('a_faire', 'en_cours', 'terminee', 'annulee');
create type public.payment_status as enum ('valide', 'annule');
create type public.expense_category as enum (
  'loyer', 'salaires', 'fournitures', 'deplacements', 'frais_administratifs',
  'honoraires_partenaires', 'telecommunications', 'informatique', 'communication', 'autre'
);
create type public.expense_status as enum ('en_attente', 'approuvee', 'payee', 'rejetee');

alter type public.prospect_status rename to lead_status;
alter type public.quote_status rename to quotation_status;

-- =============================================================================
-- 2. Profils : statut du compte
-- =============================================================================
alter table public.profiles add column status public.user_status not null default 'actif';
update public.profiles set status = case when is_active then 'actif' else 'desactive' end::public.user_status;
alter table public.profiles drop column is_active;
-- Colonne dérivée conservée pour la compatibilité applicative
alter table public.profiles add column is_active boolean generated always as (status = 'actif') stored;
alter table public.profiles
  add constraint profiles_email_chk check (email = '' or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add constraint profiles_phone_chk check (phone is null or phone ~ '^[+0-9 ().-]{6,30}$'),
  add constraint profiles_names_len_chk check (char_length(first_name) <= 80 and char_length(last_name) <= 80);
create index profiles_status_idx on public.profiles (status);
create index profiles_email_idx on public.profiles (lower(email));
create index profiles_name_idx on public.profiles (lower(last_name), lower(first_name));

-- =============================================================================
-- 3. Clients : contraintes et index de recherche
-- =============================================================================
alter table public.clients
  add column secondary_phone text,
  add column contact_person text,          -- interlocuteur pour une entreprise
  add column contact_position text,
  add column postal_box text,              -- boîte postale
  add column district text,                -- commune (Cocody, Plateau…)
  add constraint clients_email_chk check (email is null or email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  add constraint clients_phone_chk check (phone is null or phone ~ '^[+0-9 ().-]{6,30}$'),
  add constraint clients_phone2_chk check (secondary_phone is null or secondary_phone ~ '^[+0-9 ().-]{6,30}$');
create index clients_type_idx on public.clients (type);
create index clients_email_idx on public.clients (lower(email));
create index clients_phone_idx on public.clients (phone);
create index clients_name_idx on public.clients (lower(last_name), lower(first_name));
create index clients_company_idx on public.clients (lower(company_name));

-- =============================================================================
-- 4. Prospects → leads
-- =============================================================================
alter table public.prospects rename to leads;
alter table public.leads rename constraint prospects_pkey to leads_pkey;
alter index public.prospects_status_idx rename to leads_status_idx;
alter trigger prospects_updated_at on public.leads rename to leads_updated_at;
alter trigger prospects_notify on public.leads rename to leads_notify;
alter function public.on_prospect_created() rename to on_lead_created;
alter table public.leads
  add column notes text check (char_length(notes) <= 5000),
  add column converted_at timestamptz,
  add constraint leads_email_chk check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');
create index leads_assigned_idx on public.leads (assigned_to);
create index leads_email_idx on public.leads (lower(email));

-- =============================================================================
-- 5. Dossiers : type de prestation, échéance, observations, équipe
-- =============================================================================
alter table public.cases
  add column service_type text not null default 'autre' check (service_type in (
    'assistance-administrative', 'creation-entreprise', 'gestion-documentaire',
    'dossiers-financement', 'coaching-developpement', 'negociation-reglement-amiable',
    'mise-en-relation', 'suivi-administratif', 'autre')),
  add column due_date date,
  add column observations text check (char_length(observations) <= 10000),
  add constraint cases_due_date_chk check (due_date is null or due_date >= opened_at),
  add constraint cases_closed_chk check (closed_at is null or closed_at >= opened_at);
comment on column public.cases.assigned_to is 'Responsable du dossier';
comment on column public.cases.observations is 'Observations internes — jamais exposées au client';
create index cases_service_idx on public.cases (service_type);
create index cases_due_idx on public.cases (due_date) where status not in ('clos', 'archive');
create index cases_title_idx on public.cases (lower(title));

-- Date de clôture automatique
create or replace function public.set_case_closed_at()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('clos', 'archive') and new.closed_at is null then
    new.closed_at := current_date;
  elsif new.status not in ('clos', 'archive') then
    new.closed_at := null;
  end if;
  return new;
end;
$$;
create trigger cases_closed_at before insert or update of status on public.cases
  for each row execute function public.set_case_closed_at();

-- Équipe d'un dossier : seuls ses membres (et le responsable) y ont accès
create table public.case_members (
  case_id uuid not null references public.cases (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  member_role public.case_member_role not null default 'collaborateur',
  added_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (case_id, profile_id)
);
create index case_members_profile_idx on public.case_members (profile_id);

-- Seuls des membres de l'équipe interne (hors comptable) peuvent être ajoutés
create or replace function public.check_case_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.profiles p where p.id = new.profile_id
                  and p.role in ('super_admin', 'admin', 'juriste', 'assistant')) then
    raise exception 'Seul un membre de l''équipe peut être affecté à un dossier' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger case_members_check before insert or update on public.case_members
  for each row execute function public.check_case_member();

-- =============================================================================
-- 6. Tâches des dossiers
-- =============================================================================
create table public.case_tasks (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 200),
  description text check (char_length(description) <= 5000),
  status public.task_status not null default 'a_faire',
  priority public.case_priority not null default 'normale',
  assigned_to uuid references public.profiles (id) on delete set null,
  due_date date,
  completed_at timestamptz,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index case_tasks_case_idx on public.case_tasks (case_id, status);
create index case_tasks_assignee_idx on public.case_tasks (assigned_to, status, due_date);
create trigger case_tasks_updated_at before update on public.case_tasks
  for each row execute function public.set_updated_at();

create or replace function public.set_task_completed_at()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'terminee' and new.completed_at is null then
    new.completed_at := now();
  elsif new.status <> 'terminee' then
    new.completed_at := null;
  end if;
  return new;
end;
$$;
create trigger case_tasks_completed before insert or update of status on public.case_tasks
  for each row execute function public.set_task_completed_at();

-- =============================================================================
-- 7. Documents → case_documents (type, confidentialité, dossier obligatoire)
-- =============================================================================
alter table public.documents rename to case_documents;
alter table public.case_documents rename constraint documents_pkey to case_documents_pkey;
alter index public.documents_client_idx rename to case_documents_client_idx;
alter index public.documents_case_idx rename to case_documents_case_idx;
alter trigger documents_notify on public.case_documents rename to case_documents_notify;
alter trigger audit_documents on public.case_documents rename to audit_case_documents;

alter table public.case_documents
  add column document_type public.document_type not null default 'autre',
  add column confidentiality public.document_confidentiality not null default 'equipe',
  add column description text check (char_length(description) <= 1000);
update public.case_documents
   set confidentiality = case when visible_to_client then 'client' else 'equipe' end::public.document_confidentiality;
alter table public.case_documents drop column visible_to_client;
comment on column public.case_documents.uploaded_by is 'Auteur du dépôt';
comment on column public.case_documents.storage_path is 'Chemin dans le bucket privé "documents" : {client_id}/{case_id}/{uuid}-{nom}';

do $$
begin
  if exists (select 1 from public.case_documents where case_id is null) then
    raise notice 'Des documents sans dossier existent : case_id reste facultatif pour eux.';
  else
    alter table public.case_documents alter column case_id set not null;
  end if;
end $$;
alter table public.case_documents drop constraint if exists documents_case_id_fkey;
alter table public.case_documents
  add constraint case_documents_case_id_fkey foreign key (case_id) references public.cases (id) on delete cascade;
create index case_documents_type_idx on public.case_documents (document_type);

-- Le client du document est toujours celui du dossier
create or replace function public.sync_document_client()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.case_id is not null then
    select k.client_id into new.client_id from public.cases k where k.id = new.case_id;
  end if;
  return new;
end;
$$;
create trigger case_documents_sync_client before insert or update of case_id on public.case_documents
  for each row execute function public.sync_document_client();

-- =============================================================================
-- 8. Devis : quotes → quotations
-- =============================================================================
alter table public.quotes rename to quotations;
alter table public.quotations rename constraint quotes_pkey to quotations_pkey;
alter index public.quotes_client_idx rename to quotations_client_idx;
alter trigger quotes_updated_at on public.quotations rename to quotations_updated_at;
alter trigger quotes_number on public.quotations rename to quotations_number;
alter trigger audit_quotes on public.quotations rename to audit_quotations;
alter sequence public.quote_number_seq rename to quotation_number_seq;

alter table public.quote_items rename to quotation_items;
alter table public.quotation_items rename column quote_id to quotation_id;
alter index public.quote_items_quote_idx rename to quotation_items_quotation_idx;
alter table public.invoices rename column quote_id to quotation_id;

alter table public.quotations
  add constraint quotations_valid_until_chk check (valid_until is null or valid_until >= issue_date),
  add constraint quotations_currency_chk check (currency = 'XOF');
alter table public.invoices
  add constraint invoices_due_date_chk check (due_date is null or due_date >= issue_date),
  add constraint invoices_currency_chk check (currency = 'XOF'),
  add constraint invoices_paid_le_total_chk check (amount_paid <= total);
create index quotations_status_idx on public.quotations (status);
create index invoices_due_idx on public.invoices (due_date) where status in ('emise', 'partiellement_payee', 'en_retard');

create or replace function public.set_document_numbers()
returns trigger
language plpgsql
as $$
begin
  if new.number is null or new.number = '' then
    if tg_table_name = 'quotations' then
      new.number := 'DEV-' || to_char(now(), 'YYYY') || '-'
        || lpad(nextval('public.quotation_number_seq')::text, 5, '0');
    elsif tg_table_name = 'invoices' then
      new.number := 'FAC-' || to_char(now(), 'YYYY') || '-'
        || lpad(nextval('public.invoice_number_seq')::text, 5, '0');
    else
      new.number := 'DEP-' || to_char(now(), 'YYYY') || '-'
        || lpad(nextval('public.expense_number_seq')::text, 5, '0');
    end if;
  end if;
  return new;
end;
$$;

-- Montants en FCFA : TVA et total toujours recalculés (pas de centimes)
create or replace function public.compute_document_totals()
returns trigger
language plpgsql
as $$
begin
  new.subtotal := round(new.subtotal, 0);
  new.tax_amount := round(new.subtotal * new.tax_rate / 100, 0);
  new.total := new.subtotal + new.tax_amount;
  return new;
end;
$$;
create trigger quotations_totals before insert or update of subtotal, tax_rate on public.quotations
  for each row execute function public.compute_document_totals();
create trigger invoices_totals before insert or update of subtotal, tax_rate on public.invoices
  for each row execute function public.compute_document_totals();

-- Sous-total = somme des lignes ; lignes verrouillées hors brouillon
create or replace function public.sync_items_subtotal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_parent uuid;
  v_status text;
begin
  if tg_table_name = 'quotation_items' then
    v_parent := coalesce(new.quotation_id, old.quotation_id);
    select status::text into v_status from public.quotations where id = v_parent;
  else
    v_parent := coalesce(new.invoice_id, old.invoice_id);
    select status::text into v_status from public.invoices where id = v_parent;
  end if;

  if v_status is null then
    return null; -- document parent en cours de suppression
  end if;
  if v_status <> 'brouillon' and auth.uid() is not null then
    raise exception 'Les lignes ne sont modifiables qu''à l''état brouillon' using errcode = '42501';
  end if;

  if tg_table_name = 'quotation_items' then
    update public.quotations
       set subtotal = (select coalesce(sum(amount), 0) from public.quotation_items where quotation_id = v_parent)
     where id = v_parent;
  else
    update public.invoices
       set subtotal = (select coalesce(sum(amount), 0) from public.invoice_items where invoice_id = v_parent)
     where id = v_parent;
  end if;
  return null;
end;
$$;
create trigger quotation_items_sync after insert or update or delete on public.quotation_items
  for each row execute function public.sync_items_subtotal();
create trigger invoice_items_sync after insert or update or delete on public.invoice_items
  for each row execute function public.sync_items_subtotal();

-- Facture : montant figé dès l'émission
create or replace function public.guard_invoice_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    return new;
  end if;
  if old.status <> 'brouillon'
     and (new.subtotal is distinct from old.subtotal or new.tax_rate is distinct from old.tax_rate
          or new.client_id is distinct from old.client_id) then
    raise exception 'Une facture émise ne peut plus être modifiée ; émettez un avoir ou annulez-la'
      using errcode = '42501';
  end if;
  if old.status = 'annulee' and new.status <> 'annulee' then
    raise exception 'Une facture annulée ne peut pas être réactivée' using errcode = '42501';
  end if;
  return new;
end;
$$;
create trigger invoices_guard before update on public.invoices
  for each row execute function public.guard_invoice_update();

-- =============================================================================
-- 9. Paiements : statut (annulation au lieu de suppression) et contrôles
-- =============================================================================
alter table public.payments
  add column status public.payment_status not null default 'valide',
  add column cancelled_at timestamptz,
  add column cancel_reason text check (char_length(cancel_reason) <= 500),
  add constraint payments_cancel_chk check (status = 'valide' or cancelled_at is not null);
create index payments_paid_at_idx on public.payments (paid_at desc);

create or replace function public.check_payment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_total numeric(14, 2);
  v_status public.invoice_status;
  v_paid numeric(14, 2);
begin
  if tg_op = 'UPDATE' then
    if new.amount is distinct from old.amount or new.invoice_id is distinct from old.invoice_id then
      raise exception 'Un paiement enregistré ne peut pas être modifié ; annulez-le et saisissez-en un nouveau'
        using errcode = '42501';
    end if;
    if old.status = 'annule' and new.status = 'valide' then
      raise exception 'Un paiement annulé ne peut pas être rétabli' using errcode = '42501';
    end if;
    if new.status = 'annule' and new.cancelled_at is null then
      new.cancelled_at := now();
    end if;
    return new;
  end if;

  select total, status into v_total, v_status from public.invoices where id = new.invoice_id for update;
  if v_status in ('brouillon', 'annulee') then
    raise exception 'Impossible d''enregistrer un paiement sur une facture %', v_status using errcode = '23514';
  end if;
  select coalesce(sum(amount), 0) into v_paid
    from public.payments where invoice_id = new.invoice_id and status = 'valide';
  if v_paid + new.amount > v_total then
    raise exception 'Le paiement (% FCFA) dépasse le reste dû (% FCFA)', new.amount, v_total - v_paid
      using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger payments_check before insert or update on public.payments
  for each row execute function public.check_payment();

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
  v_due date;
begin
  select coalesce(sum(amount), 0) into v_paid
    from public.payments where invoice_id = v_invoice_id and status = 'valide';
  select total, status, due_date into v_total, v_status, v_due
    from public.invoices where id = v_invoice_id;

  if v_status not in ('brouillon', 'annulee') then
    v_status := case
      when v_paid >= v_total and v_total > 0 then 'payee'
      when v_due is not null and v_due < current_date then 'en_retard'
      when v_paid > 0 then 'partiellement_payee'
      else 'emise'
    end;
  end if;

  update public.invoices set amount_paid = v_paid, status = v_status where id = v_invoice_id;
  return null;
end;
$$;

-- Passage en retard des factures échues (à planifier quotidiennement, voir docs)
create or replace function public.mark_overdue_invoices()
returns integer
language sql
security definer
set search_path = ''
as $$
  with upd as (
    update public.invoices set status = 'en_retard'
     where status in ('emise', 'partiellement_payee') and due_date < current_date
    returning 1
  )
  select count(*)::integer from upd;
$$;
revoke all on function public.mark_overdue_invoices() from public, anon, authenticated;

-- =============================================================================
-- 10. Dépenses
-- =============================================================================
create sequence public.expense_number_seq;

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  category public.expense_category not null,
  description text not null check (char_length(description) between 3 and 500),
  supplier text check (char_length(supplier) <= 160),
  amount numeric(14, 0) not null check (amount > 0),
  currency char(3) not null default 'XOF' check (currency = 'XOF'),
  expense_date date not null default current_date,
  status public.expense_status not null default 'en_attente',
  payment_method public.payment_method,
  paid_at date,
  case_id uuid references public.cases (id) on delete set null,
  is_rebillable boolean not null default false,      -- refacturable au client
  receipt_path text,                                  -- bucket privé "receipts"
  recorded_by uuid references public.profiles (id) on delete set null,
  approved_by uuid references public.profiles (id) on delete set null,
  notes text check (char_length(notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint expenses_paid_chk check (status <> 'payee' or (paid_at is not null and payment_method is not null)),
  constraint expenses_rebill_chk check (not is_rebillable or case_id is not null)
);
create index expenses_date_idx on public.expenses (expense_date desc);
create index expenses_status_idx on public.expenses (status);
create index expenses_category_idx on public.expenses (category);
create index expenses_case_idx on public.expenses (case_id);
create trigger expenses_updated_at before update on public.expenses
  for each row execute function public.set_updated_at();
create trigger expenses_number before insert on public.expenses
  for each row execute function public.set_document_numbers();

-- =============================================================================
-- 11. Journal d'audit : audit_logs → activity_logs (avec client et dossier)
-- =============================================================================
alter table public.audit_logs rename to activity_logs;
alter table public.activity_logs rename constraint audit_logs_pkey to activity_logs_pkey;
alter index public.audit_logs_entity_idx rename to activity_logs_entity_idx;
alter index public.audit_logs_created_idx rename to activity_logs_created_idx;
alter table public.activity_logs
  add column client_id uuid references public.clients (id) on delete set null,
  add column case_id uuid references public.cases (id) on delete set null;
create index activity_logs_client_idx on public.activity_logs (client_id, created_at desc);
create index activity_logs_case_idx on public.activity_logs (case_id, created_at desc);
create index activity_logs_actor_idx on public.activity_logs (actor_id, created_at desc);

create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row jsonb := coalesce(to_jsonb(new), to_jsonb(old));
  v_old jsonb := to_jsonb(old);
  v_new jsonb := to_jsonb(new);
  v_meta jsonb := '{}'::jsonb;
  v_client uuid;
  v_case uuid;
  k text;
begin
  -- Rattachement au client et au dossier pour l'historique
  if tg_table_name = 'clients' then
    v_client := (v_row ->> 'id')::uuid;
  elsif v_row ? 'client_id' then
    v_client := (v_row ->> 'client_id')::uuid;
  end if;
  if tg_table_name = 'cases' then
    v_case := (v_row ->> 'id')::uuid;
  elsif v_row ? 'case_id' then
    v_case := (v_row ->> 'case_id')::uuid;
  end if;
  if tg_table_name = 'payments' then
    select i.client_id, i.case_id into v_client, v_case from public.invoices i where i.id = (v_row ->> 'invoice_id')::uuid;
  end if;
  -- Entité supprimée : on ne peut plus la référencer (clé étrangère)
  if v_case is not null and not exists (select 1 from public.cases where id = v_case) then
    v_case := null;
  end if;
  if v_client is null and v_case is not null then
    select client_id into v_client from public.cases where id = v_case;
  end if;
  if v_client is not null and not exists (select 1 from public.clients where id = v_client) then
    v_client := null;
  end if;

  -- Détail des changements (valeurs avant / après des champs modifiés)
  if tg_op = 'UPDATE' then
    for k in select jsonb_object_keys(v_new) loop
      if k not in ('updated_at') and (v_old -> k) is distinct from (v_new -> k) then
        v_meta := v_meta || jsonb_build_object(k, jsonb_build_array(v_old -> k, v_new -> k));
      end if;
    end loop;
    if v_meta = '{}'::jsonb then
      return new;
    end if;
    -- On ne journalise pas le contenu des champs volumineux
    v_meta := v_meta - 'description' - 'content' - 'observations' - 'message' - 'notes';
  elsif tg_op = 'INSERT' then
    v_meta := jsonb_strip_nulls(jsonb_build_object(
      'reference', v_row -> 'reference', 'number', v_row -> 'number',
      'name', v_row -> 'name', 'title', v_row -> 'title', 'amount', v_row -> 'amount', 'status', v_row -> 'status'));
  end if;

  insert into public.activity_logs (actor_id, action, entity, entity_id, client_id, case_id, metadata)
  values (auth.uid(), lower(tg_op), tg_table_name, v_row ->> 'id', v_client, v_case, v_meta);
  return coalesce(new, old);
end;
$$;

-- Les déclencheurs existants (profiles, clients, cases, case_documents, quotations,
-- invoices, payments) utilisent déjà cette fonction ; on complète la couverture.
drop trigger if exists audit_case_documents on public.case_documents;
create trigger audit_case_documents after insert or update or delete on public.case_documents
  for each row execute function public.audit_row_change();
create trigger audit_leads after insert or update or delete on public.leads
  for each row execute function public.audit_row_change();
create trigger audit_case_tasks after insert or update or delete on public.case_tasks
  for each row execute function public.audit_row_change();
create trigger audit_case_members after insert or delete on public.case_members
  for each row execute function public.audit_row_change();
create trigger audit_appointments after insert or update or delete on public.appointments
  for each row execute function public.audit_row_change();
create trigger audit_expenses after insert or update or delete on public.expenses
  for each row execute function public.audit_row_change();
create trigger audit_employees after insert or update or delete on public.employees
  for each row execute function public.audit_row_change();
create trigger audit_partners after insert or update or delete on public.partners
  for each row execute function public.audit_row_change();
create trigger audit_articles after insert or update or delete on public.articles
  for each row execute function public.audit_row_change();
create trigger audit_settings after insert or update on public.settings
  for each row execute function public.audit_row_change();

-- =============================================================================
-- 12. Fonctions de rôles (statut du compte) et garde-fous
-- =============================================================================
create or replace function public.current_app_role()
returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select p.role from public.profiles p where p.id = auth.uid() and p.status = 'actif'
$$;

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('super_admin', 'admin', 'juriste', 'assistant', 'comptable'), false)
$$;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('super_admin', 'admin'), false)
$$;

create or replace function public.is_finance()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('super_admin', 'admin', 'comptable'), false)
$$;

create or replace function public.is_reception()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_app_role() in ('super_admin', 'admin', 'assistant'), false)
$$;

-- Équipe d'un dossier : administrateurs, responsable, membres
create or replace function public.is_case_team(p_case uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin()
      or exists (select 1 from public.cases k where k.id = p_case and k.assigned_to = auth.uid()
                   and public.current_app_role() is not null)
      or exists (select 1 from public.case_members m where m.case_id = p_case and m.profile_id = auth.uid()
                   and public.current_app_role() is not null)
$$;

-- Gestionnaire d'un dossier : administrateurs et responsable
create or replace function public.is_case_manager(p_case uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin()
      or exists (select 1 from public.cases k where k.id = p_case and k.assigned_to = auth.uid()
                   and public.current_app_role() is not null)
$$;

-- Lecture d'un dossier : équipe du dossier + comptabilité (consultation)
create or replace function public.can_read_case(p_case uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_case_team(p_case) or public.is_finance()
$$;

-- Le dossier appartient-il au client connecté ?
create or replace function public.client_owns_case(p_case uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.cases k join public.clients c on c.id = k.client_id
                  where k.id = p_case and c.profile_id = auth.uid())
$$;

-- Accès interne à une fiche client : admin, comptabilité, chargé du client,
-- ou membre de l'équipe d'au moins un de ses dossiers
create or replace function public.can_access_client(p_client uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_finance()
      or (public.current_app_role() in ('juriste', 'assistant') and (
           exists (select 1 from public.clients c where c.id = p_client and c.assigned_to = auth.uid())
        or exists (select 1 from public.cases k where k.client_id = p_client and k.assigned_to = auth.uid())
        or exists (select 1 from public.cases k join public.case_members m on m.case_id = k.id
                    where k.client_id = p_client and m.profile_id = auth.uid())))
$$;

-- Lecture d'un document selon son niveau de confidentialité
create or replace function public.can_read_document(p_case uuid, p_confidentiality public.document_confidentiality, p_author uuid)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select public.is_admin()
      or (p_confidentiality = 'client' and (public.is_case_team(p_case) or public.client_owns_case(p_case)))
      or (p_confidentiality = 'equipe' and public.is_case_team(p_case))
      or (p_confidentiality = 'restreint' and (public.is_case_manager(p_case) or p_author = auth.uid()))
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'is_finance()', 'is_reception()', 'is_case_team(uuid)', 'is_case_manager(uuid)', 'can_read_case(uuid)',
    'client_owns_case(uuid)', 'can_access_client(uuid)',
    'can_read_document(uuid, public.document_confidentiality, uuid)'] loop
    execute format('revoke all on function public.%s from public', f);
    execute format('grant execute on function public.%s to anon, authenticated', f);
  end loop;
end $$;

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_actor public.app_role := public.current_app_role();
begin
  if auth.uid() is null then
    return new;
  end if;
  if new.id is distinct from old.id or new.email is distinct from old.email then
    raise exception 'Modification non autorisée de l''identifiant ou de l''e-mail' using errcode = '42501';
  end if;
  if new.role is distinct from old.role or new.status is distinct from old.status then
    if v_actor is null or v_actor not in ('super_admin', 'admin') then
      raise exception 'Seul un administrateur peut modifier le rôle ou le statut d''un compte' using errcode = '42501';
    end if;
    if (new.role = 'super_admin' or old.role = 'super_admin') and v_actor <> 'super_admin' then
      raise exception 'Seul un super administrateur peut gérer ce rôle' using errcode = '42501';
    end if;
    if new.id = auth.uid() then
      raise exception 'Vous ne pouvez pas modifier votre propre rôle ou statut' using errcode = '42501';
    end if;
    if (old.role = 'client') <> (new.role = 'client') then
      raise exception 'Un compte client ne peut pas devenir un compte interne (et inversement)' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

-- Création de compte : le rôle « comptable » est désormais accepté via app_metadata
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  v_role public.app_role := 'client';
  v_type public.client_type := 'particulier';
  v_first text := left(trim(coalesce(v_meta ->> 'first_name', '')), 80);
  v_last text := left(trim(coalesce(v_meta ->> 'last_name', '')), 80);
  v_phone text := nullif(left(trim(coalesce(v_meta ->> 'phone', '')), 30), '');
  v_company text := nullif(left(trim(coalesce(v_meta ->> 'company_name', '')), 160), '');
begin
  if (new.raw_app_meta_data ->> 'role') in ('super_admin', 'admin', 'juriste', 'assistant', 'comptable') then
    v_role := (new.raw_app_meta_data ->> 'role')::public.app_role;
  end if;
  if v_phone is not null and v_phone !~ '^[+0-9 ().-]{6,30}$' then
    v_phone := null;
  end if;
  if (v_meta ->> 'client_type') = 'entreprise' and v_company is not null then
    v_type := 'entreprise';
  end if;

  insert into public.profiles (id, role, email, first_name, last_name, phone)
  values (new.id, v_role, coalesce(new.email, ''), v_first, v_last, v_phone);

  if v_role = 'client' then
    insert into public.clients (profile_id, type, first_name, last_name, company_name, email, phone)
    values (new.id, v_type, nullif(v_first, ''),
            coalesce(nullif(v_last, ''), nullif(v_first, ''), split_part(coalesce(new.email, 'client'), '@', 1)),
            v_company, new.email, v_phone);
  end if;
  return new;
end;
$$;

-- =============================================================================
-- 13. Notifications
-- =============================================================================
create or replace function public.on_client_visible_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile uuid;
  v_title text;
  v_link text;
begin
  if tg_table_name = 'case_updates' then
    if not new.visible_to_client then return new; end if;
    v_title := 'Votre dossier a été mis à jour';
    v_link := '/espace-client/dossiers';
  else
    if new.confidentiality <> 'client' then return new; end if;
    v_title := 'Nouveau document disponible';
    v_link := '/espace-client/documents';
  end if;
  select c.profile_id into v_profile
    from public.cases k join public.clients c on c.id = k.client_id where k.id = new.case_id;
  if v_profile is not null and v_profile is distinct from auth.uid() then
    insert into public.notifications (user_id, title, link) values (v_profile, v_title, v_link);
  end if;
  return new;
end;
$$;

-- Affectation d'un dossier ou d'une tâche
create or replace function public.on_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
  v_title text;
  v_body text;
begin
  if tg_table_name = 'cases' then
    if tg_op = 'UPDATE' then
      if new.assigned_to is not distinct from old.assigned_to then return new; end if;
    end if;
    v_user := new.assigned_to;
    v_title := 'Un dossier vous a été confié';
    v_body := new.reference || ' — ' || new.title;
  elsif tg_table_name = 'case_tasks' then
    if tg_op = 'UPDATE' then
      if new.assigned_to is not distinct from old.assigned_to then return new; end if;
    end if;
    v_user := new.assigned_to;
    v_title := 'Nouvelle tâche assignée';
    v_body := new.title;
  else
    v_user := new.profile_id;
    v_title := 'Vous avez été ajouté(e) à un dossier';
    select reference || ' — ' || title into v_body from public.cases where id = new.case_id;
  end if;
  if v_user is not null and v_user is distinct from auth.uid() then
    insert into public.notifications (user_id, title, body, link)
    values (v_user, v_title, v_body, '/administration/dossiers');
  end if;
  return new;
end;
$$;
create trigger cases_notify_assignment after insert or update of assigned_to on public.cases
  for each row when (new.assigned_to is not null) execute function public.on_assignment();
create trigger case_tasks_notify_assignment after insert or update of assigned_to on public.case_tasks
  for each row when (new.assigned_to is not null) execute function public.on_assignment();
create trigger case_members_notify after insert on public.case_members
  for each row execute function public.on_assignment();

-- =============================================================================
-- 14. Vues
-- =============================================================================
-- Vue client : ses dossiers, sans observations internes ni affectations.
-- (vue « security definer » filtrée explicitement sur le client connecté)
create view public.client_cases
with (security_barrier = true)
as
  select k.id, k.reference, k.title, k.description, k.service_type, k.status, k.priority,
         k.opened_at, k.due_date, k.closed_at, k.updated_at
    from public.cases k
   where k.client_id = public.current_client_id();
revoke all on public.client_cases from anon;
grant select on public.client_cases to authenticated;

-- Historique des opérations financières (encaissements et dépenses).
-- security_invoker : la RLS des tables sources s'applique à l'utilisateur.
create view public.finance_operations
with (security_invoker = true)
as
  select p.id, 'encaissement'::text as operation, p.paid_at as operation_date,
         p.amount as amount, p.method::text as method, i.number as reference,
         i.client_id, i.case_id, p.status::text as status, p.created_at
    from public.payments p join public.invoices i on i.id = p.invoice_id
  union all
  select e.id, 'depense', coalesce(e.paid_at, e.expense_date), -e.amount, e.payment_method::text,
         e.number, null::uuid, e.case_id, e.status::text, e.created_at
    from public.expenses e;
revoke all on public.finance_operations from anon;
grant select on public.finance_operations to authenticated;
