-- =============================================================================
-- Migration 009 : catalogue commercial et entités du groupe LBF DISTRIBUTION
--   - leads : entité (JURIS-EXCELLENCE / BIG ITI), catégorie, sous-catégorie BIG ITI
--   - cases : nouveaux types de prestation (les anciennes valeurs restent acceptées)
-- =============================================================================

alter table public.leads
  add column entity text not null default 'juris_excellence'
    check (entity in ('juris_excellence', 'big_iti')),
  add column service_category text
    check (service_category in (
      'assistance_administrative', 'mise_en_relation', 'pret_bancaire', 'coaching',
      'solutions_digitales', 'ressources_humaines', 'abonnement_mensuel', 'prestation_carte')),
  add column big_iti_subcategory text
    check (big_iti_subcategory in (
      'intelligence_artificielle', 'automatisation', 'cybersecurite', 'developpement',
      'marketing_digital', 'data_bi', 'materiel_infrastructures', 'robotique_iot', 'formation', 'autre')),
  -- Cohérence : les demandes technologiques relèvent de BIG ITI, et seulement elles
  add constraint leads_entity_category_chk check (
    service_category is null
    or (service_category = 'solutions_digitales') = (entity = 'big_iti')
  ),
  add constraint leads_big_iti_sub_chk check (big_iti_subcategory is null or entity = 'big_iti');

comment on column public.leads.entity is 'Entité du groupe destinataire de la demande';
comment on column public.leads.service_category is 'Rubrique du catalogue choisie par le demandeur';
comment on column public.leads.big_iti_subcategory is 'Domaine BIG ITI (si entity = big_iti)';
create index leads_entity_category_idx on public.leads (entity, service_category, created_at desc);

-- Types de prestation des dossiers : catalogue actuel + anciennes valeurs
alter table public.cases drop constraint if exists cases_service_type_check;
alter table public.cases add constraint cases_service_type_check check (service_type in (
  'assistance-administrative', 'mise-en-relation', 'dossiers-pret-bancaire', 'coaching-developpement',
  'solutions-informatiques-digitales', 'ressources-humaines', 'abonnement-mensuel', 'prestation-a-la-carte',
  -- anciennes valeurs, conservées pour les dossiers existants
  'creation-entreprise', 'gestion-documentaire', 'dossiers-financement',
  'negociation-reglement-amiable', 'suivi-administratif',
  'autre'));

-- Notification : préciser l'entité et le type de demande
create or replace function public.on_lead_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.notify_admins(
    case when new.entity = 'big_iti' then '[BIG ITI] ' else '' end ||
    case new.request_type::text
      when 'rendez_vous' then 'Nouvelle demande de rendez-vous'
      when 'devis' then 'Nouvelle demande de devis'
      when 'accompagnement' then 'Nouvelle demande d''accompagnement'
      else 'Nouvelle demande de contact'
    end,
    new.full_name || coalesce(' — ' || new.service_interest, ''),
    '/administration/prospects'
  );
  return new;
end;
$$;
