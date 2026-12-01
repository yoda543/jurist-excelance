# JURIS-EXCELLENCE CONSEIL & ASSISTANCE — Plateforme web

Site public, espace client sécurisé et application interne de gestion.
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Supabase (PostgreSQL, Auth, Storage) · Lucide.

## Démarrage

```bash
npm install
cp .env.example .env.local   # puis renseigner les valeurs Supabase
npm run dev                  # http://localhost:3000
```

Sans variables Supabase, le site public fonctionne ; les formulaires et espaces protégés affichent un message « configuration requise ».

## Mise en place de Supabase

Toute la procédure (création du projet, migrations, authentification, premier administrateur, comptes employés, tâche planifiée) et la documentation complète de la base sont dans **[docs/database.md](docs/database.md)**.

En résumé :
1. Créer un projet Supabase, renseigner l'URL et la clé `anon` dans `.env.local`.
2. Exécuter les fichiers de `supabase/migrations/` dans l'ordre.
3. Déclarer `<site>/auth/callback` dans les URLs de redirection.
4. S'inscrire, puis dans l'éditeur SQL : `select public.promote_to_staff('vous@exemple.ci', 'super_admin', 'Direction');`

## Espace client

| Page | Fonctions |
|---|---|
| `/espace-client/dashboard` | Compteurs, reste à payer, dernières mises à jour |
| `/espace-client/dossiers` et `/dossiers/[id]` | Avancement, suivi chronologique, documents, rendez-vous et factures du dossier, dépôt de fichiers |
| `/espace-client/documents` | Documents partagés, téléchargement par lien temporaire, dépôt (PDF, images, Word, Excel — 25 Mo max) |
| `/espace-client/factures`, `/factures/[id]`, `/devis/[id]` | Devis et factures, reste à payer, historique des paiements, acceptation ou refus d'un devis, impression / PDF |
| `/espace-client/rendez-vous` | Demande, confirmation par le cabinet, annulation |
| `/espace-client/demandes` | Nouvelle demande (cabinet ou BIG ITI) et suivi |
| `/espace-client/notifications` | Liste complète, lecture, « tout marquer comme lu » |
| `/espace-client/mot-de-passe-oublie` | Lien de réinitialisation par e-mail |

Aucun paiement en ligne n'est proposé : le règlement se fait auprès du cabinet. Le client n'accède jamais aux tables internes : il passe par des vues et des fonctions contrôlées (voir `docs/database.md`).

## Personnaliser le site public

| Quoi | Où |
|---|---|
| Coordonnées (adresse, téléphone, **WhatsApp**, e-mail, horaires) | `.env.local` → variables `NEXT_PUBLIC_CONTACT_*` (non affichées tant qu'elles sont vides) |
| Les 8 offres (6 domaines + 2 formules : présentation, objectifs, prestations, public, modalités) | `src/content/services.ts` |
| Domaines de BIG ITI (entité technologique du groupe) | `src/content/big-iti.ts` |
| Entités du groupe LBF DISTRIBUTION | `src/content/entities.ts` |
| Logo LBF (en-tête, icône d'onglet, section entités) | `public/images/brand/` |
| Photos des cartes d'offres (illustration vectorielle par défaut) | `src/content/images.ts` → `serviceImages` |
| Histoire, mission, vision, valeurs, organisation, mention de conformité | `src/content/company.ts` |
| Profils entreprises / besoins des particuliers | `src/content/segments.ts` |
| **Photographies** | déposer les fichiers dans `public/images/` puis renseigner `src/content/images.ts` (un visuel graphique s'affiche tant qu'aucune photo n'est définie) |
| Partenaires, actualités, témoignages | en base (tables `partners`, `articles`, `testimonials`) : rien n'est affiché tant qu'aucun contenu n'est publié |

Un témoignage ne peut être publié que si la date de consentement de son auteur est renseignée (contrainte en base).

## Référencement (SEO) et mise en ligne

- `NEXT_PUBLIC_SITE_URL` **doit contenir le domaine définitif** : il sert aux URL canoniques, au `sitemap.xml` et aux partages.
- `/sitemap.xml` et `/robots.txt` sont générés automatiquement (zones privées exclues, articles publiés inclus).
- Données structurées (organisation locale Abidjan / Côte d'Ivoire, services, fil d'Ariane) et image de partage `public/og-image.png`.
- Rapport d'audit complet, éléments à configurer et test de fumée : **[docs/audit.md](docs/audit.md)**.

## Rôles

| Rôle | Accès |
|---|---|
| `super_admin`, `admin` | Tout |
| `juriste` | Dossiers dont il est responsable ou membre, et clients liés |
| `assistant` | Accueil (prospects, agenda) et dossiers dont il est membre |
| `comptable` | Devis, factures, paiements, dépenses ; consultation des clients et dossiers ; aucun document |
| `client` | Uniquement ses propres données |

Contrôle à trois niveaux : `src/proxy.ts` (session), `requireRole()` côté serveur, **RLS PostgreSQL** (source de vérité, 61 tests dans `supabase/tests/`). Détail : [docs/database.md](docs/database.md#4-rôles-et-droits-daccès).

## Architecture

```
src/
  proxy.ts                    Rafraîchissement de session + redirections (convention Next 16)
  app/(public)/               Site public
  app/espace-client/(auth)/   Connexion, inscription
  app/espace-client/(portail)/ Espace client (garde rôle client)
  app/administration/connexion
  app/administration/(gestion)/ Application interne (garde rôle équipe)
  app/auth/callback/          Confirmation d'e-mail (échange de code)
  app/api/documents/[id]/     Téléchargement par URL signée (60 s)
  actions/                    Server Actions validées (zod)
  components/{ui,layout,forms,public,dashboard}
  lib/supabase/               Clients navigateur / serveur / public / service_role (server-only)
  lib/auth/                   Rôles et gardes serveur
  lib/validations/            Schémas zod partagés client/serveur
  types/database.ts           Types de la base
supabase/migrations/          Schéma, RLS, triggers, Storage
```

## Scripts

`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck` — tests SQL : `supabase/tests/run-all.sh` (voir `docs/audit.md`)
