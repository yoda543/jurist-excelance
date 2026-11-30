-- =============================================================================
-- Migration 007 : politiques Row Level Security (reconstruction complète)
--
-- Principe : aucun accès général des employés.
--   super_admin / admin : accès complet
--   comptable           : finances (devis, factures, paiements, dépenses) + consultation
--                         des fiches clients et dossiers ; aucun accès aux documents
--   assistant           : accueil — prospects et agenda ; dossiers dont il est membre
--   juriste             : dossiers dont il est responsable ou membre, et clients liés
--   client              : uniquement ses propres données
-- =============================================================================

-- Conversion sûre texte → uuid (chemins de stockage)
create or replace function public.try_uuid(p text)
returns uuid
language plpgsql immutable
as $$
begin
  return p::uuid;
exception when others then
  return null;
end;
$$;

-- Dépôt de fichier autorisé dans {client_id}/{case_id}/ ? (équipe du dossier ou client propriétaire)
create or replace function public.can_upload_case_file(p_client text, p_case text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.cases k
     where k.id = public.try_uuid(p_case)
       and k.client_id = public.try_uuid(p_client)
       and (public.is_case_team(k.id) or public.client_owns_case(k.id))
  )
$$;
revoke all on function public.can_upload_case_file(text, text) from public;
grant execute on function public.can_upload_case_file(text, text) to authenticated;

-- RLS activée sur toutes les tables applicatives
alter table public.case_members enable row level security;
alter table public.case_tasks enable row level security;
alter table public.expenses enable row level security;
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- =============================================================================
-- Profils
-- =============================================================================
create policy profiles_select on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.is_admin()
    or (public.is_staff() and role <> 'client')                         -- annuaire de l'équipe
    or (role = 'client' and exists (select 1 from public.clients c
         where c.profile_id = profiles.id and public.can_access_client(c.id)))
  );
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- =============================================================================
-- Employés (données RH)
-- =============================================================================
create policy employees_select on public.employees for select to authenticated
  using (public.is_admin() or profile_id = auth.uid());
create policy employees_admin_insert on public.employees for insert to authenticated
  with check (public.is_admin());
create policy employees_admin_update on public.employees for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy employees_admin_delete on public.employees for delete to authenticated
  using (public.is_admin());

-- =============================================================================
-- Clients
-- =============================================================================
create policy clients_select on public.clients for select to authenticated
  using (profile_id = auth.uid() or public.can_access_client(id));
create policy clients_insert on public.clients for insert to authenticated
  with check (
    public.is_finance()
    or (public.current_app_role() in ('juriste', 'assistant') and assigned_to = auth.uid())
  );
create policy clients_update on public.clients for update to authenticated
  using (profile_id = auth.uid() or public.can_access_client(id))
  with check (profile_id = auth.uid() or public.can_access_client(id));
create policy clients_delete on public.clients for delete to authenticated
  using (public.is_admin());

-- =============================================================================
-- Prospects (leads)
-- =============================================================================
create policy leads_public_insert on public.leads for insert to anon, authenticated
  with check (
    status = 'nouveau' and source = 'site_contact'
    and assigned_to is null and converted_client_id is null and converted_at is null and notes is null
  );
create policy leads_select on public.leads for select to authenticated
  using (public.is_reception() or (public.is_staff() and assigned_to = auth.uid()));
create policy leads_update on public.leads for update to authenticated
  using (public.is_reception() or (public.is_staff() and assigned_to = auth.uid()))
  with check (public.is_reception() or (public.is_staff() and assigned_to = auth.uid()));
create policy leads_delete on public.leads for delete to authenticated
  using (public.is_admin());

-- =============================================================================
-- Dossiers (les clients passent par la vue client_cases)
-- =============================================================================
create policy cases_select on public.cases for select to authenticated
  using (public.can_read_case(id));
create policy cases_insert on public.cases for insert to authenticated
  with check (
    public.is_admin()
    or (public.current_app_role() in ('juriste', 'assistant')
        and assigned_to = auth.uid() and public.can_access_client(client_id))
  );
create policy cases_update on public.cases for update to authenticated
  using (public.is_case_manager(id))
  with check (public.is_admin() or (public.is_case_manager(id) and public.can_access_client(client_id)));
create policy cases_delete on public.cases for delete to authenticated
  using (public.is_admin());

