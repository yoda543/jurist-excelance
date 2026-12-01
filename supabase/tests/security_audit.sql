-- =============================================================================
-- Audit de sécurité de la base (lecture seule — peut être exécuté sur n'importe quel environnement)
-- Chaque rubrique doit renvoyer 0 ligne (sauf mention). Usage :
--   psql "<connexion>" -f supabase/tests/security_audit.sql
-- =============================================================================
\pset format aligned
\echo '--- 1. Tables du schéma public SANS Row Level Security (attendu : 0)'
select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity;

\echo '--- 2. Tables avec RLS activée mais SANS aucune politique (attendu : 0)'
select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity
   and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname);

\echo '--- 3. Privilèges de l''anonyme sur les tables (attendu : insert leads ; select partners, articles, testimonials)'
select table_name, string_agg(privilege_type, ', ' order by privilege_type) as privileges
  from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'public'
 group by table_name order by 1;

\echo '--- 4. Privilèges de colonnes pour l''anonyme'
select table_name, string_agg(column_name, ', ' order by column_name) as colonnes
  from information_schema.column_privileges where grantee = 'anon' and table_schema = 'public' and privilege_type = 'SELECT'
   and table_name not in (select table_name from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'public' and privilege_type = 'SELECT')
 group by table_name;

\echo '--- 5. Politiques accessibles à l''anonyme (attendu : lecture publiée + insertion de prospect)'
select tablename, policyname, cmd from pg_policies where schemaname = 'public' and 'anon' = any(roles) order by 1, 2;

\echo '--- 6. Fonctions du schéma public exécutables par l''anonyme (attendu : 0)'
select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prokind = 'f' and has_function_privilege('anon', p.oid, 'execute')
   and p.prorettype <> 'trigger'::regtype and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e');

\echo '--- 7. Fonctions SECURITY DEFINER sans search_path verrouillé (attendu : 0)'
select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prosecdef and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
   and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%');

\echo '--- 8. Fonctions sans search_path verrouillé (attendu : 0)'
select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prokind = 'f' and not exists (select 1 from pg_depend d where d.objid = p.oid and d.deptype = 'e')
   and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%');

\echo '--- 9. Vues exposées : mode de sécurité'
select c.relname, coalesce((select option_value from pg_options_to_table(c.reloptions) where option_name = 'security_invoker'), 'false') as security_invoker,
       has_table_privilege('anon', c.oid, 'select') as lisible_par_anon
  from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'v';

\echo '--- 10. Buckets de stockage (documents et justificatifs doivent être privés)'
select id, public, file_size_limit from storage.buckets order by id;

\echo '--- 11. Politiques de stockage accessibles à l''anonyme (attendu : 0)'
select policyname from pg_policies where schemaname = 'storage' and tablename = 'objects' and ('anon' = any(roles) or roles = '{public}');

\echo '--- 12. Politiques « using (true) » ou « with check (true) » (attendu : 0)'
select tablename, policyname from pg_policies where schemaname = 'public' and (qual = 'true' or with_check = 'true');

\echo '--- 13. Extensions installées dans le schéma public (attendu : 0)'
select e.extname from pg_extension e join pg_namespace n on n.oid = e.extnamespace where n.nspname = 'public';
