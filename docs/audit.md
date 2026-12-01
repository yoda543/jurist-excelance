# Audit technique, fonctionnel et visuel — JURIS-EXCELLENCE

Audit réalisé le 1ᵉʳ décembre 2026 sur le code du dépôt. Aucun déploiement n'a été effectué.

## Méthode et limites

- **Aucun projet Supabase JURIS-EXCELLENCE n'existait** au moment de l'audit (le compte ne contient que deux autres projets, auxquels il n'a pas été touché). Les tests « Supabase » ont donc été réalisés sur **une base PostgreSQL 16 locale**, créée à partir des migrations du dépôt, avec de faux schémas `auth` et `storage` imitant ceux de Supabase.
- Pour tester le site de bout en bout, un **émulateur local d'API** (REST + authentification) a été écrit pour l'occasion : il traduit les requêtes du site en SQL exécuté sous les vrais rôles PostgreSQL (`anon`, `authenticated`), donc **la RLS appliquée est bien celle de PostgreSQL**. Il n'est pas livré dans le dépôt.
- Ce qui n'a **pas** pu être vérifié : le comportement réel de Supabase (envoi d'e-mails, dépôt de fichiers dans le Storage, limites de l'authentification), le déploiement et le nom de domaine. Un test de fumée est listé plus bas.
- Toutes les données de test portent le domaine `.test` et ont été supprimées après chaque série.

## Résultats

| Contrôle | Résultat |
|---|---|
| Pages publiques (20), authentification (4), administration (10), espace client (8) | accessibles, 0 erreur console |
| Liens internes | 51 testés, **0 cassé** |
| 8 rubriques commerciales (6 domaines + 2 formules) | présentes (accueil, `/services`, pages détaillées) |
| 10 domaines BIG ITI dont marketing digital (12 prestations) | présents (`/big-iti`, accueil, formulaires) |
| Prestations judiciaires / contentieuses | **aucune** présentée comme offre ; mentions « non contentieux » et renvoi vers professionnels habilités |
| Tarifs | **aucun** affiché |
| Formulaires (contact, devis, prestation, abonnement, rendez-vous) | 45 vérifications ✔ |
| Base de données et RLS | 102 tests SQL ✔ + audit de sécurité à 13 rubriques propre |
| Administration | 87 vérifications ✔ (connexion, demandes, filtres par entité, statuts, clients, devis, statistiques, rôles) |
| Accessibilité (axe-core, WCAG 2.1 AA) | 0 violation après corrections |
| Responsive | 8 profils d'écran × 42 pages : 0 débordement, 0 texte < 12 px |
| Performance (mobile 4G lente, processeur ×4 plus lent) | contenu principal < 0,9 s, décalage de mise en page 0, ≈ 340 Ko transférés |
| Secrets | aucune clé secrète dans le code navigateur ni dans l'historique du dépôt |

## Problèmes détectés et corrections

| # | Problème | Correction |
|---|---|---|
| 1 | Pages « Notre groupe », « BIG ITI », « Nos formules », « Demande de devis » inexistantes | Créées, avec métadonnées SEO et liens dans les menus |
| 2 | Pas de `robots.txt`, `sitemap.xml`, URL canoniques, image de partage ni données structurées | Ajoutés (plan du site de 20 URL + articles publiés ; zones privées exclues ; JSON-LD organisation locale, service, fil d'Ariane) |
| 3 | Titres et descriptions peu optimisés pour Abidjan / Côte d'Ivoire | Réécrits page par page (≤ 75 et 100-170 caractères, uniques) |
| 4 | L'anonyme disposait de droits inutiles sur toutes les tables et pouvait appeler 12 fonctions internes | Migration 011 : droits réduits au strict nécessaire (déposer une demande, lire les contenus publiés) |
| 5 | `search_path` non verrouillé sur 8 fonctions ; extension `pgcrypto` installée dans le schéma public (≈ 35 fonctions exposées à l'API) | Verrouillés / extension retirée (inutile) |
| 6 | **Aucune protection anti-abus des formulaires** (un robot pouvait appeler l'API publique directement) | Déclencheur en base : doublons refusés, 3 demandes / heure / e-mail (10 depuis l'espace client), saturation globale à 100 demandes / 10 min ; limite par IP côté serveur ; champ piège conservé |
| 7 | Administration en lecture seule | Ajout : modification du statut et des notes d'une demande (tracée), filtres par entité / statut / type / catégorie, fiche client, suivi des devis avec filtres et indicateurs, statistiques réelles, page Services |
| 8 | Contrastes insuffisants (4,26), nom accessible du logo, tableaux défilants inaccessibles au clavier, repères de page manquants, colonnes sans intitulé | Corrigés |
| 9 | Débordements horizontaux des tableaux sur mobile dans les espaces connectés | Corrigés |
| 10 | Textes de 9,6 à 11 px | Minimum porté à 12 px |
| 11 | Chiffres de la police des titres illisibles (« chiffres elzéviriens ») | Chiffres alignés pour les montants et compteurs |
| 12 | Menu trop chargé pour accueillir les nouvelles pages | Menu « Services » déroulant (accessible au clavier), menu mobile complet |
| 13 | Carte externe chargée chez tous les visiteurs | Chargée uniquement sur demande |
| 14 | Polices servies par plusieurs fichiers CSS | Hébergées localement et préchargées (≈ 94 Ko) |
| 15 | En-tête HTTP `Strict-Transport-Security` absent | Ajouté |

## À corriger (décisions ou éléments à fournir)

| Point | Détail |
|---|---|
| **Pages légales** | Mentions légales, politique de confidentialité et conditions n'existent pas. Elles doivent être rédigées avec vos informations réelles (raison sociale, RCCM, adresse, responsable de publication, hébergeur) et validées. Pensez à la déclaration à l'ARTCI (protection des données personnelles en Côte d'Ivoire). |
| Gestion des services depuis l'administration | Le catalogue se modifie dans `src/content/services.ts` et `src/content/big-iti.ts`. La page Services de l'administration affiche le catalogue et les demandes par offre, mais ne permet pas de l'éditer. À décider : catalogue en base de données ? |
| Création / édition depuis l'administration | Clients, dossiers, devis, factures, paiements, dépenses, partenaires, articles : consultation seule (déjà signalé). |
| Logo BIG ITI | Aucun fichier officiel reçu : un monogramme texte « BIG ITI » est utilisé. |
| Photographies | Les illustrations vectorielles remplacent les photos (non fournies). Emplacements prêts dans `src/content/images.ts`. |
| Textes institutionnels | Histoire, organisation et valeurs de la page À propos sont des formulations générales à valider. |
| Anti-robot renforcé | Pas de CAPTCHA. Les limites de la base suffisent à contenir l'abus courant ; un CAPTCHA (ex. Cloudflare Turnstile) reste recommandé si le spam apparaît. |
| Avertissement du Security Advisor | 2 vues (`client_cases`, `client_requests`) sont signalées « SECURITY DEFINER ». C'est voulu : elles filtrent sur le client connecté et masquent les données internes. |

## En attente de configuration

| Élément | Action |
|---|---|
| **Projet Supabase** | Créer le projet JURIS-EXCELLENCE, exécuter les 11 migrations dans l'ordre, renseigner `.env` (voir `docs/database.md`) |
| URL du site | Définir `NEXT_PUBLIC_SITE_URL` avec le domaine définitif : elle alimente les URL canoniques, le plan du site et les partages |
| Coordonnées | `NEXT_PUBLIC_CONTACT_*` : téléphone, WhatsApp, e-mail, adresse, horaires |
| Authentification Supabase | URLs de redirection, **SMTP personnalisé** (l'envoi par défaut est très limité), limites de tentatives, protection contre les mots de passe compromis, double authentification pour les administrateurs |
| Premier administrateur | `select public.promote_to_staff(...)` (voir `docs/database.md`) |
| Factures en retard | Planifier `mark_overdue_invoices()` avec `pg_cron` |
| Référencement | Déposer le plan du site dans Google Search Console, créer la fiche Google Business Profile (Abidjan) |
| Hébergement et domaine | À choisir et configurer (aucun déploiement n'a été fait) |

### Test de fumée à faire après configuration (≈ 15 minutes)

1. Envoyer une demande depuis `/contact`, puis vérifier sa présence dans l'administration.
2. Envoyer une demande de devis BIG ITI → entité « BIG ITI » dans la liste.
3. Se connecter en administrateur, changer un statut, filtrer par entité.
4. S'inscrire comme client (e-mail de confirmation reçu ?), puis tester la réinitialisation du mot de passe.
5. Déposer un document côté client, le télécharger depuis l'administration.
6. Se connecter avec un compte client sur `/administration/connexion` : l'accès doit être refusé.

## Relancer les vérifications

```bash
npm run typecheck && npm run lint && npm run build
supabase start && supabase db reset
TEST_DB_URL="postgresql://postgres:postgres@127.0.0.1:54322/postgres" supabase/tests/run-all.sh
```
