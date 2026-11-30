-- =============================================================================
-- Migration 002 : fonctions de rôles, création de compte, garde-fous,
--                 notifications automatiques, audit et politiques RLS
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Fonctions d'aide aux rôles (SECURITY DEFINER pour éviter la récursion RLS)
-- -----------------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select p.role from public.profiles p
   where p.id = auth.uid() and p.is_active
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role in ('super_admin', 'admin', 'juriste', 'assistant')
       from public.profiles p where p.id = auth.uid() and p.is_active),
    false)
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role in ('super_admin', 'admin')
       from public.profiles p where p.id = auth.uid() and p.is_active),
    false)
$$;

create or replace function public.current_client_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select c.id from public.clients c where c.profile_id = auth.uid()
$$;

revoke all on function public.current_app_role() from public;
revoke all on function public.is_staff() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.current_client_id() from public;
grant execute on function public.current_app_role() to anon, authenticated;
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.current_client_id() to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Création automatique du profil à l'inscription
-- Le rôle n'est JAMAIS lu depuis user_metadata (modifiable par l'utilisateur) :
-- seul app_metadata.role (défini côté serveur avec la clé service_role) est pris
-- en compte. Par défaut : 'client'.
-- -----------------------------------------------------------------------------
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
  if (new.raw_app_meta_data ->> 'role') in ('super_admin', 'admin', 'juriste', 'assistant') then
    v_role := (new.raw_app_meta_data ->> 'role')::public.app_role;
  end if;

  if (v_meta ->> 'client_type') = 'entreprise' and v_company is not null then
    v_type := 'entreprise';
  end if;

  insert into public.profiles (id, role, email, first_name, last_name, phone)
  values (new.id, v_role, coalesce(new.email, ''), v_first, v_last, v_phone);

  if v_role = 'client' then
    insert into public.clients (profile_id, type, first_name, last_name, company_name, email, phone)
    values (
      new.id, v_type, nullif(v_first, ''),
      coalesce(nullif(v_last, ''), split_part(coalesce(new.email, 'client'), '@', 1)),
      v_company, new.email, v_phone
    );
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Synchronisation de l'e-mail si l'utilisateur le modifie via Supabase Auth
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = coalesce(new.email, '') where id = new.id;
    update public.clients set email = new.email where profile_id = new.id;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row execute function public.handle_user_email_change();

