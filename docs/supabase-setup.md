# Mise en production Supabase — guide pas à pas

Projet dédié : `https://nmhftkajupltpjkmpzkn.supabase.co` (réf. `nmhftkajupltpjkmpzkn`).
Ce projet est **indépendant** : ne rien lier ni exécuter sur d'autres projets Supabase de votre compte.

> Règle : chaque étape marquée ⛔ **MODIFIE LA BASE / LA CONFIG DE PRODUCTION** se fait seulement après
> confirmation explicite. Aucune clé n'est jamais écrite dans GitHub ni dans le code.

## 0. Points d'attention constatés à l'audit
1. **Droits explicites (migration 012)** : Supabase retire l'octroi automatique de droits sur les nouvelles
   tables. Sans la migration `20261206000100_droits_explicites.sql`, tout renvoie « permission denied ».
   Elle est incluse : les 13 migrations s'appliquent dans l'ordre des noms de fichiers.
2. **Un fichier = une transaction** : les migrations 005 et 008 ajoutent des valeurs d'enum ; ne pas les coller
   toutes ensemble dans l'éditeur SQL. Utiliser la CLI (`db push`) qui applique fichier par fichier.
3. **E-mails** : le SMTP par défaut de Supabase n'envoie qu'aux membres de votre organisation et est très limité.
   Un **SMTP personnalisé est obligatoire** avant d'ouvrir les inscriptions clients.
4. **Plan Free** : projet mis en pause après 7 jours d'inactivité, pas de sauvegardes téléchargeables.
   Plan **Pro** recommandé pour la production.

## 1. Clés (tableau de bord) — rien à modifier
`Settings > API Keys` :
- **Publishable key** `sb_publishable_…` → variable `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publique, protégée par RLS).
- **Secret key** `sb_secret_…` → variable `SUPABASE_SECRET_KEY` (serveur uniquement ; ne jamais la coller dans un
  chat, un fichier suivi par git ou le navigateur).

## 2. Variables d'environnement
Sur votre poste : copiez `.env.example` en `.env.local` (ignoré par git) et renseignez :
```
NEXT_PUBLIC_SUPABASE_URL=https://nmhftkajupltpjkmpzkn.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<sb_publishable_…>
SUPABASE_SECRET_KEY=<sb_secret_…>        # facultatif au début
NEXT_PUBLIC_SITE_URL=http://localhost:3000   # puis le domaine définitif
```
Chez l'hébergeur (Vercel, Netlify…) : mêmes variables dans les réglages d'environnement, **jamais** dans le dépôt.

## 3. Préparer la CLI (poste local, aucune écriture distante)
```bash
npx supabase init            # crée supabase/config.toml (à committer)
npx supabase login
npx supabase link --project-ref nmhftkajupltpjkmpzkn
```
`link` demande le mot de passe de la base (celui choisi à la création du projet) ; il n'est pas stocké dans git.

## 4. Migrations
Simulation d'abord (ne modifie rien, liste ce qui serait appliqué) :
```bash
npx supabase db push --dry-run
```
⛔ Application réelle — **après confirmation** :
```bash
npx supabase db push
```
Vérification (lecture seule) : `Table Editor` doit montrer 22 tables ; `Database > Migrations` 13 entrées ;
`Storage` : buckets `documents`, `receipts` (privés) et `public-assets` (public).

Alternative sans CLI : éditeur SQL, **un fichier à la fois**, dans l'ordre, chacun dans sa propre exécution.

## 5. Authentification — ⛔ Authentication
- `URL Configuration` : *Site URL* = domaine du site ; *Redirect URLs* = `<domaine>/auth/confirm`, `<domaine>/auth/callback`
  (+ `http://localhost:3000/**` pour le développement).
- `Providers > Email` : activé ; *Confirm email* **activé** ; longueur minimale du mot de passe ≥ 8.
- `Sign In / Providers` : désactiver les autres fournisseurs inutilisés.
- `Emails > Templates` : coller les 4 modèles de `supabase/email-templates/` (voir leur README).
- `Rate Limits` : ajuster selon le trafic attendu (défaut SMTP perso : 30 nouveaux utilisateurs/heure).

## 6. E-mail (SMTP personnalisé) — ⛔ Authentication > Emails > SMTP Settings
Fournisseur au choix (Resend, Brevo, Postmark, Amazon SES…) avec le domaine de l'entreprise authentifié
(SPF, DKIM, DMARC). Renseigner hôte, port, identifiants, expéditeur (`no-reply@votre-domaine`), nom
« JURIS-EXCELLENCE ». **Désactiver le suivi de liens** chez le fournisseur.

## 7. Premier administrateur — ⛔
1. `Authentication > Users > Add user` : e-mail de la direction, mot de passe fort, *Auto Confirm User* coché.
2. `SQL Editor` :
```sql
select public.promote_to_staff('direction@votre-domaine.ci', 'super_admin', 'Direction');
```
3. Connexion sur `/administration/connexion` puis contrôle de l'accès à `/administration`.
Les autres employés : mêmes étapes avec les rôles voulus (`admin`, `juriste`, `assistant`, `comptable` : voir `docs/database.md`).

## 7 bis. Inviter les employés depuis le site — ⛔
Une fois le SMTP configuré (§6) et le modèle « Invite user » collé (§5), l'administration peut inviter un collaborateur
depuis **Administration > Employés** (nom, e-mail, rôle, fonction). Cela exige la clé secrète serveur
`SUPABASE_SECRET_KEY` dans `.env.local` et chez l'hébergeur (jamais dans GitHub).
Seuls les administrateurs attribuent les dossiers (**Dossiers** ou **Suivi de l'équipe**) ; la direction et la
comptabilité consultent la charge de chacun, la vue par poste et l'historique des attributions.

## 8. Tâche planifiée (factures en retard) — ⛔ facultatif
`Database > Extensions` : activer `pg_cron`, puis :
```sql
select cron.schedule('factures-en-retard', '0 6 * * *', $$select public.mark_overdue_invoices()$$);
```

## 9. Tests de connexion
Lecture seule (aucune écriture, aucune clé affichée) :
```bash
npm run check:supabase
```
Puis test fonctionnel : `npm run dev`, envoyer le formulaire de contact (crée une demande dans `leads`),
créer un compte client de test, confirmer l'e-mail reçu, se connecter à `/espace-client`.
Dans `Database > Advisors`, relancer l'analyse de sécurité : aucune alerte critique attendue
(les vues `client_cases` / `client_requests` sont volontairement `security_barrier`).

## 10. Avant l'ouverture au public
- Domaine définitif dans `NEXT_PUBLIC_SITE_URL` et dans *Site URL* Supabase.
- Sauvegardes : plan Pro (PITR en option). Alertes d'usage activées.
- Vérifier qu'aucune clé n'apparaît dans l'historique git : `git log -p | grep -E "sb_secret_|service_role"`.
