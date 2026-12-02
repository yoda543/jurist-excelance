-- =============================================================================
-- Tests Attribution et suivi — à exécuter APRÈS rls_tests.sql et espace_client_tests.sql
-- =============================================================================
\set QUIET on
\pset tuples_only on
\pset format unaligned
reset role; reset request.jwt.claim.sub;

-- Dossier 1 : responsable J1 ; dossier 2 : responsable J2 (voir rls_tests)
-- J1 (juriste, responsable) ne peut pas réattribuer son dossier
set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select expect_error('J1 ne peut pas réattribuer son dossier', $$update cases set assigned_to='00000000-0000-0000-0000-0000000000b2' where id='10000000-0000-0000-0000-000000000001'$$);
select expect_error('J1 ne peut pas attribuer une tâche à un collègue', $$update case_tasks set assigned_to='00000000-0000-0000-0000-0000000000b2' where case_id='10000000-0000-0000-0000-000000000001'$$);
select expect_error('J1 ne peut pas créer un dossier attribué à un autre', $$insert into cases (client_id, title, assigned_to) select id, 'Dossier piégé', '00000000-0000-0000-0000-0000000000b2' from clients where email='c1@x.ci'$$);
-- … mais peut modifier son dossier sans toucher au responsable
update cases set priority='haute' where id='10000000-0000-0000-0000-000000000001';
select t('J1 modifie la priorité de son dossier', (select priority from cases where id='10000000-0000-0000-0000-000000000001') = 'haute');

-- Comptable : consultation du suivi, aucune attribution
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
update cases set assigned_to='00000000-0000-0000-0000-0000000000b1' where id='10000000-0000-0000-0000-000000000002';
reset role; select t('le comptable ne peut pas attribuer (aucun effet)', (select assigned_to from cases where id='10000000-0000-0000-0000-000000000002') = '00000000-0000-0000-0000-0000000000b2'); set role authenticated; set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000d1';
select t('le comptable lit la charge de l''équipe', (select count(*) from staff_workload) >= 4);

-- Juriste : pas d'accès à la charge globale
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000b1';
select t('un juriste ne voit pas la charge de l''équipe', (select count(*) from staff_workload) = 0);

-- Client : aucun accès
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000e1';
select t('un client ne voit pas la charge de l''équipe', (select count(*) from staff_workload) = 0);
select t('un client ne voit pas l''historique', (select count(*) from assignment_history) = 0);

-- Administrateur : attribue, historique et notification
set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000a1';
update cases set assigned_to='00000000-0000-0000-0000-0000000000c1' where id='10000000-0000-0000-0000-000000000001';
select t('admin réattribue le dossier', (select assigned_to from cases where id='10000000-0000-0000-0000-000000000001') = '00000000-0000-0000-0000-0000000000c1');
select t('historique : de J1 vers l''assistante par l''admin', exists (
  select 1 from assignment_history where entity='dossier' and entity_id='10000000-0000-0000-0000-000000000001'
    and from_user='00000000-0000-0000-0000-0000000000b1' and to_user='00000000-0000-0000-0000-0000000000c1'
    and changed_by='00000000-0000-0000-0000-0000000000a1'));
update cases set assigned_to='00000000-0000-0000-0000-0000000000c1' where id='10000000-0000-0000-0000-000000000001';
select t('réattribution identique : pas de doublon', (select count(*) from assignment_history where entity='dossier' and entity_id='10000000-0000-0000-0000-000000000001' and to_user='00000000-0000-0000-0000-0000000000c1') = 1);
select t('charge calculée pour l''assistante', (select open_cases from staff_workload where profile_id='00000000-0000-0000-0000-0000000000c1') >= 1);
select t('l''admin lit tout l''historique', (select count(*) from assignment_history) >= 1);

set request.jwt.claim.sub = '00000000-0000-0000-0000-0000000000c1';
select t('l''assistante notifiée du dossier confié', exists (select 1 from notifications n, cases k where k.id='10000000-0000-0000-0000-000000000001' and n.title='Un dossier vous a été confié' and n.body like k.reference || '%'));
select t('l''assistante voit ses propres attributions', (select count(*) from assignment_history where to_user = auth.uid()) >= 1);

-- Aucun droit d'écriture direct sur l'historique
select expect_error('écriture directe dans l''historique refusée', $$insert into assignment_history (entity, entity_id, to_user) values ('dossier', gen_random_uuid(), auth.uid())$$);
reset role;
