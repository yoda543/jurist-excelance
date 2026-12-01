-- =============================================================================
-- Migration 011 : durcissement issu de l'audit de sécurité
--   1. protection anti-abus des formulaires, au niveau de la base (contourne-proof)
--   2. l'anonyme perd tout accès hors lecture publique + dépôt d'une demande
--   3. verrouillage du search_path de toutes les fonctions
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Anti-abus sur les demandes (leads)
-- La clé publique de Supabase permet d'appeler l'API sans passer par le site :
-- les limites doivent donc vivre en base. Appliquées aux visiteurs anonymes et
-- aux clients connectés, jamais à l'équipe ni aux opérations d'administration.
-- -----------------------------------------------------------------------------
create index if not exists leads_created_idx on public.leads (created_at desc);
create index if not exists leads_email_created_idx on public.leads (lower(email), created_at desc);

create or replace function public.leads_abuse_guard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text := coalesce(current_setting('role', true), 'none');
  v_max_email integer := case when new.source = 'espace_client' then 10 else 3 end;
begin
  -- Éditeur SQL, clé service_role, migrations : non limités
  if v_role not in ('anon', 'authenticated') then
    return new;
  end if;
  -- Équipe connectée : non limitée
  if v_role = 'authenticated' and public.is_staff() then
    return new;
  end if;

  if exists (select 1 from public.leads l
              where lower(l.email) = lower(new.email) and l.message = new.message
                and l.created_at > now() - interval '24 hours') then
    raise exception 'Cette demande a déjà été enregistrée. Nous reviendrons vers vous rapidement.'
      using errcode = 'P0001', hint = 'duplicate_request';
  end if;

  if (select count(*) from public.leads l
       where lower(l.email) = lower(new.email) and l.created_at > now() - interval '1 hour') >= v_max_email then
    raise exception 'Vous avez envoyé plusieurs demandes récemment. Merci de patienter avant d''en envoyer une nouvelle.'
      using errcode = 'P0001', hint = 'rate_limit_email';
  end if;

  if (select count(*) from public.leads l where l.created_at > now() - interval '10 minutes') >= 100 then
    raise exception 'Le service est momentanément saturé. Veuillez réessayer dans quelques minutes.'
      using errcode = 'P0001', hint = 'rate_limit_global';
  end if;

  return new;
end;
$$;
revoke all on function public.leads_abuse_guard() from public, anon, authenticated;

create trigger leads_abuse_guard before insert on public.leads
  for each row execute function public.leads_abuse_guard();

-- -----------------------------------------------------------------------------
-- 2. Politiques distinctes pour l'anonyme (plus besoin de fonctions d'aide)
-- -----------------------------------------------------------------------------
drop policy if exists partners_select on public.partners;
create policy partners_select_public on public.partners for select to anon using (is_published);
create policy partners_select_auth on public.partners for select to authenticated using (is_published or public.is_staff());

drop policy if exists articles_select on public.articles;
create policy articles_select_public on public.articles for select to anon
  using (status = 'publie' and published_at <= now());
create policy articles_select_auth on public.articles for select to authenticated
  using ((status = 'publie' and published_at <= now()) or public.is_staff());

drop policy if exists testimonials_select on public.testimonials;
create policy testimonials_select_public on public.testimonials for select to anon using (is_published);
create policy testimonials_select_auth on public.testimonials for select to authenticated using (is_published or public.is_admin());

drop policy if exists leads_public_insert on public.leads;
create policy leads_insert_anon on public.leads for insert to anon
  with check (
    status = 'nouveau' and assigned_to is null and converted_client_id is null
    and converted_at is null and notes is null
    and source = 'site_contact' and client_id is null
  );
create policy leads_insert_auth on public.leads for insert to authenticated
  with check (
    status = 'nouveau' and assigned_to is null and converted_client_id is null
    and converted_at is null and notes is null
    and (
      (source = 'site_contact' and client_id is null)
      or (source = 'espace_client' and client_id is not null and client_id = public.current_client_id())
    )
  );

-- -----------------------------------------------------------------------------
-- 3. Privilèges de l'anonyme : strict nécessaire
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke execute on all functions in schema public from public, anon;

grant insert on public.leads to anon;
grant select on public.partners, public.articles to anon;
grant select (id, author_name, author_title, content, is_published, sort_order) on public.testimonials to anon;

-- try_uuid est utilisée par les politiques de stockage (utilisateurs connectés)
grant execute on function public.try_uuid(text) to authenticated;

-- Les futurs objets du schéma public ne sont pas accessibles à l'anonyme par défaut
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from anon;

-- -----------------------------------------------------------------------------
-- 4. search_path verrouillé sur toutes les fonctions du schéma public
-- (protège contre le détournement par un schéma malveillant)
-- -----------------------------------------------------------------------------
do $$
declare
  r record;
begin
  for r in
    select p.oid::regprocedure as sig
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prokind = 'f'
       and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
       and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')
  loop
    execute format('alter function %s set search_path = ''''', r.sig);
  end loop;
end $$;
