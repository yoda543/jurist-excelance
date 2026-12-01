# Modèles d'e-mails d'authentification

À coller dans **Supabase > Authentication > Emails > Templates** (un modèle par type) :

| Fichier | Modèle Supabase | Objet suggéré |
|---|---|---|
| `confirmation.html` | Confirm sign up | Confirmez votre adresse e-mail — JURIS-EXCELLENCE |
| `recuperation.html` | Reset password | Réinitialisation de votre mot de passe — JURIS-EXCELLENCE |
| `invitation.html` | Invite user | Votre accès JURIS-EXCELLENCE |
| `changement-email.html` | Change email address | Confirmez votre nouvelle adresse e-mail |

Les liens pointent vers `/auth/confirm` (route du site, vérification `token_hash`) : ils
fonctionnent même si l'e-mail est ouvert sur un autre appareil. Ne pas activer le suivi
de liens chez le fournisseur SMTP (il casserait les jetons).
