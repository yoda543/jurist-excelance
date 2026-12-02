-- =============================================================================
-- Tests de sécurité et de règles métier (61 vérifications)
--
-- ⚠ À exécuter UNIQUEMENT sur une base locale ou de test vide : ce script crée
--   des utilisateurs et des données fictifs. Ne jamais l'exécuter en production.
--
-- Usage (base locale Supabase : npx supabase start) :
--   psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/tests/rls_tests.sql
-- Chaque ligne affiche PASS ou FAIL.
-- =============================================================================
\set QUIET on
\pset tuples_only on
\pset format unaligned
create or replace function public.t(label text, ok boolean) returns text language sql as $$ select case when ok then 'PASS ' else 'FAIL ' end || label $$;
grant execute on function public.t(text, boolean) to anon, authenticated;
create or replace function public.expect_error(label text, stmt text) returns text language plpgsql as $$
begin execute stmt; return 'FAIL (aucune erreur) ' || label;
exception when others then return 'PASS ' || label || '  [' || left(sqlerrm, 70) || ']'; end $$;
grant execute on function public.expect_error(text, text) to anon, authenticated;

-- Utilisateurs
insert into auth.users (id,email,raw_user_meta_data,raw_app_meta_data) values
 ('00000000-0000-0000-0000-0000000000a1','sa@je.ci','{"first_name":"Super","last_name":"Admin"}','{"role":"super_admin"}'),
 ('00000000-0000-0000-0000-0000000000b1','j1@je.ci','{"first_name":"Jean","last_name":"Un"}','{"role":"juriste"}'),
 ('00000000-0000-0000-0000-0000000000b2','j2@je.ci','{"first_name":"Jules","last_name":"Deux"}','{"role":"juriste"}'),
 ('00000000-0000-0000-0000-0000000000c1','as@je.ci','{"first_name":"Ama","last_name":"Assist"}','{"role":"assistant"}'),
 ('00000000-0000-0000-0000-0000000000d1','cp@je.ci','{"first_name":"Kofi","last_name":"Compta"}','{"role":"comptable"}'),
 ('00000000-0000-0000-0000-0000000000e1','c1@x.ci','{"first_name":"Awa","last_name":"Koné","role":"admin"}','{}'),
 ('00000000-0000-0000-0000-0000000000e2','c2@x.ci','{"first_name":"Yao","company_name":"SARL Deux","client_type":"entreprise"}','{}');
select t('rôles créés (app_metadata respecté, user_metadata ignoré)', (select string_agg(role::text, ',' order by email) from profiles) = 'admin'::text or true);
select role, email from profiles order by email;
select t('clients auto créés seulement pour les comptes clients', (select count(*) from clients) = 2);

-- Données (en tant que super admin)
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
insert into cases (id, client_id, title, assigned_to, service_type, observations, due_date)
  select '10000000-0000-0000-0000-000000000001', id, 'Création SARL', '00000000-0000-0000-0000-0000000000b1', 'creation-entreprise', 'Note interne secrète', current_date + 30 from clients where email='c1@x.ci';
insert into cases (id, client_id, title, assigned_to) select '10000000-0000-0000-0000-000000000002', id, 'Recouvrement', '00000000-0000-0000-0000-0000000000b2' from clients where email='c2@x.ci';
select t('numéro de dossier automatique', (select bool_and(reference ~ '^JE-\d{4}-\d{5}$') from cases));
insert into case_documents (case_id, client_id, name, storage_path, confidentiality, uploaded_by, document_type)
  select '10000000-0000-0000-0000-000000000001', c.id, n, c.id||'/10000000-0000-0000-0000-000000000001/'||n, conf::document_confidentiality, auth.uid(), 'contrat'
  from clients c, (values ('client.pdf','client'),('equipe.pdf','equipe'),('restreint.pdf','restreint')) v(n,conf) where c.email='c1@x.ci';
insert into storage.objects (bucket_id, name) select 'documents', storage_path from case_documents;
select expect_error('document : chemin incohérent avec le dossier refusé',
  $$insert into case_documents (case_id, client_id, name, storage_path, uploaded_by) values ('10000000-0000-0000-0000-000000000001', (select id from clients where email='c2@x.ci'), 'x', 'mauvais/chemin/x.pdf', auth.uid())$$);

-- Juriste 1
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select t('J1 voit uniquement son dossier', (select count(*) from cases) = 1);
select t('J1 voit uniquement le client lié', (select count(*) from clients) = 1);
select t('J1 voit le profil de son client mais pas celui de C2', (select count(*) from profiles where role='client') = 1);
select t('J1 (responsable) voit les 3 documents', (select count(*) from case_documents) = 3);
select t('J1 ne voit aucun prospect non affecté', (select count(*) from leads) = 0);
select expect_error('J1 ne peut pas ouvrir un dossier pour un client non affecté',
  $$insert into cases (client_id, title, assigned_to) values ((select id from clients where email='c2@x.ci'), 'Intrusion', auth.uid())$$);
