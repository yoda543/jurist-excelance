-- =============================================================================
-- Tests de l'audit : protection anti-abus des formulaires, droits de l'anonyme,
-- séparation équipe / clients — 23 vérifications.
-- À exécuter sur une base de TEST vide APRÈS les migrations (données fictives
-- supprimées en fin de script). Ne jamais lancer en production.
-- =============================================================================
\set QUIET on
\pset tuples_only on
\pset format unaligned
create or replace function public.t(label text, ok boolean) returns text language sql as $$ select case when ok then 'PASS ' else 'FAIL ' end || label $$;
create or replace function public.expect_error(label text, stmt text) returns text language plpgsql as $$
begin execute stmt; return 'FAIL (aucune erreur) ' || label;
exception when others then return 'PASS ' || label || '  [' || left(sqlerrm, 60) || ']'; end $$;
grant execute on function public.t(text, boolean), public.expect_error(text, text) to anon, authenticated;
grant usage on schema public to anon, authenticated;
reset role; reset request.jwt.claim.sub;

-- Jeu de données fictif (domaine .test, réservé et jamais routable)
insert into auth.users (id, email, raw_user_meta_data, raw_app_meta_data) values
 ('aaaaaaaa-0000-0000-0000-000000000001', 'admin@audit.test', '{}', '{"role":"admin"}'),
 ('aaaaaaaa-0000-0000-0000-000000000002', 'client@audit.test', '{"first_name":"Test","last_name":"Client"}', '{}')
on conflict do nothing;
insert into partners (name, is_published) values ('Partenaire publié AUDIT', true), ('Partenaire masqué AUDIT', false);
insert into articles (title, slug, status, published_at) values ('Article publié AUDIT', 'audit-publie', 'publie', now() - interval '1 day'), ('Brouillon AUDIT', 'audit-brouillon', 'brouillon', null);

-- ---------- Visiteur anonyme ----------
set role anon;
insert into leads (full_name, email, message, request_type, entity, service_category) values ('Visiteur Test', 'visiteur@audit.test', 'Je souhaite un devis pour une prestation.', 'devis', 'juris_excellence', 'assistance_administrative');
select t('anonyme : une demande valide est enregistrée', true);
select expect_error('anonyme : demande pré-qualifiée refusée (statut)', $$insert into leads (full_name, email, message, status) values ('X Y', 'x1@audit.test', 'message suffisamment long', 'converti')$$);
select expect_error('anonyme : demande affectée refusée', $$insert into leads (full_name, email, message, assigned_to) values ('X Y', 'x2@audit.test', 'message suffisamment long', 'aaaaaaaa-0000-0000-0000-000000000001')$$);
select expect_error('anonyme : fausse source « espace_client » refusée', $$insert into leads (full_name, email, message, source, client_id) values ('X Y', 'x3@audit.test', 'message suffisamment long', 'espace_client', gen_random_uuid())$$);
select expect_error('anonyme : demande digitale hors BIG ITI refusée (contrainte)', $$insert into leads (full_name, email, message, service_category, entity) values ('X Y', 'x4@audit.test', 'message suffisamment long', 'solutions_digitales', 'juris_excellence')$$);
select expect_error('anonyme : e-mail invalide refusé', $$insert into leads (full_name, email, message) values ('X Y', 'pas-un-email', 'message suffisamment long')$$);
select expect_error('anonyme : message trop court refusé', $$insert into leads (full_name, email, message) values ('X Y', 'x5@audit.test', 'court')$$);

-- Anti-abus
select expect_error('doublon identique (même e-mail + même message) refusé', $$insert into leads (full_name, email, message) values ('Visiteur Test', 'visiteur@audit.test', 'Je souhaite un devis pour une prestation.')$$);
insert into leads (full_name, email, message) values ('Visiteur Test', 'visiteur@audit.test', 'Deuxième demande, autre sujet : RH.');
insert into leads (full_name, email, message) values ('Visiteur Test', 'visiteur@audit.test', 'Troisième demande, autre sujet : coaching.');
select expect_error('limite par e-mail : 4e demande en 1 h refusée', $$insert into leads (full_name, email, message) values ('Visiteur Test', 'visiteur@audit.test', 'Quatrième demande, autre sujet : prêt.')$$);
insert into leads (full_name, email, message) values ('Autre Visiteur', 'autre@audit.test', 'Une demande venant d''une autre adresse e-mail.');
select t('limite par e-mail : une autre adresse reste acceptée', true);

-- Aucune lecture, modification ni suppression
select expect_error('anonyme : lecture des demandes refusée', $$select count(*) from leads$$);
select expect_error('anonyme : lecture des clients refusée', $$select count(*) from clients$$);
select expect_error('anonyme : lecture des dossiers refusée', $$select count(*) from cases$$);
select expect_error('anonyme : lecture des factures refusée', $$select count(*) from invoices$$);
select expect_error('anonyme : lecture du journal refusée', $$select count(*) from activity_logs$$);
select expect_error('anonyme : suppression de demandes refusée', $$delete from leads$$);
select expect_error('anonyme : fonction interne is_staff() non appelable', $$select public.is_staff()$$);
select expect_error('anonyme : fonction promote_to_staff() non appelable', $$select public.promote_to_staff('client@audit.test', 'admin', 'x')$$);
select t('anonyme : voit uniquement les partenaires publiés', (select count(*) from partners where name like '%AUDIT') = 1);
select t('anonyme : voit uniquement les articles publiés', (select count(*) from articles where title like '%AUDIT') = 1);

-- ---------- Équipe : non limitée ----------
reset role;
set role authenticated; set request.jwt.claim.sub = 'aaaaaaaa-0000-0000-0000-000000000001';
insert into leads (full_name, email, message) select 'Saisie Équipe', 'visiteur@audit.test', 'Saisie manuelle numéro ' || g from generate_series(1, 6) g;
select t('équipe : saisie de 6 demandes pour un même e-mail autorisée', (select count(*) from leads where message like 'Saisie manuelle%') = 6);

-- ---------- Saturation globale (≥ 100 demandes en 10 min) ----------
reset role; reset request.jwt.claim.sub;
insert into leads (full_name, email, message) select 'Flood', 'flood' || g || '@audit.test', 'Message de saturation numéro ' || g from generate_series(1, 100) g;
set role anon;
select expect_error('saturation globale : nouvelle demande refusée', $$insert into leads (full_name, email, message) values ('Nouveau', 'nouveau@audit.test', 'Une demande pendant la saturation du service.')$$);
reset role;

-- ---------- Nettoyage des données de test ----------
delete from leads where email like '%@audit.test';
delete from partners where name like '%AUDIT';
delete from articles where title like '%AUDIT';
delete from auth.users where email like '%@audit.test';
select t('nettoyage : aucune donnée de test restante', not exists (select 1 from leads where email like '%@audit.test') and not exists (select 1 from profiles where email like '%@audit.test'));
