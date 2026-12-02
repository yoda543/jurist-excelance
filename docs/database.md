# Base de données JURIS-EXCELLENCE

Supabase PostgreSQL · 13 migrations · 22 tables + 1 journal · 3 vues · 86 politiques RLS · 54 déclencheurs.
Tous les montants sont en **FCFA (XOF)**, sans centimes.

> Mise en production : suivre le guide pas à pas [supabase-setup.md](supabase-setup.md).

- [1. Mise en place sur Supabase](#1-mise-en-place-sur-supabase)
- [2. Migrations](#2-migrations)
- [3. Modèle de données](#3-modèle-de-données)
- [4. Rôles et droits d'accès](#4-rôles-et-droits-daccès)
- [5. Règles métier automatiques](#5-règles-métier-automatiques)
- [6. Fonctions SQL](#6-fonctions-sql)
- [7. Stockage des fichiers](#7-stockage-des-fichiers)
- [8. Journal d'audit et historique](#8-journal-daudit-et-historique)
- [9. Tests](#9-tests)
- [10. Correspondance avec le cahier des charges](#10-correspondance-avec-le-cahier-des-charges)

---

> Guide de production à jour : voir [supabase-setup.md](supabase-setup.md).

## 1. Mise en place sur Supabase

### 1.1 Créer le projet
1. Sur [supabase.com](https://supabase.com), créez un projet (région la plus proche : *West EU* ou *Central EU*).
2. **Project Settings → API** : copiez l'URL et la clé `anon` (ou *publishable*) dans `.env.local` :
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. La clé **`service_role`** ne doit **jamais** être placée dans une variable `NEXT_PUBLIC_*` ni dans du code navigateur. Elle n'est lue que par `src/lib/supabase/admin.ts`, protégé par `server-only`.

### 1.2 Appliquer les migrations
**Option A — Éditeur SQL** (le plus simple) : ouvrez **SQL Editor**, puis copiez-collez et exécutez **un fichier à la fois, dans l'ordre** du dossier `supabase/migrations/`.

**Option B — CLI Supabase** :
```bash
npx supabase login
npx supabase link --project-ref <identifiant-du-projet>
npx supabase db push
```

### 1.3 Authentification
**Authentication → URL Configuration**
- *Site URL* : l'URL publique du site (`NEXT_PUBLIC_SITE_URL`).
- *Redirect URLs* : ajoutez `https://votre-site/auth/callback` (et `http://localhost:3000/auth/callback` en développement).

**Authentication → Providers → Email** : laissez « Confirm email » activé.

### 1.4 Premier administrateur
1. Inscrivez-vous sur `/espace-client/inscription` avec l'adresse de l'administrateur et confirmez l'e-mail.
2. Dans l'éditeur SQL :
   ```sql
   select public.promote_to_staff('direction@exemple.ci', 'super_admin', 'Direction');
   ```
3. Connectez-vous sur `/administration/connexion`.

### 1.5 Comptes des employés
Même procédure : l'employé s'inscrit (ou vous l'invitez depuis **Authentication → Users → Invite**), puis :
```sql
select public.promote_to_staff('prenom.nom@exemple.ci', 'juriste',   'Juriste',   'Pôle entreprises');
select public.promote_to_staff('accueil@exemple.ci',     'assistant', 'Assistante', 'Accueil');
select public.promote_to_staff('compta@exemple.ci',      'comptable', 'Comptable',  'Finances');
```
Suspendre un compte : `update public.profiles set status = 'suspendu' where email = '...';` (l'accès est coupé immédiatement par la RLS).

### 1.6 Tâche quotidienne (factures en retard)
**Database → Extensions** : activez `pg_cron`, puis :
```sql
select cron.schedule('factures-en-retard', '0 6 * * *', $$select public.mark_overdue_invoices()$$);
```

### 1.7 Vérifications
**Advisors → Security Advisor** : un avertissement *security definer view* est attendu pour `client_cases` : c'est volontaire (voir §3.3), la vue est filtrée sur le client connecté.

---

## 2. Migrations

| Fichier | Contenu |
|---|---|
| `20261130000100_schema_initial.sql` | Types, tables de base, numérotation, recalcul des paiements |
| `20261130000200_auth_roles_rls.sql` | Création automatique des profils, garde-fous, notifications, audit |
| `20261130000300_storage.sql` | Buckets `documents` (privé) et `public-assets` (public) |
| `20261201000100_site_public.sql` | Type de demande des prospects, témoignages avec consentement |
| `20261202000100_roles_enums.sql` | Rôle `comptable` |
| `20261202000200_restructuration.sql` | Renommages, statut utilisateur, dossiers, tâches, équipe, confidentialité, dépenses, calculs, audit détaillé, vues |
| `20261202000300_rls_policies.sql` | Reconstruction complète de la RLS et du Storage, outil `promote_to_staff` |
| `20261203000100_request_type_devis.sql` | Type de demande « devis » |
| `20261203000200_catalogue_entites.sql` | Prospects : entité (JURIS-EXCELLENCE / BIG ITI), catégorie du catalogue, sous-catégorie BIG ITI ; nouveaux types de prestation des dossiers |
| `20261204000100_espace_client.sql` | Espace client : demandes rattachées au compte (`leads.client_id`, vue `client_requests`), fonctions `respond_to_quotation` et `cancel_my_appointment`, notification de l'équipe lors d'un dépôt de document |
| `20261205000100_audit_securite.sql` | Durcissement issu de l'audit : protection anti-abus des demandes (`leads_abuse_guard`), droits de l'anonyme réduits au strict nécessaire, politiques distinctes anonyme / connecté, `search_path` verrouillé |
| `20261206000100_droits_explicites.sql` | Droits (GRANT) explicites pour authenticated / anon / service_role : indispensable depuis que Supabase n'accorde plus de droits automatiques |
| `20261207000100_attribution_suivi.sql` | Attribution réservée aux administrateurs (garde en base), historique des attributions, vue `staff_workload` (charge par employé) |

Les migrations sont **incrémentales** : une base déjà initialisée avec les migrations précédentes est mise à niveau sans perte de données (scénario testé).

---

## 3. Modèle de données

### 3.1 Schéma relationnel

```mermaid
erDiagram
  auth_users ||--|| profiles : "1-1"
  profiles ||--o| employees : "fiche RH"
  profiles ||--o| clients : "compte en ligne"
  profiles ||--o{ notifications : reçoit
  clients ||--o{ cases : possède
  clients ||--o{ appointments : ""
  clients ||--o{ quotations : ""
  clients ||--o{ invoices : ""
  leads }o--o| clients : "converti en"
  cases ||--o{ case_members : équipe
  cases ||--o{ case_tasks : ""
  cases ||--o{ case_updates : suivi
  cases ||--o{ case_documents : ""
  cases ||--o{ expenses : "frais liés"
  quotations ||--o{ quotation_items : lignes
  quotations ||--o{ invoices : "facturé par"
  invoices ||--o{ invoice_items : lignes
  invoices ||--o{ payments : règlements
  profiles ||--o{ cases : "responsable"
  activity_logs }o--o| clients : historique
  activity_logs }o--o| cases : historique
```

### 3.2 Tables

| Table | Rôle | Champs principaux |
|---|---|---|
| **profiles** | Utilisateurs (1-1 avec `auth.users`) | id, first_name, last_name, email, phone, role, **status** (actif/suspendu/desactive), created_at |
| **employees** | Fiche RH des comptes internes | profile_id, job_title, department, hire_date |
| **clients** | Particuliers et entreprises (avec ou sans compte) | type, nom/prénom ou raison sociale, RCCM, NCC, email, téléphones, interlocuteur, adresse, commune, BP, ville, pays, chargé de clientèle |
| **leads** | Demandes entrantes du site | identité, type de demande (information, devis, accompagnement, rendez-vous), **entity** (`juris_excellence` / `big_iti`), **service_category** (8 rubriques), **big_iti_subcategory** (10 domaines), date/modalité de RDV souhaitées, statut, affectation, conversion |
| **cases** | Dossiers | **reference** auto `JE-AAAA-00001`, client, **service_type**, description, **responsable** (`assigned_to`), opened_at, **due_date** (livraison prévue), statut, priorité, **observations** (internes) |
| **case_members** | Équipe d'un dossier | case_id, profile_id, rôle dans le dossier |
| **case_tasks** | Tâches | titre, statut, priorité, assignée à, échéance, date de réalisation |
| **case_updates** | Suivi chronologique | contenu, auteur, visible ou non par le client |
| **case_documents** | Documents | nom, **document_type**, dossier, **auteur** (`uploaded_by`), date d'ajout, **confidentiality**, **storage_path** privé, taille, type MIME |
| **appointments** | Rendez-vous | client, dossier, intervenant, date, durée, modalité, statut |
| **quotations** / **quotation_items** | Devis et lignes | numéro auto `DEV-AAAA-00001`, statut, validité, sous-total, TVA, total |
| **invoices** / **invoice_items** | Factures et lignes | numéro auto `FAC-AAAA-00001`, statut de règlement, échéance, total, montant payé |
| **payments** | Encaissements | montant, moyen (espèces, virement, chèque, Mobile Money, carte), référence, date, **statut** (validé/annulé + motif) |
| **expenses** | Dépenses | numéro auto `DEP-AAAA-00001`, catégorie, fournisseur, montant, statut (en attente → approuvée → payée / rejetée), justificatif, refacturable |
| **notifications** | Notifications in-app | destinataire, titre, lien, lu le |
| **activity_logs** | Journal d'audit | auteur, action, entité, client, dossier, détail des changements |
| **articles** | Actualités du site | titre, slug, contenu, statut de publication |
| **partners** | Partenaires affichés | nom, catégorie, logo, publication |
| **testimonials** | Témoignages | publiables seulement avec date de consentement |
| **settings** | Paramètres (clé/valeur) | |

### 3.3 Vues
- **`client_cases`** : les dossiers du client connecté, **sans** observations internes ni affectations. Les clients n'ont aucun accès direct à la table `cases`.
- **`client_requests`** : les demandes envoyées par le client connecté depuis son espace, sans notes internes ni affectation.
- **`finance_operations`** : historique unifié des encaissements (montants positifs) et des dépenses (négatifs). La RLS des tables sources s'applique (`security_invoker`).

### 3.4 Contraintes de validation (extraits)
- Formats d'e-mail et de téléphone, longueurs maximales des textes.
- Particulier : nom obligatoire ; entreprise : raison sociale obligatoire.
- Dates cohérentes : livraison prévue ≥ ouverture, échéance ≥ émission, validité ≥ émission.
- Montants positifs ; devise forcée à `XOF` ; payé ≤ total.
- Dépense payée ⇒ date et moyen de paiement ; dépense refacturable ⇒ dossier.
- Témoignage publié ⇒ consentement recueilli.
- `service_type` limité aux rubriques du catalogue (+ anciennes valeurs et `autre`).
- Prospects : une demande « solutions digitales » relève obligatoirement de BIG ITI, et une sous-catégorie BIG ITI n'est acceptée que pour BIG ITI.

### 3.5 Index
Statuts, dates d'échéance, clés étrangères, recherche sur noms, e-mails, téléphones, raison sociale et intitulés (index insensibles à la casse), journal par client / dossier / auteur.

---

## 4. Rôles et droits d'accès

**Principe : aucun accès général des employés.** Un employé ne voit que ce qui lui est confié.

| Données | super_admin / admin | juriste | assistant | comptable | client |
|---|---|---|---|---|---|
| Clients | Tous | Ceux qui lui sont confiés ou liés à ses dossiers | Idem juriste | Lecture de tous | Sa fiche |
| Prospects | Tous | Ceux qui lui sont affectés | **Tous** (accueil) | — | — |
| Dossiers | Tous | Responsable ou membre | Membre | Lecture | Via `client_cases` |
| Observations internes | Oui | Ses dossiers | Ses dossiers | Lecture | **Jamais** |
| Tâches | Toutes | Dossiers de son équipe + assignées | Idem | — | — |
| Documents « client » | Oui | Équipe du dossier | Équipe du dossier | **Non** | Oui |
| Documents « équipe » | Oui | Équipe du dossier | Équipe du dossier | Non | Non |
| Documents « restreint » | Oui | Responsable ou auteur | Auteur | Non | Non |
| Rendez-vous | Tous | Les siens + ses clients | **Tous** (agenda) | Lecture | Les siens |
| Devis | Tous | Lecture de ses dossiers ; brouillons s'il est responsable | Lecture de ses dossiers | Gestion | Hors brouillons |
| Factures, paiements | Tous | Lecture de ses dossiers | Lecture de ses dossiers | Gestion | Les siens (hors brouillons) |
| Dépenses | Toutes | Ses notes de frais | Ses notes de frais | Gestion et approbation | — |
| Journal d'activité | Tout | Ses dossiers | Ses dossiers | Opérations financières | — |
| Employés (RH) | Tous | Sa fiche | Sa fiche | Sa fiche | — |

Garde-fous complémentaires :
- Le rôle est fixé côté serveur : jamais lu depuis les métadonnées modifiables par l'utilisateur.
- Personne ne peut modifier son propre rôle ou statut ; seul un super administrateur gère le rôle `super_admin`.
- Un compte client ne peut pas devenir un compte interne (et inversement) depuis l'application.
- Un compte suspendu perd immédiatement tout accès.
- Un juriste ne peut ouvrir un dossier que pour un client qui lui est confié.

---

## 5. Règles métier automatiques

| Règle | Mécanisme |
|---|---|
| Numérotation des dossiers, devis, factures, dépenses | Déclencheurs + séquences |
| Sous-total = somme des lignes ; TVA et total recalculés (arrondis au franc) | `sync_items_subtotal`, `compute_document_totals` |
| Lignes de devis/facture verrouillées hors brouillon | `sync_items_subtotal` |
| Facture figée après émission ; facture annulée non réactivable | `guard_invoice_update` |
| Paiement impossible sur une facture brouillon/annulée, ou au-delà du reste dû | `check_payment` |
| Paiement non modifiable ni supprimable : annulation avec motif | `check_payment` + absence de politique DELETE |
| Statut de règlement recalculé (émise, partiellement payée, payée, en retard) | `refresh_invoice_payment_status` |
| Date de clôture du dossier, date de réalisation des tâches | `set_case_closed_at`, `set_task_completed_at` |
| Client d'un document = client du dossier | `sync_document_client` |
| Notifications : nouveau prospect, demande de RDV, dossier confié, ajout à une équipe, tâche assignée, mise à jour/document partagé avec le client | Déclencheurs `on_*` |

---

## 6. Fonctions SQL

| Fonction | Usage |
|---|---|
| `current_app_role()` | Rôle de l'utilisateur connecté (null si compte non actif) |
| `is_staff()`, `is_admin()`, `is_finance()`, `is_reception()` | Familles de rôles |
| `is_case_team(case)`, `is_case_manager(case)`, `can_read_case(case)` | Accès à un dossier |
| `can_access_client(client)` | Accès interne à une fiche client |
| `client_owns_case(case)`, `current_client_id()` | Côté client |
| `can_read_document(case, confidentialité, auteur)` | Lecture d'un document |
| `can_upload_case_file(client, case)` | Dépôt dans le Storage |
| `respond_to_quotation(devis, accepter)` | Le client accepte ou refuse un devis « envoyé » et non expiré (notifie l'auteur) |
| `cancel_my_appointment(rdv, motif)` | Le client annule sa demande ou son rendez-vous à venir (notifie l'intervenant) |
| `mark_overdue_invoices()` | Passage en retard (tâche planifiée) |
| `promote_to_staff(email, rôle, fonction, service)` | Création d'un compte employé (éditeur SQL / service_role uniquement) |

Toutes les fonctions de contrôle sont `SECURITY DEFINER` avec `search_path` vide, pour éviter la récursion RLS et les détournements de schéma.

---

## 7. Stockage des fichiers

| Bucket | Visibilité | Chemin | Accès |
|---|---|---|---|
| `documents` | Privé (25 Mo, PDF/images/Office) | `{client_id}/{case_id}/{uuid}-{nom}` | Lecture = droit de lecture de la ligne `case_documents` correspondante ; dépôt par l'équipe du dossier ou le client propriétaire ; suppression par le responsable |
| `receipts` | Privé (10 Mo) | `{auteur}/{uuid}-{nom}` | Auteur et comptabilité |
| `public-assets` | Public (5 Mo, images) | libre | Écriture : administrateurs |

Les téléchargements passent par `/api/documents/[id]`, qui vérifie l'accès via la RLS puis génère une **URL signée valable 60 secondes**.

---

## 8. Journal d'audit et historique

Chaque création, modification ou suppression sur les tables sensibles alimente `activity_logs` :
- **auteur** (`actor_id`), **action**, **entité** ;
- **client** et **dossier** concernés, pour reconstituer l'**historique d'un client** :
  `select * from activity_logs where client_id = '...' order by created_at desc;`
- **détail** des champs modifiés (valeur avant / après ; les textes longs sont exclus).

Le journal est en lecture seule pour tous les utilisateurs : seuls les déclencheurs l'alimentent.
L'historique financier est consultable via la vue `finance_operations`.

---

## 9. Tests

`supabase/tests/rls_tests.sql` contient **61 vérifications** et `supabase/tests/espace_client_tests.sql` **18 vérifications**, `supabase/tests/audit_tests.sql` **23 vérifications** (anti-abus, droits de l'anonyme) et `supabase/tests/security_audit.sql` (audit de sécurité en 13 rubriques, lecture seule). Le script `supabase/tests/run-all.sh` lance l'ensemble sur une base de test (à lancer ensuite, sur la même base de test : réponse aux devis, annulation de rendez-vous, demandes, dépôt de documents, isolation entre clients). Toutes réussissent sur PostgreSQL 16 : isolation entre clients et entre juristes, confidentialité des documents, Storage, finances, comptes suspendus, élévation de privilèges, prospects anonymes, audit, `promote_to_staff`.

⚠ À exécuter **uniquement sur une base locale ou de test** : le script crée des données fictives.
```bash
npx supabase start
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -f supabase/tests/rls_tests.sql
```

---

## 10. Correspondance avec le cahier des charges

| Table demandée | Table créée |
|---|---|
| profiles | `profiles` |
| clients | `clients` |
| employees | `employees` |
| partners | `partners` |
| leads | `leads` (ex-`prospects`) |
| appointments | `appointments` |
| cases | `cases` (+ `case_members`, `case_updates`) |
| case_documents | `case_documents` (ex-`documents`) |
| case_tasks | `case_tasks` |
| quotations | `quotations` + `quotation_items` |
| invoices | `invoices` + `invoice_items` |
| payments | `payments` |
| notifications | `notifications` |
| activity_logs | `activity_logs` (ex-`audit_logs`) |
| articles | `articles` |
| expenses | `expenses` |

Tables complémentaires déjà présentes : `testimonials`, `settings`.