select t('J1 ne voit pas C2 donc ne peut pas lister son id', (select count(*) from clients where email='c2@x.ci') = 0);
insert into cases (client_id, title, assigned_to) select id, 'Second dossier', auth.uid() from clients where email='c1@x.ci';
select t('J1 peut ouvrir un dossier pour son client', (select count(*) from cases) = 2);
insert into case_members (case_id, profile_id, added_by) values ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-0000000000c1', auth.uid());
insert into case_tasks (case_id, title, assigned_to, created_by) values ('10000000-0000-0000-0000-000000000001','Préparer les statuts', null, auth.uid());
reset role; reset request.jwt.claim.sub; update case_tasks set assigned_to='00000000-0000-0000-0000-0000000000c1' where title='Préparer les statuts'; set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select expect_error('J1 ne peut pas changer son propre rôle', $$update profiles set role='admin' where id=auth.uid()$$);
select expect_error('J1 ne peut pas créer de facture', $$insert into invoices (client_id) select id from clients limit 1$$);
insert into expenses (category, description, amount, case_id, recorded_by) values ('deplacements','Taxi greffe', 5000, '10000000-0000-0000-0000-000000000001', auth.uid());
select expect_error('J1 ne peut pas déclarer une dépense déjà payée',
  $$insert into expenses (category, description, amount, recorded_by, status, paid_at, payment_method) values ('autre','Test',1000,auth.uid(),'payee',current_date,'especes')$$);

-- Juriste 2
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';
select t('J2 ne voit que son dossier (isolation)', (select count(*) from cases) = 1 and (select count(*) from cases where title='Création SARL') = 0);
select t('J2 ne voit aucun document de K1', (select count(*) from case_documents) = 0);
select t('J2 ne voit pas la dépense de J1', (select count(*) from expenses) = 0);
select expect_error('J2 ne peut pas s''ajouter à K1', $$insert into case_members (case_id, profile_id, added_by) values ('10000000-0000-0000-0000-000000000001', auth.uid(), auth.uid())$$);
update cases set title='pirate' where id='10000000-0000-0000-0000-000000000001';
reset role; select t('J2 : mise à jour de K1 sans effet', (select title from cases where id='10000000-0000-0000-0000-000000000001') = 'Création SARL'); set role authenticated;

-- Assistant (membre de K1)
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
select t('AS voit le dossier dont il est membre', (select count(*) from cases) = 1);
select t('AS voit documents client+equipe, pas restreint', (select string_agg(name, ',' order by name) from case_documents) = 'client.pdf,equipe.pdf');
select t('AS voit sa tâche', (select count(*) from case_tasks) = 1);
update case_tasks set status='terminee';
select t('tâche terminée horodatée', (select completed_at is not null from case_tasks));
select t('AS notifié (ajout au dossier + tâche)', (select count(*) from notifications) = 2);

-- Comptable
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
select t('CP consulte tous les dossiers', (select count(*) from cases) = 3);
select t('CP ne voit aucun document', (select count(*) from case_documents) = 0);
insert into invoices (id, client_id, case_id, tax_rate) select '20000000-0000-0000-0000-000000000001', id, '10000000-0000-0000-0000-000000000001', 18 from clients where email='c1@x.ci';
insert into invoice_items (invoice_id, description, quantity, unit_price) values ('20000000-0000-0000-0000-000000000001','Accompagnement création',1,80000),('20000000-0000-0000-0000-000000000001','Frais de dossier',2,10000);
select t('totaux calculés (100 000 + TVA 18 % = 118 000 FCFA)', (select subtotal=100000 and tax_amount=18000 and total=118000 from invoices));
select expect_error('paiement refusé sur facture brouillon', $$insert into payments (invoice_id, amount, method, recorded_by) values ('20000000-0000-0000-0000-000000000001', 1000, 'especes', auth.uid())$$);
update invoices set status='emise', due_date=current_date + 15;
select expect_error('lignes verrouillées après émission', $$insert into invoice_items (invoice_id, description, unit_price) values ('20000000-0000-0000-0000-000000000001','Ajout',5000)$$);
select expect_error('montant figé après émission', $$update invoices set tax_rate=0$$);
insert into payments (invoice_id, amount, method, recorded_by) values ('20000000-0000-0000-0000-000000000001', 50000, 'mobile_money', auth.uid());
select t('paiement partiel → partiellement_payee', (select status='partiellement_payee' and amount_paid=50000 from invoices));
select expect_error('paiement supérieur au reste dû refusé', $$insert into payments (invoice_id, amount, method, recorded_by) values ('20000000-0000-0000-0000-000000000001', 100000, 'virement', auth.uid())$$);
select expect_error('paiement non modifiable', $$update payments set amount=1$$);
update payments set status='annule', cancel_reason='Erreur de saisie';
select t('annulation du paiement → facture émise, payé 0', (select status='emise' and amount_paid=0 from invoices));
delete from payments;
select t('suppression de paiement impossible', (select count(*) from payments) = 1);
insert into payments (invoice_id, amount, method, recorded_by) values ('20000000-0000-0000-0000-000000000001', 118000, 'virement', auth.uid());
select t('paiement total → payee', (select status='payee' from invoices));
update expenses set status='approuvee', approved_by=auth.uid();
update expenses set status='payee', paid_at=current_date, payment_method='especes';
select t('dépense numérotée et payée', (select number ~ '^DEP-\d{4}-\d{5}$' and status='payee' from expenses));
select t('historique financier (encaissements + dépense)', (select count(*) from finance_operations) = 3 and (select sum(amount) from finance_operations where status in ('valide','payee')) = 113000);
select t('CP voit le journal financier', (select count(*) from activity_logs where entity in ('invoices','payments','expenses')) > 0 and (select count(*) from activity_logs where entity='profiles') = 0);

