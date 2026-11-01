# Règles de code — projet reco-solde

Ces règles s'appliquent à **chaque prompt** et à chaque modification du projet.

## Contexte du projet

- Application **frontend uniquement** (Next.js 16, App Router, TypeScript, Tailwind CSS v4).
- Gère le solde (porte-monnaie en MAD) des collaborateurs d'OCP Safi, alimenté plus tard par le logiciel **RECO**.
- Pas de backend, pas de base de données, pas de routes API pour l'instant : les données sont fictives (`lib/mock-data.ts`).
- Deux espaces : **administrateur** (`/admin/*`) et **collaborateur** (`/espace/*`).

## Qualité du code

- Le code doit être **clair, simple à comprendre et facile à maintenir**.
- Noms de variables, fonctions, composants et fichiers **explicites, en français**.
- Une fonction = **une seule responsabilité** ; fonctions courtes.
- Composants React **petits et réutilisables** ; pas de fichiers géants (au-delà d'environ 200 lignes, découper).
- **Pas de code dupliqué** : factoriser dans `lib/` ou `components/ui/`.
- Types TypeScript stricts, **jamais de `any`**.
- Commentaires **courts, en français**, pour expliquer le *pourquoi*, pas le *quoi*.
- Pas de bibliothèque supplémentaire sans raison claire.

## Architecture

- **Toutes les données passent par `lib/api.ts`**, jamais directement depuis les pages ou depuis `mock-data.ts`.
  Ce fichier sera remplacé plus tard par des appels aux vraies API, sans toucher aux pages.
- Les types sont centralisés dans `types/index.ts`.
- Structure des dossiers :

```text
app/            Pages (App Router)
  login/        Connexion admin et collaborateur
  admin/        Espace administrateur
  espace/       Espace collaborateur
components/     Composants métier réutilisables
components/ui/  Composants d'interface de base (bouton, champ, modale, tableau...)
lib/            api.ts, mock-data.ts, utilitaires (formatage MAD, dates...)
types/          Types TypeScript partagés
```

## Sécurité (même en démo)

- Un collaborateur ne voit **jamais** les données d'un autre : le matricule vient toujours de la session, jamais de l'URL.
- Les pages `/admin/*` sont réservées aux admins, `/admin/utilisateurs` au `super_admin`.
- Les mots de passe en clair et la session en `localStorage` sont **réservés à la démo** ; avec le backend, ils seront remplacés par bcrypt et un cookie JWT.

## Interface

- Couleurs OCP (vert), design professionnel, thème clair/sombre.
- Responsive ; l'espace collaborateur est pensé d'abord pour le mobile.
- Messages d'erreur clairs, en français.
- Montants toujours affichés au format MAD avec 2 décimales.

## Avant de terminer une tâche

- Vérifier que `npm run build` passe sans erreur.
- Supprimer le code mort, les `console.log` et les imports inutilisés.