create policy case_members_select on public.case_members for select to authenticated
  using (public.is_case_team(case_id) or profile_id = auth.uid());
create policy case_members_insert on public.case_members for insert to authenticated
  with check (public.is_case_manager(case_id) and added_by = auth.uid());
create policy case_members_update on public.case_members for update to authenticated
  using (public.is_case_manager(case_id)) with check (public.is_case_manager(case_id));
create policy case_members_delete on public.case_members for delete to authenticated
  using (public.is_case_manager(case_id));

create policy case_updates_select on public.case_updates for select to authenticated
  using (public.is_case_team(case_id) or (visible_to_client and public.client_owns_case(case_id)));
create policy case_updates_insert on public.case_updates for insert to authenticated
  with check (public.is_case_team(case_id) and author_id = auth.uid());
create policy case_updates_update on public.case_updates for update to authenticated
  using (author_id = auth.uid() and public.is_case_team(case_id))
  with check (author_id = auth.uid() and public.is_case_team(case_id));
create policy case_updates_delete on public.case_updates for delete to authenticated
  using (public.is_case_manager(case_id));

create policy case_tasks_select on public.case_tasks for select to authenticated
  using (public.is_case_team(case_id) or assigned_to = auth.uid());
create policy case_tasks_insert on public.case_tasks for insert to authenticated
  with check (public.is_case_team(case_id) and created_by = auth.uid());
create policy case_tasks_update on public.case_tasks for update to authenticated
  using (public.is_case_manager(case_id) or assigned_to = auth.uid())
  with check (public.is_case_team(case_id));
create policy case_tasks_delete on public.case_tasks for delete to authenticated
  using (public.is_case_manager(case_id));

-- =============================================================================
-- Documents des dossiers (selon le niveau de confidentialité)
-- =============================================================================
create policy case_documents_select on public.case_documents for select to authenticated
  using (public.can_read_document(case_id, confidentiality, uploaded_by));
create policy case_documents_insert on public.case_documents for insert to authenticated
  with check (
    uploaded_by = auth.uid()
    and split_part(storage_path, '/', 1) = client_id::text
    and split_part(storage_path, '/', 2) = case_id::text
    and (
      public.is_case_team(case_id)
      or (public.client_owns_case(case_id) and confidentiality = 'client')
    )
  );
create policy case_documents_update on public.case_documents for update to authenticated
  using (public.is_case_manager(case_id) or (uploaded_by = auth.uid() and public.is_case_team(case_id)))
  with check (public.is_case_team(case_id));
create policy case_documents_delete on public.case_documents for delete to authenticated
  using (public.is_case_manager(case_id));

-- =============================================================================
-- Rendez-vous
-- =============================================================================
create policy appointments_select on public.appointments for select to authenticated
  using (
    public.is_reception() or staff_id = auth.uid()
    or public.can_access_client(client_id) or client_id = public.current_client_id()
  );
create policy appointments_insert on public.appointments for insert to authenticated
  with check (
    public.is_reception()
    or (public.current_app_role() = 'juriste' and staff_id = auth.uid() and public.can_access_client(client_id))
    or (client_id = public.current_client_id() and status = 'demande'
        and requested_by = auth.uid() and staff_id is null and scheduled_at > now())
  );
create policy appointments_update on public.appointments for update to authenticated
  using (public.is_reception() or staff_id = auth.uid())
  with check (public.is_reception() or staff_id = auth.uid());
create policy appointments_delete on public.appointments for delete to authenticated
  using (public.is_admin());

-- =============================================================================
-- Devis
-- =============================================================================
create policy quotations_select on public.quotations for select to authenticated
  using (
    public.is_finance()
    or (case_id is not null and public.is_case_team(case_id))
    or (status <> 'brouillon' and client_id = public.current_client_id())
  );
create policy quotations_insert on public.quotations for insert to authenticated
  with check (
    public.is_finance()
    or (status = 'brouillon' and case_id is not null and public.is_case_manager(case_id))
  );
create policy quotations_update on public.quotations for update to authenticated
  using (public.is_finance() or (status = 'brouillon' and case_id is not null and public.is_case_manager(case_id)))
  with check (public.is_finance() or (status = 'brouillon' and case_id is not null and public.is_case_manager(case_id)));
create policy quotations_delete on public.quotations for delete to authenticated
  using (status = 'brouillon' and public.is_finance());