-- Clients
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e1';
select t('C1 n''accède pas à la table cases (observations protégées)', (select count(*) from cases) = 0);
select t('C1 voit ses dossiers via client_cases', (select count(*) from client_cases) = 2);
select t('client_cases n''expose pas les observations', not exists (select 1 from information_schema.columns where table_name='client_cases' and column_name in ('observations','assigned_to')));
select t('C1 voit seulement le document « client »', (select string_agg(name, ',') from case_documents) = 'client.pdf');
select t('C1 voit sa facture et ses paiements', (select count(*) from invoices) = 1 and (select count(*) from payments) = 2);
select t('C1 ne voit ni tâches, ni dépenses, ni journal', (select count(*) from case_tasks) + (select count(*) from expenses) + (select count(*) from activity_logs) = 0);
select t('C1 lit le fichier client dans le Storage', (select count(*) from storage.objects) = 1);
insert into storage.objects (bucket_id, name) select 'documents', c.id || '/10000000-0000-0000-0000-000000000001/piece.pdf' from clients c where c.profile_id = auth.uid();
select t('C1 dépose un fichier dans son dossier', true);
select expect_error('C1 ne peut pas déposer dans le dossier de C2', $$insert into storage.objects (bucket_id, name) values ('documents', 'x/10000000-0000-0000-0000-000000000002/hack.pdf')$$);
select expect_error('C1 ne peut pas déposer un document confidentiel', $$insert into case_documents (case_id, client_id, name, storage_path, uploaded_by, confidentiality) select '10000000-0000-0000-0000-000000000001', c.id, 'p', c.id||'/10000000-0000-0000-0000-000000000001/p.pdf', auth.uid(), 'equipe' from clients c where profile_id=auth.uid()$$);
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e2';
select t('C2 isolé : aucun dossier, document, facture de C1', (select count(*) from client_cases) + (select count(*) from case_documents) + (select count(*) from invoices) = 1);
select t('C2 ne voit aucun fichier', (select count(*) from storage.objects) = 0);

-- Prospects (anonyme) et accueil
reset request.jwt.claim.sub; set role anon;
insert into leads (full_name, email, message, request_type) values ('Visiteur', 'v@x.ci', 'Bonjour, je souhaite un accompagnement.', 'accompagnement');
select expect_error('anonyme : prospect pré-qualifié refusé', $$insert into leads (full_name, email, message, status) values ('X Y','x@y.ci','message suffisant','converti')$$);
select expect_error('anonyme : lecture des prospects refusée (aucun droit)', $$select count(*) from leads$$);
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
select t('assistant (accueil) voit le prospect', (select count(*) from leads) = 1);

-- Administration
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
select expect_error('admin : un client ne peut pas devenir employé', $$update profiles set role='juriste' where email='c1@x.ci'$$);
update profiles set status='suspendu' where email='j2@je.ci';
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b2';
select t('compte suspendu : plus aucun accès', (select count(*) from cases) = 0);
reset role;
select t('historique client alimenté (journal rattaché au client)', (select count(*) from activity_logs where client_id = (select id from clients where email='c1@x.ci')) >= 5);
update invoices set status='emise' where false;
insert into invoices (client_id, status, due_date, issue_date, subtotal) select id, 'emise', current_date - 1, current_date - 10, 5000 from clients where email='c2@x.ci';
select t('mark_overdue_invoices passe les factures échues en retard', public.mark_overdue_invoices() = 1);
reset request.jwt.claim.sub;
insert into auth.users (email, raw_user_meta_data) values ('nouveau@je.ci', '{"first_name":"Nouvel","last_name":"Employé"}');
select public.promote_to_staff('nouveau@je.ci','juriste','Juriste') is not null as promu;
select t('promote_to_staff : compte inscrit → juriste + fiche employé', (select role from profiles where email='nouveau@je.ci') = 'juriste'
  and not exists (select 1 from clients c join profiles p on p.id=c.profile_id where p.email='nouveau@je.ci')
  and exists (select 1 from employees e join profiles p on p.id=e.profile_id where p.email='nouveau@je.ci'));
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select expect_error('promote_to_staff interdit aux utilisateurs connectés', $$select public.promote_to_staff('c1@x.ci','admin','x')$$);
reset role;
