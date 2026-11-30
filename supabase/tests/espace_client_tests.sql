-- =============================================================================
-- Tests Espace client — 18 vérifications (à exécuter APRÈS rls_tests.sql, sur une base de test vide)
-- =============================================================================
\set QUIET on
\pset tuples_only on
\pset format unaligned
reset role; reset request.jwt.claim.sub;

-- Données : devis envoyé + rendez-vous pour C1 (en tant que super admin)
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
insert into quotations (id, client_id, case_id, status, valid_until, created_by)
  select '30000000-0000-0000-0000-000000000001', id, '10000000-0000-0000-0000-000000000001', 'brouillon', current_date + 30, auth.uid() from clients where email='c1@x.ci';
insert into quotation_items (quotation_id, description, unit_price) values ('30000000-0000-0000-0000-000000000001', 'Accompagnement', 50000);
update quotations set status='envoye' where id='30000000-0000-0000-0000-000000000001';
insert into quotations (id, client_id, status, valid_until, issue_date) select '30000000-0000-0000-0000-000000000002', id, 'envoye', current_date - 1, current_date - 20 from clients where email='c1@x.ci';
insert into appointments (id, client_id, subject, scheduled_at, status, staff_id)
  select '40000000-0000-0000-0000-000000000001', id, 'Point dossier', now() + interval '3 days', 'confirme', '00000000-0000-0000-0000-0000000000b1' from clients where email='c1@x.ci';

-- Client C2 : ne peut agir sur les éléments de C1
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e2';
select expect_error('C2 ne peut pas répondre au devis de C1', $$select respond_to_quotation('30000000-0000-0000-0000-000000000001', true)$$);
select expect_error('C2 ne peut pas annuler le rendez-vous de C1', $$select cancel_my_appointment('40000000-0000-0000-0000-000000000001')$$);

-- Client C1
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e1';
select t('C1 voit les lignes de son devis envoyé', (select count(*) from quotation_items where quotation_id='30000000-0000-0000-0000-000000000001') = 1);
select t('C1 accepte le devis', respond_to_quotation('30000000-0000-0000-0000-000000000001', true) = 'accepte');
select expect_error('C1 ne peut pas répondre deux fois', $$select respond_to_quotation('30000000-0000-0000-0000-000000000001', false)$$);
select expect_error('devis expiré refusé', $$select respond_to_quotation('30000000-0000-0000-0000-000000000002', true)$$);
update quotations set status='accepte' where id='30000000-0000-0000-0000-000000000002';
reset role; select t('mise à jour directe du devis sans effet', (select status from quotations where id='30000000-0000-0000-0000-000000000002') = 'envoye'); set role authenticated;
select cancel_my_appointment('40000000-0000-0000-0000-000000000001', 'Empêchement');
select t('C1 annule son rendez-vous', (select status from appointments where id='40000000-0000-0000-0000-000000000001') = 'annule');
select expect_error('rendez-vous annulé : seconde annulation refusée', $$select cancel_my_appointment('40000000-0000-0000-0000-000000000001')$$);
insert into leads (full_name, email, message, request_type, entity, service_category, source, client_id)
  values ('Awa Koné', 'c1@x.ci', 'Je souhaite un abonnement mensuel.', 'accompagnement', 'juris_excellence', 'abonnement_mensuel', 'espace_client', current_client_id());
select t('C1 retrouve sa demande via client_requests', (select count(*) from client_requests) = 1);
select t('client_requests n''expose ni notes ni affectation', not exists (select 1 from information_schema.columns where table_name='client_requests' and column_name in ('notes','assigned_to','email')));
select expect_error('C1 ne peut pas rattacher une demande à un autre client',
  $$insert into leads (full_name, email, message, source, client_id) values ('X Y', 'x@y.ci', 'message assez long', 'espace_client', (select gen_random_uuid()))$$);
select t('C1 ne lit pas la table leads', (select count(*) from leads) = 0);
insert into case_documents (case_id, client_id, name, storage_path, uploaded_by, confidentiality, document_type, size_bytes)
  select '10000000-0000-0000-0000-000000000001', c.id, 'releve.pdf', c.id || '/10000000-0000-0000-0000-000000000001/abc-releve.pdf', auth.uid(), 'client', 'justificatif', 1000 from clients c where c.profile_id = auth.uid();
select t('C1 voit le document qu''il a déposé', (select count(*) from case_documents where name='releve.pdf') = 1);
select expect_error('document trop volumineux refusé', $$insert into case_documents (case_id, client_id, name, storage_path, uploaded_by, confidentiality, size_bytes) select '10000000-0000-0000-0000-000000000001', c.id, 'gros.pdf', c.id || '/10000000-0000-0000-0000-000000000001/gros.pdf', auth.uid(), 'client', 30000000 from clients c where c.profile_id = auth.uid()$$);

-- Équipe
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select t('J1 notifié : document client + annulation RDV', (select count(*) from notifications where title in ('Nouveau document déposé par le client', 'Rendez-vous annulé par le client')) = 2);
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
select t('auteur du devis notifié de l''acceptation', (select count(*) from notifications where title = 'Devis accepté par le client') = 1);
select t('accueil/admin voit la demande espace client', (select count(*) from leads where source='espace_client') = 1);
reset role;