-- -----------------------------------------------------------------------------
-- Garde-fous : empêcher l'élévation de privilèges
-- (auth.uid() est NULL pour l'éditeur SQL et la clé service_role : autorisé)
-- -----------------------------------------------------------------------------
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
    raise exception 'Modification non autorisée de l''identifiant ou de l''e-mail'
      using errcode = '42501';
  end if;

  if new.role is distinct from old.role or new.is_active is distinct from old.is_active then
    if v_actor is null or v_actor not in ('super_admin', 'admin') then
      raise exception 'Seul un administrateur peut modifier le rôle ou le statut d''un compte'
        using errcode = '42501';
    end if;
    if (new.role = 'super_admin' or old.role = 'super_admin') and v_actor <> 'super_admin' then
      raise exception 'Seul un super administrateur peut gérer ce rôle'
        using errcode = '42501';
    end if;
    if new.id = auth.uid() then
      raise exception 'Vous ne pouvez pas modifier votre propre rôle ou statut'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

create or replace function public.guard_client_update()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_staff() then
    return new;
  end if;
  if new.profile_id is distinct from old.profile_id
     or new.status is distinct from old.status
     or new.type is distinct from old.type
     or new.assigned_to is distinct from old.assigned_to
     or new.created_by is distinct from old.created_by
     or new.email is distinct from old.email then
    raise exception 'Modification non autorisée de ce champ' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger clients_guard before update on public.clients
  for each row execute function public.guard_client_update();

-- -----------------------------------------------------------------------------
-- Notifications automatiques
-- -----------------------------------------------------------------------------
create or replace function public.notify_admins(p_title text, p_body text, p_link text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.notifications (user_id, title, body, link)
  select p.id, p_title, p_body, p_link
    from public.profiles p
   where p.role in ('super_admin', 'admin') and p.is_active;
$$;
revoke all on function public.notify_admins(text, text, text) from public, anon, authenticated;

create or replace function public.on_prospect_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_admins(
    'Nouvelle demande de contact',
    new.full_name || coalesce(' — ' || new.service_interest, ''),
    '/administration/prospects'
  );
  return new;
end;
$$;
create trigger prospects_notify after insert on public.prospects
  for each row execute function public.on_prospect_created();

create or replace function public.on_appointment_requested()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'demande' then
    if new.staff_id is not null then
      insert into public.notifications (user_id, title, body, link)
      values (new.staff_id, 'Nouvelle demande de rendez-vous', new.subject, '/administration/rendez-vous');
    else
      perform public.notify_admins('Nouvelle demande de rendez-vous', new.subject, '/administration/rendez-vous');
    end if;
  end if;
  return new;
end;
$$;
create trigger appointments_notify after insert on public.appointments
  for each row execute function public.on_appointment_requested();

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
  if not new.visible_to_client then
    return new;
  end if;

  if tg_table_name = 'case_updates' then
    select c.profile_id into v_profile
      from public.cases k join public.clients c on c.id = k.client_id
     where k.id = new.case_id;
    v_title := 'Votre dossier a été mis à jour';
    v_link := '/espace-client/dossiers';
  else
    select c.profile_id into v_profile from public.clients c where c.id = new.client_id;
    v_title := 'Nouveau document disponible';
    v_link := '/espace-client/documents';
  end if;

  if v_profile is not null and v_profile is distinct from auth.uid() then
    insert into public.notifications (user_id, title, link) values (v_profile, v_title, v_link);
  end if;
  return new;
end;
$$;
create trigger case_updates_notify after insert on public.case_updates
  for each row execute function public.on_client_visible_event();
create trigger documents_notify after insert on public.documents
  for each row execute function public.on_client_visible_event();

-- -----------------------------------------------------------------------------
-- Journal d'audit automatique sur les tables sensibles
-- -----------------------------------------------------------------------------
create or replace function public.audit_row_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id text;
  v_meta jsonb := '{}'::jsonb;
begin
  v_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id');
  if tg_op = 'UPDATE' and tg_table_name = 'profiles' then
    v_meta := jsonb_build_object(
      'role', jsonb_build_array(old.role, new.role),
      'is_active', jsonb_build_array(old.is_active, new.is_active));
    if (to_jsonb(old) -> 'role') = (to_jsonb(new) -> 'role')
       and (to_jsonb(old) -> 'is_active') = (to_jsonb(new) -> 'is_active') then
      return new;
    end if;
  elsif tg_op = 'UPDATE' and (to_jsonb(old) ? 'status') then
    v_meta := jsonb_build_object('status', jsonb_build_array(to_jsonb(old) -> 'status', to_jsonb(new) -> 'status'));
  end if;

  insert into public.audit_logs (actor_id, action, entity, entity_id, metadata)
  values (auth.uid(), lower(tg_op), tg_table_name, v_id, v_meta);
  return coalesce(new, old);
end;
$$;

create trigger audit_profiles after update on public.profiles
  for each row execute function public.audit_row_change();
create trigger audit_clients after insert or update or delete on public.clients
  for each row execute function public.audit_row_change();
create trigger audit_cases after insert or update or delete on public.cases
  for each row execute function public.audit_row_change();
create trigger audit_documents after insert or delete on public.documents
  for each row execute function public.audit_row_change();
create trigger audit_quotes after insert or update or delete on public.quotes
  for each row execute function public.audit_row_change();
create trigger audit_invoices after insert or update or delete on public.invoices
  for each row execute function public.audit_row_change();
create trigger audit_payments after insert or update or delete on public.payments
  for each row execute function public.audit_row_change();

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.employees enable row level security;
alter table public.clients enable row level security;
alter table public.prospects enable row level security;
alter table public.cases enable row level security;
alter table public.case_updates enable row level security;
alter table public.documents enable row level security;
alter table public.appointments enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.payments enable row level security;
alter table public.partners enable row level security;
alter table public.articles enable row level security;
alter table public.notifications enable row level security;
alter table public.settings enable row level security;
alter table public.audit_logs enable row level security;

-- Profils -------------------------------------------------------------------
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_staff());
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- Employés ------------------------------------------------------------------
create policy employees_select on public.employees for select to authenticated
  using (public.is_staff());
create policy employees_admin_write on public.employees for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Clients -------------------------------------------------------------------
create policy clients_select on public.clients for select to authenticated
  using (public.is_staff() or profile_id = auth.uid());
create policy clients_insert on public.clients for insert to authenticated
  with check (public.is_staff());
create policy clients_update on public.clients for update to authenticated
  using (public.is_staff() or profile_id = auth.uid())
  with check (public.is_staff() or profile_id = auth.uid());
create policy clients_delete on public.clients for delete to authenticated
  using (public.is_admin());

-- Prospects (formulaire public : insertion seule, sans lecture) --------------
create policy prospects_public_insert on public.prospects for insert to anon, authenticated
  with check (
    status = 'nouveau' and source = 'site_contact'
    and assigned_to is null and converted_client_id is null
  );
create policy prospects_staff_select on public.prospects for select to authenticated
  using (public.is_staff());
create policy prospects_staff_update on public.prospects for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy prospects_admin_delete on public.prospects for delete to authenticated
  using (public.is_admin());

-- Dossiers ------------------------------------------------------------------
create policy cases_select on public.cases for select to authenticated
  using (public.is_staff() or client_id = public.current_client_id());
create policy cases_staff_insert on public.cases for insert to authenticated
  with check (public.is_staff());
create policy cases_staff_update on public.cases for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy cases_admin_delete on public.cases for delete to authenticated
  using (public.is_admin());

create policy case_updates_select on public.case_updates for select to authenticated
  using (
    public.is_staff()
    or (visible_to_client and exists (
      select 1 from public.cases k
       where k.id = case_id and k.client_id = public.current_client_id()))
  );
create policy case_updates_staff_insert on public.case_updates for insert to authenticated
  with check (public.is_staff() and author_id = auth.uid());
create policy case_updates_author_update on public.case_updates for update to authenticated
  using (public.is_staff() and author_id = auth.uid())
  with check (public.is_staff() and author_id = auth.uid());
create policy case_updates_admin_delete on public.case_updates for delete to authenticated
  using (public.is_admin());

-- Documents -----------------------------------------------------------------
create policy documents_select on public.documents for select to authenticated
  using (public.is_staff() or (visible_to_client and client_id = public.current_client_id()));
create policy documents_insert on public.documents for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and (
      public.is_staff()
      or (client_id = public.current_client_id() and visible_to_client
          and split_part(storage_path, '/', 1) = public.current_client_id()::text)
    )
  );
