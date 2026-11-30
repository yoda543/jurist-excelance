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

1. Créer un projet Supabase, copier l'URL et la clé `anon` dans `.env.local`.
2. Appliquer les migrations de `supabase/migrations/` dans l'ordre (éditeur SQL, ou `npx supabase link` puis `npx supabase db push`).
3. **Authentication → URL Configuration** : *Site URL* = `NEXT_PUBLIC_SITE_URL`, ajouter `<site>/auth/callback` aux *Redirect URLs*.
4. Créer le premier administrateur : inscrivez-vous via `/espace-client/inscription` (ou invitez l'utilisateur depuis le tableau de bord Supabase), puis dans l'éditeur SQL :

```sql
update public.profiles set role = 'super_admin'
 where email = 'adresse@exemple.ci';
delete from public.clients
 where profile_id = (select id from public.profiles where email = 'adresse@exemple.ci');
```

Il peut ensuite se connecter sur `/administration/connexion`.

## Personnaliser le site public

| Quoi | Où |
|---|---|
| Coordonnées (adresse, téléphone, **WhatsApp**, e-mail, horaires) | `.env.local` → variables `NEXT_PUBLIC_CONTACT_*` (non affichées tant qu'elles sont vides) |
| Les 8 services (textes, étapes, public visé) | `src/content/services.ts` |
| Histoire, mission, vision, valeurs, organisation, mention de conformité | `src/content/company.ts` |
| Profils entreprises / besoins des particuliers | `src/content/segments.ts` |
| **Photographies** | déposer les fichiers dans `public/images/` puis renseigner `src/content/images.ts` (un visuel graphique s'affiche tant qu'aucune photo n'est définie) |
| Partenaires, actualités, témoignages | en base (tables `partners`, `articles`, `testimonials`) : rien n'est affiché tant qu'aucun contenu n'est publié |

Un témoignage ne peut être publié que si la date de consentement de son auteur est renseignée (contrainte en base).

## Rôles

| Rôle | Accès |
|---|---|
| `super_admin`, `admin` | Toute l'administration, y compris employés, rapports, paramètres |
| `juriste`, `assistant` | Administration (hors employés / rapports / paramètres) |
| `client` | Espace client, limité à ses propres données |

Contrôle à trois niveaux : `src/proxy.ts` (session), `requireRole()` dans les layouts/pages, **RLS PostgreSQL** (source de vérité).
Le rôle n'est jamais lu depuis les métadonnées modifiables par l'utilisateur ; un trigger bloque toute auto‑promotion.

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

`npm run dev` · `npm run build` · `npm start` · `npm run lint` · `npm run typecheck`
