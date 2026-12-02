-- =============================================================================
-- Migration 013 : attribution des dossiers / tâches et suivi de la charge
--   - seuls les administrateurs (admin, super_admin) attribuent ou réattribuent ;
--     un employé peut seulement créer un dossier / une tâche pour lui-même
--   - historique de chaque attribution (qui, à qui, quand, par qui)
--   - (la notification du nouveau responsable existe déjà : trigger on_assignment)
--   - vue de charge par employé, lisible par la direction et la comptabilité
-- =============================================================================

-- 1. Historique des attributions
create table public.assignment_history (
  id bigint generated always as identity primary key,
  entity text not null check (entity in ('dossier', 'tache')),
  entity_id uuid not null,
  case_id uuid references public.cases (id) on delete cascade,
  from_user uuid references public.profiles (id) on delete set null,
  to_user uuid references public.profiles (id) on delete set null,
  changed_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index assignment_history_case_idx on public.assignment_history (case_id, created_at desc);
create index assignment_history_to_idx on public.assignment_history (to_user, created_at desc);
comment on table public.assignment_history is 'Journal des attributions de dossiers et de tâches (écrit par trigger uniquement)';

alter table public.assignment_history enable row level security;
create policy assignment_history_select on public.assignment_history for select to authenticated
  using (public.is_finance() or from_user = auth.uid() or to_user = auth.uid());

revoke all on public.assignment_history from anon, authenticated;
grant select on public.assignment_history to authenticated;
grant all on public.assignment_history to service_role;
grant usage, select on sequence public.assignment_history_id_seq to service_role;

-- 2. Garde : seul un administrateur attribue
create or replace function public.guard_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if new.assigned_to is not null and new.assigned_to is distinct from auth.uid() then
      raise exception 'Seul un administrateur peut attribuer à un autre employé' using errcode = '42501';
    end if;
  elsif new.assigned_to is distinct from old.assigned_to then
    raise exception 'Seul un administrateur peut attribuer ou réattribuer' using errcode = '42501';
  end if;
  return new;
end;
$$;

-- 3. Journal des attributions (la notification du responsable est déjà assurée par on_assignment)
create or replace function public.log_assignment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_is_case boolean := tg_table_name = 'cases';
begin
  if tg_op = 'UPDATE' and new.assigned_to is not distinct from old.assigned_to then
    return new;
  end if;
  if tg_op = 'INSERT' and new.assigned_to is null then
    return new;
  end if;

  insert into public.assignment_history (entity, entity_id, case_id, from_user, to_user, changed_by)
  values (case when v_is_case then 'dossier' else 'tache' end,
          new.id,
          case when v_is_case then new.id else (to_jsonb(new) ->> 'case_id')::uuid end,
          case when tg_op = 'UPDATE' then old.assigned_to end,
          new.assigned_to,
          auth.uid());

  return new;
end;
$$;

create trigger cases_guard_assignment before insert or update on public.cases
  for each row execute function public.guard_assignment();
create trigger case_tasks_guard_assignment before insert or update on public.case_tasks
  for each row execute function public.guard_assignment();
create trigger cases_log_assignment after insert or update on public.cases
  for each row execute function public.log_assignment();
create trigger case_tasks_log_assignment after insert or update on public.case_tasks
  for each row execute function public.log_assignment();

-- 4. Charge par employé (direction et comptabilité uniquement)
create view public.staff_workload
with (security_barrier = true)
as
  select p.id as profile_id, p.first_name, p.last_name, p.email, p.role,
         e.job_title, e.department,
         (select count(*) from public.cases k where k.assigned_to = p.id
            and k.status in ('ouvert', 'en_cours', 'en_attente'))::int as open_cases,
         (select count(*) from public.cases k where k.assigned_to = p.id
            and k.status in ('ouvert', 'en_cours', 'en_attente') and k.due_date < current_date)::int as late_cases,
         (select count(*) from public.case_tasks t where t.assigned_to = p.id
            and t.status in ('a_faire', 'en_cours'))::int as open_tasks,
         (select count(*) from public.case_tasks t where t.assigned_to = p.id
            and t.status in ('a_faire', 'en_cours') and t.due_date < current_date)::int as late_tasks,
         (select count(*) from public.case_tasks t where t.assigned_to = p.id
            and t.status = 'terminee')::int as done_tasks
    from public.profiles p
    left join public.employees e on e.profile_id = p.id
   where p.role <> 'client' and p.status = 'actif' and public.is_finance();

revoke all on public.staff_workload from anon, authenticated;
grant select on public.staff_workload to authenticated;
grant all on public.staff_workload to service_role;

-- 5. Fonctions appelées par l'application serveur (clé secrète)
grant execute on all functions in schema public to service_role;