create policy quotation_items_select on public.quotation_items for select to authenticated
  using (exists (select 1 from public.quotations q where q.id = quotation_id));
create policy quotation_items_write on public.quotation_items for all to authenticated
  using (exists (select 1 from public.quotations q where q.id = quotation_id and q.status = 'brouillon'
                  and (public.is_finance() or (q.case_id is not null and public.is_case_manager(q.case_id)))))
  with check (exists (select 1 from public.quotations q where q.id = quotation_id and q.status = 'brouillon'
                  and (public.is_finance() or (q.case_id is not null and public.is_case_manager(q.case_id)))));

-- =============================================================================
-- Factures (gestion réservée à la comptabilité et aux administrateurs)
-- =============================================================================
create policy invoices_select on public.invoices for select to authenticated
  using (
    public.is_finance()
    or (case_id is not null and public.is_case_team(case_id))
    or (status <> 'brouillon' and client_id = public.current_client_id())
  );
create policy invoices_insert on public.invoices for insert to authenticated
  with check (public.is_finance());
create policy invoices_update on public.invoices for update to authenticated
  using (public.is_finance()) with check (public.is_finance());
create policy invoices_delete on public.invoices for delete to authenticated
  using (status = 'brouillon' and public.is_finance());

create policy invoice_items_select on public.invoice_items for select to authenticated
  using (exists (select 1 from public.invoices i where i.id = invoice_id));
create policy invoice_items_write on public.invoice_items for all to authenticated
  using (public.is_finance()) with check (public.is_finance());

-- =============================================================================
-- Paiements (jamais supprimés : annulation tracée)
-- =============================================================================
create policy payments_select on public.payments for select to authenticated
  using (public.is_finance() or exists (select 1 from public.invoices i where i.id = invoice_id));
create policy payments_insert on public.payments for insert to authenticated
  with check (public.is_finance() and recorded_by = auth.uid() and status = 'valide');
create policy payments_update on public.payments for update to authenticated
  using (public.is_finance()) with check (public.is_finance());

-- =============================================================================
-- Dépenses
-- =============================================================================
create policy expenses_select on public.expenses for select to authenticated
  using (public.is_finance() or recorded_by = auth.uid());
create policy expenses_insert on public.expenses for insert to authenticated
  with check (
    recorded_by = auth.uid()
    and (
      public.is_finance()
      or (public.is_staff() and status = 'en_attente' and approved_by is null
          and (case_id is null or public.is_case_team(case_id)))
    )
  );
create policy expenses_update on public.expenses for update to authenticated
  using (public.is_finance() or (recorded_by = auth.uid() and status = 'en_attente'))
  with check (public.is_finance() or (recorded_by = auth.uid() and status = 'en_attente' and approved_by is null));
create policy expenses_delete on public.expenses for delete to authenticated
  using (public.is_admin() or (recorded_by = auth.uid() and status = 'en_attente'));

-- =============================================================================
-- Contenus publics
-- =============================================================================
create policy partners_select on public.partners for select to anon, authenticated
  using (is_published or public.is_staff());
create policy partners_admin_insert on public.partners for insert to authenticated with check (public.is_admin());
create policy partners_admin_update on public.partners for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy partners_admin_delete on public.partners for delete to authenticated using (public.is_admin());

create policy articles_select on public.articles for select to anon, authenticated
  using ((status = 'publie' and published_at <= now()) or public.is_staff());
create policy articles_insert on public.articles for insert to authenticated
  with check (public.is_staff() and public.current_app_role() <> 'comptable');
create policy articles_update on public.articles for update to authenticated
  using (public.is_admin() or author_id = auth.uid())
  with check (public.is_admin() or author_id = auth.uid());
create policy articles_delete on public.articles for delete to authenticated using (public.is_admin());

create policy testimonials_select on public.testimonials for select to anon, authenticated
  using (is_published or public.is_admin());
create policy testimonials_admin_insert on public.testimonials for insert to authenticated with check (public.is_admin());
create policy testimonials_admin_update on public.testimonials for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy testimonials_admin_delete on public.testimonials for delete to authenticated using (public.is_admin());

-- =============================================================================
-- Notifications, paramètres, journal d'activité
-- =============================================================================
create policy notifications_select on public.notifications for select to authenticated
  using (user_id = auth.uid());