create policy documents_staff_update on public.documents for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy documents_staff_delete on public.documents for delete to authenticated
  using (public.is_staff());

-- Rendez-vous ---------------------------------------------------------------
create policy appointments_select on public.appointments for select to authenticated
  using (public.is_staff() or client_id = public.current_client_id());
create policy appointments_insert on public.appointments for insert to authenticated
  with check (
    public.is_staff()
    or (client_id = public.current_client_id() and status = 'demande'
        and requested_by = auth.uid() and scheduled_at > now())
  );
create policy appointments_staff_update on public.appointments for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy appointments_admin_delete on public.appointments for delete to authenticated
  using (public.is_admin());

-- Devis ---------------------------------------------------------------------
create policy quotes_select on public.quotes for select to authenticated
  using (public.is_staff() or (status <> 'brouillon' and client_id = public.current_client_id()));
create policy quotes_staff_insert on public.quotes for insert to authenticated
  with check (public.is_staff());
create policy quotes_staff_update on public.quotes for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy quotes_admin_delete on public.quotes for delete to authenticated
  using (public.is_admin());

create policy quote_items_select on public.quote_items for select to authenticated
  using (exists (select 1 from public.quotes q where q.id = quote_id));
create policy quote_items_staff_write on public.quote_items for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Factures ------------------------------------------------------------------
create policy invoices_select on public.invoices for select to authenticated
  using (public.is_staff() or (status <> 'brouillon' and client_id = public.current_client_id()));
create policy invoices_staff_insert on public.invoices for insert to authenticated
  with check (public.is_staff());
create policy invoices_staff_update on public.invoices for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy invoices_admin_delete on public.invoices for delete to authenticated
  using (public.is_admin());

create policy invoice_items_select on public.invoice_items for select to authenticated
  using (exists (select 1 from public.invoices i where i.id = invoice_id));
create policy invoice_items_staff_write on public.invoice_items for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- Paiements -----------------------------------------------------------------
create policy payments_select on public.payments for select to authenticated
  using (public.is_staff() or exists (select 1 from public.invoices i where i.id = invoice_id));
create policy payments_staff_insert on public.payments for insert to authenticated
  with check (public.is_staff() and recorded_by = auth.uid());
create policy payments_staff_update on public.payments for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy payments_admin_delete on public.payments for delete to authenticated
  using (public.is_admin());

-- Partenaires & actualités --------------------------------------------------
create policy partners_public_select on public.partners for select to anon, authenticated
  using (is_published or public.is_staff());
create policy partners_admin_write on public.partners for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy articles_public_select on public.articles for select to anon, authenticated
  using ((status = 'publie' and published_at <= now()) or public.is_staff());
create policy articles_staff_insert on public.articles for insert to authenticated
  with check (public.is_staff());
create policy articles_staff_update on public.articles for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
create policy articles_admin_delete on public.articles for delete to authenticated
  using (public.is_admin());

-- Notifications -------------------------------------------------------------
create policy notifications_own_select on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy notifications_own_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_own_delete on public.notifications for delete to authenticated
  using (user_id = auth.uid());
create policy notifications_staff_insert on public.notifications for insert to authenticated
  with check (public.is_staff());

-- Paramètres & audit --------------------------------------------------------
create policy settings_staff_select on public.settings for select to authenticated
  using (public.is_staff());
create policy settings_admin_write on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy audit_logs_admin_select on public.audit_logs for select to authenticated
  using (public.is_admin());

-- Un utilisateur ne peut modifier que la colonne read_at de ses notifications
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Le journal d'audit n'est alimenté que par les triggers
revoke insert, update, delete on public.audit_logs from anon, authenticated;
