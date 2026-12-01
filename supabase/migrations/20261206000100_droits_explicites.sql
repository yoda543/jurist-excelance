-- =============================================================================
-- Migration 012 : droits (GRANT) explicites
--
-- Pourquoi : jusqu'ici les migrations s'appuyaient sur les « privilèges par
-- défaut » que Supabase accordait automatiquement à anon / authenticated /
-- service_role sur tout nouvel objet du schéma public. Supabase supprime ce
-- comportement automatique : sans cette migration, un projet créé avec le
-- nouveau défaut renverrait « permission denied for table … » partout.
--
-- Cette migration rend les droits explicites et les resserre :
--   - authenticated : uniquement ce que les politiques RLS exploitent
--     (plus de TRUNCATE / REFERENCES / TRIGGER, qui contournent ou dépassent RLS) ;
--   - anon : inchangé par rapport à la migration 011 (ré-affirmé) ;
--   - service_role : tous les droits (usage serveur uniquement).
-- Elle est idempotente : on peut la rejouer sans effet de bord.
-- RLS reste le garde-fou ; les GRANT ne font que rendre les tables atteignables.
-- =============================================================================

-- 1. Remise à zéro pour authenticated et anon (puis réattribution ci-dessous)
revoke all on all tables in schema public from authenticated, anon;
revoke all on all sequences in schema public from authenticated, anon;

-- 2. authenticated : lecture / écriture, filtrées par RLS
grant select, insert, update, delete on
  public.appointments, public.articles, public.case_documents, public.case_members,
  public.case_tasks, public.case_updates, public.cases, public.clients,
  public.employees, public.expenses, public.finance_operations,
  public.invoice_items, public.invoices, public.leads, public.partners,
  public.payments, public.profiles, public.quotation_items, public.quotations,
  public.settings, public.testimonials
  to authenticated;

-- Journal d'activité : lecture seule (écrit par triggers SECURITY DEFINER)
grant select on public.activity_logs to authenticated;

-- Notifications : lire, supprimer, marquer comme lue (colonne read_at uniquement)
grant select, delete on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Vues espace client : lecture seule
grant select on public.client_cases, public.client_requests to authenticated;

-- 3. anon : strictement ce que le site public exige (cf. migration 011)
grant insert on public.leads to anon;
grant select on public.partners, public.articles to anon;
grant select (id, author_name, author_title, content, is_published, sort_order)
  on public.testimonials to anon;

-- 4. service_role : accès complet (clé secrète, serveur uniquement)
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

-- 5. Séquences utilisées par les triggers d'attribution de numéros
--    (références dossier, factures, devis, dépenses)
grant usage, select on all sequences in schema public to authenticated;

-- 6. Fonctions : EXECUTE explicite. Les fonctions-assistantes utilisées par les
--    politiques RLS et les actions client sont déjà accordées à authenticated
--    dans leurs migrations ; on le ré-affirme ici pour les projets où le
--    défaut de la plateforme a changé.
grant execute on all functions in schema public to service_role;
