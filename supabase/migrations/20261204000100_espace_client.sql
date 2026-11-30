-- =============================================================================
-- Migration 010 : Espace client
--   - demandes envoyées depuis l'espace client (leads.client_id + vue client_requests)
--   - réponse du client à un devis (accepter / refuser)
--   - annulation d'un rendez-vous par le client
--   - notification de l'équipe lors d'un dépôt de document par le client
-- Toutes les actions client passent par des fonctions contrôlées : aucune
-- donnée interne (notes, affectations, observations) ne lui est exposée.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Demandes depuis l'espace client
-- -----------------------------------------------------------------------------
alter table public.leads
  add column client_id uuid references public.clients (id) on delete set null;
create index leads_client_idx on public.leads (client_id, created_at desc);
comment on column public.leads.client_id is 'Client connecté à l''origine de la demande (espace client)';

drop policy if exists leads_public_insert on public.leads;
create policy leads_public_insert on public.leads for insert to anon, authenticated
  with check (
    status = 'nouveau'
    and assigned_to is null and converted_client_id is null and converted_at is null and notes is null
    and (
      (source = 'site_contact' and client_id is null)
      or (source = 'espace_client' and client_id is not null and client_id = public.current_client_id())
    )
  );

-- Vue client : ses demandes, sans notes internes ni affectation
create view public.client_requests
with (security_barrier = true)
as
  select l.id, l.request_type, l.entity, l.service_category, l.big_iti_subcategory,
         l.service_interest, l.message, l.preferred_date, l.preferred_mode, l.status, l.created_at
    from public.leads l
   where l.client_id is not null and l.client_id = public.current_client_id();
revoke all on public.client_requests from anon;
grant select on public.client_requests to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Réponse du client à un devis envoyé
-- -----------------------------------------------------------------------------
create or replace function public.respond_to_quotation(p_quotation uuid, p_accept boolean)
returns public.quotation_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  q record;
  v_status public.quotation_status;
begin
  select id, number, client_id, case_id, status, valid_until, created_by into q
    from public.quotations where id = p_quotation for update;

  if q.id is null or q.client_id is distinct from public.current_client_id() then
    raise exception 'Devis introuvable' using errcode = '42501';
  end if;
  if q.status <> 'envoye' then
    raise exception 'Ce devis n''est plus en attente de réponse' using errcode = '23514';
  end if;
  if q.valid_until is not null and q.valid_until < current_date then
    update public.quotations set status = 'expire' where id = q.id;
    raise exception 'Ce devis a expiré : contactez-nous pour le renouveler' using errcode = '23514';
  end if;

  v_status := case when p_accept then 'accepte' else 'refuse' end;
  update public.quotations set status = v_status where id = q.id;

  -- Notification : auteur du devis, sinon administrateurs
  if q.created_by is not null then
    insert into public.notifications (user_id, title, body, link)
    values (q.created_by, 'Devis ' || case when p_accept then 'accepté' else 'refusé' end || ' par le client',
            q.number, '/administration/devis');
  else
    perform public.notify_admins('Devis ' || case when p_accept then 'accepté' else 'refusé' end || ' par le client',
                                 q.number, '/administration/devis');
  end if;
  return v_status;
end;
$$;
revoke all on function public.respond_to_quotation(uuid, boolean) from public, anon;
grant execute on function public.respond_to_quotation(uuid, boolean) to authenticated;

-- -----------------------------------------------------------------------------
-- 3. Annulation d'un rendez-vous par le client
-- -----------------------------------------------------------------------------
create or replace function public.cancel_my_appointment(p_appointment uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  a record;
begin
  select id, client_id, staff_id, subject, status, scheduled_at, notes into a
    from public.appointments where id = p_appointment for update;

  if a.id is null or a.client_id is distinct from public.current_client_id() then
    raise exception 'Rendez-vous introuvable' using errcode = '42501';
  end if;
  if a.status not in ('demande', 'confirme') then
    raise exception 'Ce rendez-vous ne peut plus être annulé' using errcode = '23514';
  end if;
  if a.scheduled_at <= now() then
    raise exception 'Ce rendez-vous est déjà passé' using errcode = '23514';
  end if;

  update public.appointments
     set status = 'annule',
         notes = left(concat_ws(E'\n', a.notes, 'Annulé par le client' || coalesce(' : ' || nullif(trim(p_reason), ''), '')), 2000)
   where id = a.id;

  if a.staff_id is not null then
    insert into public.notifications (user_id, title, body, link)
    values (a.staff_id, 'Rendez-vous annulé par le client', a.subject, '/administration/rendez-vous');
  else
    perform public.notify_admins('Rendez-vous annulé par le client', a.subject, '/administration/rendez-vous');
  end if;
end;
$$;
revoke all on function public.cancel_my_appointment(uuid, text) from public, anon;
grant execute on function public.cancel_my_appointment(uuid, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 4. Dépôt de document par le client : notifier le responsable du dossier
-- -----------------------------------------------------------------------------
create or replace function public.on_client_document_upload()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_resp uuid;
  v_ref text;
begin
  if not exists (select 1 from public.profiles p where p.id = new.uploaded_by and p.role = 'client') then
    return new;
  end if;
  select assigned_to, reference into v_resp, v_ref from public.cases where id = new.case_id;
  if v_resp is not null then
    insert into public.notifications (user_id, title, body, link)
    values (v_resp, 'Nouveau document déposé par le client', v_ref || ' — ' || new.name, '/administration/dossiers');
  else
    perform public.notify_admins('Nouveau document déposé par le client', v_ref || ' — ' || new.name, '/administration/dossiers');
  end if;
  return new;
end;
$$;
create trigger case_documents_client_upload after insert on public.case_documents
  for each row execute function public.on_client_document_upload();

-- Le client ne peut déposer qu'avec un nom et une taille cohérents
alter table public.case_documents
  add constraint case_documents_size_chk check (size_bytes is null or size_bytes <= 26214400);
