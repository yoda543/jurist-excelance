-- =============================================================================
-- Migration 004 : site public
--   - type de demande et préférences de rendez-vous sur les prospects
--   - témoignages clients (publiés uniquement avec consentement)
-- =============================================================================

create type public.request_type as enum ('information', 'accompagnement', 'rendez_vous');

alter table public.prospects
  add column request_type public.request_type not null default 'information',
  add column preferred_date date,
  add column preferred_mode public.appointment_mode;

-- Témoignages ------------------------------------------------------------------
-- Un témoignage ne peut être publié que si le consentement écrit de son auteur
-- a été recueilli (contrainte en base).
create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 2 and 120),
  author_title text check (char_length(author_title) <= 160),
  client_id uuid references public.clients (id) on delete set null,
  content text not null check (char_length(content) between 20 and 1200),
  consent_obtained_at timestamptz,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint testimonials_consent_chk check (not is_published or consent_obtained_at is not null)
);
create trigger testimonials_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

create policy testimonials_public_select on public.testimonials for select to anon, authenticated
  using (is_published or public.is_staff());
create policy testimonials_admin_write on public.testimonials for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Le public ne doit pas voir le lien éventuel vers une fiche client
revoke select on public.testimonials from anon;
grant select (id, author_name, author_title, content, is_published, sort_order) on public.testimonials to anon;

-- Notification enrichie pour les demandes de rendez-vous du site
create or replace function public.on_prospect_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_admins(
    case new.request_type
      when 'rendez_vous' then 'Nouvelle demande de rendez-vous (site)'
      when 'accompagnement' then 'Nouvelle demande d''accompagnement'
      else 'Nouvelle demande de contact'
    end,
    new.full_name || coalesce(' — ' || new.service_interest, ''),
    '/administration/prospects'
  );
  return new;
end;
$$;