create policy notifications_update on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_delete on public.notifications for delete to authenticated
  using (user_id = auth.uid());
create policy notifications_insert on public.notifications for insert to authenticated
  with check (public.is_staff());

create policy settings_select on public.settings for select to authenticated using (public.is_staff());
create policy settings_admin_insert on public.settings for insert to authenticated with check (public.is_admin());
create policy settings_admin_update on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

create policy activity_logs_select on public.activity_logs for select to authenticated
  using (
    public.is_admin()
    or (case_id is not null and public.is_case_team(case_id))
    or (public.is_finance() and entity in ('quotations', 'invoices', 'payments', 'expenses'))
  );

-- Privilèges de colonnes et tables en lecture seule
revoke update on public.notifications from anon, authenticated;
grant update (read_at) on public.notifications to authenticated;
revoke insert, update, delete on public.activity_logs from anon, authenticated;
revoke all on public.case_members, public.case_tasks, public.expenses from anon;

-- =============================================================================
-- Storage
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('receipts', 'receipts', false, 10485760, array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Documents : {client_id}/{case_id}/{uuid}-{nom}. La lecture passe par la ligne
-- case_documents correspondante (et donc par sa politique de confidentialité).
create policy "documents: lecture selon confidentialité"
  on storage.objects for select to authenticated
  using (bucket_id = 'documents'
         and exists (select 1 from public.case_documents d where d.storage_path = storage.objects.name));

create policy "documents: dépôt par l'équipe ou le client du dossier"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'documents'
    and public.can_upload_case_file((storage.foldername(name))[1], (storage.foldername(name))[2])
  );

create policy "documents: suppression par le responsable du dossier"
  on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and public.is_case_manager(public.try_uuid((storage.foldername(name))[2])));

-- Justificatifs de dépenses : {auteur}/{uuid}-{nom}
create policy "receipts: lecture comptabilité ou auteur"
  on storage.objects for select to authenticated
  using (bucket_id = 'receipts' and (public.is_finance() or (storage.foldername(name))[1] = auth.uid()::text));
create policy "receipts: dépôt par l'équipe dans son dossier"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'receipts' and public.is_staff() and (storage.foldername(name))[1] = auth.uid()::text);
create policy "receipts: suppression par la comptabilité"
  on storage.objects for delete to authenticated
  using (bucket_id = 'receipts' and public.is_finance());

-- Ressources publiques (logos, visuels)
create policy "public-assets: écriture administrateurs"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'public-assets' and public.is_admin());
create policy "public-assets: modification administrateurs"
  on storage.objects for update to authenticated
  using (bucket_id = 'public-assets' and public.is_admin())
  with check (bucket_id = 'public-assets' and public.is_admin());
create policy "public-assets: suppression administrateurs"
  on storage.objects for delete to authenticated
  using (bucket_id = 'public-assets' and public.is_admin());

-- =============================================================================
-- Outil d'administration : transformer un compte inscrit en compte employé.
-- Exécutable uniquement depuis l'éditeur SQL (postgres) ou avec la clé service_role.
--   select public.promote_to_staff('prenom.nom@exemple.ci', 'juriste', 'Juriste', 'Pôle entreprises');
-- =============================================================================
create or replace function public.promote_to_staff(p_email text, p_role public.app_role, p_job_title text, p_department text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_role = 'client' then
    raise exception 'Rôle invalide pour un employé';
  end if;
  select id into v_id from public.profiles where lower(email) = lower(trim(p_email));
  if v_id is null then
    raise exception 'Aucun compte pour %', p_email;
  end if;
  if exists (select 1 from public.cases k join public.clients c on c.id = k.client_id where c.profile_id = v_id) then
    raise exception 'Ce compte est rattaché à un client ayant des dossiers : créez un compte distinct pour l''employé';
  end if;
  delete from public.clients where profile_id = v_id;
  update public.profiles set role = p_role, status = 'actif' where id = v_id;
  insert into public.employees (profile_id, job_title, department, hire_date)
  values (v_id, p_job_title, p_department, current_date)
  on conflict (profile_id) do update set job_title = excluded.job_title, department = excluded.department, is_active = true;
  return v_id;
end;
$$;
revoke all on function public.promote_to_staff(text, public.app_role, text, text) from public, anon, authenticated;
