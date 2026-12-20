
# 🍑 Abricot.co — Gestion collaborative de projets

Application SaaS de gestion de projets et de tâches, développée dans le cadre du parcours Développeur Fullstack JavaScript d'OpenClassrooms.

Ce projet complète le starter back-end Full JS fourni par OpenClassrooms et intègre une interface Next.js connectée à une API REST Express.

## Fonctionnalités

- Inscription, connexion et déconnexion.
- Gestion du profil et du mot de passe.
- Réinitialisation du mot de passe par e-mail.
- Création, modification et suppression des projets.
- Gestion des administrateurs et des contributeurs.
- Gestion des tâches, des priorités et des échéances.
- Assignation à plusieurs utilisateurs.
- Gestion des commentaires.
- Tableau de bord personnel avec trois vues :
  - Liste des tâches par urgence.
  - Kanban mensuel avec glisser-déposer et alternative au déplacement.
  - Regroupement des tâches par projet.
- Affichage optionnel des tâches annulées.
- Interface responsive.
- Documentation interactive de l'API avec Swagger.

## Stack technique

| Front-end | Back-end | Outils |
|---|---|---|
| Next.js 16 | Node.js | Git / GitHub |
| React 19 | Express 5 | ESLint |
| TypeScript | Prisma 6 | Swagger / OpenAPI |
| Tailwind CSS 4 | SQLite | Docker / Mailpit |

## Installation

### Prérequis

- Node.js 22 recommandé.
- npm.
- Git.
- Docker et Docker Compose pour la messagerie de développement.

### 1. Cloner le dépôt

```bash
git clone https://github.com/auraweb74-S/P4-option-full-JS-dfs-Front-end-avanc-.git abricot
cd abricot
```

### 2. Configurer le back-end

```bash
cp .env.example .env
npm ci
```

Générer un secret JWT aléatoire :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Remplacer la valeur de `JWT_SECRET` dans `.env` par le secret généré.

Initialiser la base de données :

```bash
npm run setup
```

Cette commande génère le client Prisma, applique les migrations et initialise les données de démonstration.

**Attention :** le script de seed supprime les données existantes avant de recréer les données de test. Ne pas l'utiliser sur une base contenant des données à conserver.

### 3. Démarrer Mailpit

Depuis la racine du dépôt :

```bash
docker compose up -d mailpit
```

Mailpit permet de consulter les e-mails de réinitialisation de mot de passe sans envoyer de véritables e-mails.

### 4. Démarrer l'API

```bash
npm run dev
```

### 5. Configurer et démarrer le front-end

Dans un second terminal :

```bash
cd frontend
cp .env.example .env.local
npm ci
npm run dev
```

La variable `API_URL` permet au serveur Next.js de communiquer avec l'API Express.

## Services disponibles

| Service | Adresse |
|---|---|
| Application | http://localhost:3000 |
| API REST | http://localhost:8000 |
| Swagger | http://localhost:8000/api-docs |
| Spécification OpenAPI JSON | http://localhost:8000/api-docs.json |
| Santé de l'API | http://localhost:8000/health |
| Mailpit | http://localhost:8025 |

## Comptes de démonstration

Tous les comptes du seed utilisent le mot de passe `P@ssword123`.

| Utilisateur | Adresse e-mail | Rôle dans le projet E-commerce |
|---|---|---|
| Alice Martin | alice@example.com | Propriétaire |
| Bob Dupont | bob@example.com | Administrateur |
| Caroline Leroy | caroline@example.com | Contributrice |
| Emma Rousseau | emma@example.com | Non-membre |

Ces comptes permettent notamment de tester les différents niveaux d'autorisation.

Les rôles sont propres à chaque projet et non au compte utilisateur.

## Architecture générale

```mermaid
flowchart TD
    U[Navigateur utilisateur]
    N[Next.js / React]
    C[Cookie de session HttpOnly]
    E[API REST Express]
    M[Middlewares et autorisations]
    CT[Contrôleurs]
    P[Prisma ORM]
    DB[(SQLite)]
    SMTP[Mailpit - SMTP]

    U <--> N
    N <--> C
    N <-->|HTTP JSON et JWT Bearer| E
    E --> M
    M --> CT
    CT --> P
    P <--> DB
    CT --> SMTP
```

Le front-end gère l'interface, la navigation et les interactions utilisateur.

Le serveur Next.js communique avec l'API Express, qui centralise la validation, les règles métier et les contrôles d'accès.

Prisma assure l'accès à la base de données SQLite.

Cette séparation permet de développer et de maintenir indépendamment les deux parties de l'application.

## Structure du projet

```text
abricot/
├── frontend/
│   ├── src/
│   │   ├── actions/          # Server Actions
│   │   ├── app/              # Pages et layouts Next.js
│   │   ├── components/       # Composants React
│   │   ├── lib/              # Communication API et fonctions utilitaires
│   │   └── types/            # Types TypeScript
│   ├── package.json
│   └── .env.example
├── prisma/
│   ├── migrations/
│   └── schema.prisma
├── scripts/
│   └── seed.js
├── src/
│   ├── config/            # Configuration Swagger
│   ├── controllers/       # Logique métier des endpoints
│   ├── lib/               # Client Prisma
│   ├── middleware/        # Authentification et contrôle d'accès
│   ├── routes/            # Routes REST et annotations OpenAPI
│   ├── services/          # Services externes
│   ├── utils/             # Validation, permissions et tri
│   ├── app.js
│   └── index.js
├── api.http
├── compose.yaml
├── .env.example
└── package.json
```

## Modèle de données

Le modèle Prisma repose principalement sur les entités suivantes :

```mermaid
erDiagram
    User ||--o{ Project : possede
    User ||--o{ ProjectMember : participe
    Project ||--o{ ProjectMember : contient
    Project ||--o{ Task : contient
    User ||--o{ Task : cree
    User ||--o{ TaskAssignee : est_assigne
    Task ||--o{ TaskAssignee : possede
    Task ||--o{ Comment : contient
    User ||--o{ Comment : redige
```

Les tables de liaison permettent de gérer plusieurs membres par projet et plusieurs utilisateurs assignés à une tâche.

Certaines opérations comprenant plusieurs écritures utilisent des transactions Prisma afin de garantir leur atomicité.

## Droits d'accès

| Action | Propriétaire | Administrateur | Contributeur | Non-membre |
|---|:---:|:---:|:---:|:---:|
| Créer son propre projet | Oui | Oui | Oui | Oui |
| Consulter le projet | Oui | Oui | Oui | Non |
| Modifier le projet | Oui | Oui | Non | Non |
| Supprimer le projet | Oui | Non | Non | Non |
| Ajouter ou retirer un contributeur | Oui | Oui | Non | Non |
| Ajouter ou retirer un administrateur | Oui | Non | Non | Non |
| Créer, modifier ou supprimer une tâche | Oui | Oui | Oui | Non |
| Ajouter un commentaire | Oui | Oui | Oui | Non |
| Modifier un commentaire | Auteur | Auteur | Auteur | Non |
| Supprimer un commentaire | Oui | Oui | Auteur | Non |

Le propriétaire est exposé avec le rôle `ADMIN` dans le champ `userRole`.

La distinction entre propriétaire et administrateur reste vérifiée côté serveur pour les opérations sensibles.

## API REST

La documentation complète des paramètres, schémas, réponses et erreurs est disponible dans Swagger.

### Authentification

| Méthode | Route |
|---|---|
| POST | `/auth/register` |
| POST | `/auth/login` |
| GET / PUT | `/auth/profile` |
| PUT | `/auth/password` |
| POST | `/auth/forgot-password` |
| POST | `/auth/reset-password` |

### Projets et contributeurs

| Méthode | Route |
|---|---|
| GET / POST | `/projects` |
| GET / PUT / DELETE | `/projects/:id` |
| POST | `/projects/:id/contributors` |
| DELETE | `/projects/:id/contributors/:userId` |
| GET | `/users/search?query=` |

### Tâches et commentaires

| Méthode | Route |
|---|---|
| GET / POST | `/projects/:id/tasks` |
| GET / PUT / DELETE | `/projects/:id/tasks/:taskId` |
| GET / POST | `/projects/:id/tasks/:taskId/comments` |
| GET / PUT / DELETE | `/projects/:id/tasks/:taskId/comments/:commentId` |

### Tableau de bord

| Méthode | Route |
|---|---|
| GET | `/dashboard/assigned-tasks` |
| GET | `/dashboard/projects-with-tasks` |
| GET | `/dashboard/stats` |

Les tâches sont triées par priorité, puis par date d'échéance.

Les tâches annulées sont masquées par défaut dans le tableau de bord.

## Authentification et sécurité

Les mécanismes mis en place comprennent notamment :

- Hachage des mots de passe avec bcrypt.
- Authentification par JWT.
- Cookie de session HttpOnly, SameSite Lax et Secure en production.
- Validation des données côté serveur.
- Contrôles d'accès aux projets, tâches et commentaires.
- Prévention des accès à des ressources d'autres projets (BOLA).
- Vérification de l'appartenance des utilisateurs assignés au projet.
- Configuration des origines CORS.
- En-têtes de sécurité avec Helmet.
- Limitation des requêtes sur les routes de réinitialisation du mot de passe.
- Tokens de réinitialisation aléatoires, hachés, temporaires et à usage unique.
- Invalidation des anciens JWT après réinitialisation du mot de passe.
- Gestion centralisée des erreurs.

Les secrets et les fichiers de base de données locale ne doivent pas être versionnés.

La configuration actuelle est destinée au développement local. Un déploiement en production nécessiterait notamment HTTPS et une configuration adaptée de la messagerie.

## Bibliothèques principales

| Bibliothèque | Justification |
|---|---|
| Next.js / React / React DOM | Interface, composants, navigation et rendu serveur |
| TypeScript | Typage et détection statique des erreurs |
| Tailwind CSS / intégration Turbopack | Styles et mise en page responsive |
| Express | Construction et organisation de l'API REST |
| Prisma / Prisma Client | ORM, migrations et requêtes |
| bcryptjs | Hachage des mots de passe |
| jsonwebtoken | Signature et vérification des JWT |
| cors | Configuration des requêtes cross-origin |
| helmet | En-têtes HTTP de sécurité |
| express-rate-limit | Limitation du nombre de requêtes |
| dotenv | Chargement des variables d'environnement |
| morgan | Journalisation des requêtes HTTP |
| nodemailer | Envoi d'e-mails SMTP |
| swagger-jsdoc | Génération de la spécification OpenAPI |
| swagger-ui-express | Interface interactive de documentation |
| ESLint et ses configurations | Analyse statique et qualité du code |
| Nodemon | Redémarrage automatique de l'API en développement |
| @types/node, @types/react, @types/react-dom | Définitions de types |
| globals | Déclaration des variables globales pour ESLint |

## Tests et qualité

Le fichier `api.http` contient les scénarios de tests manuels de l'API, exécutables avec l'extension REST Client de VS Code.

Ils couvrent notamment :

- Authentification.
- Opérations CRUD sur les tâches et commentaires.
- Permissions des différents utilisateurs.
- Tentatives d'accès à des ressources non autorisées.
- Validation des assignations.
- Réinitialisation du mot de passe.
- Gestion des membres des projets.

Après une nouvelle initialisation de la base, adapter les identifiants `projectId` et `otherProjectId` du fichier `api.http` aux identifiants des projets générés par le seed.

Exécuter les connexions avant les requêtes authentifiées, puis suivre l'ordre des scénarios.

### Vérifications du back-end

```bash
npm run lint
npx prisma validate
npm audit --omit=dev
```

### Vérifications du front-end

```bash
cd frontend
npm run lint
npx tsc --noEmit
npm run build
npm audit --omit=dev
```

### État de l'audit des dépendances au 21 décembre 2026

- Front-end : aucune vulnérabilité signalée par l'audit hors dépendances de développement.
- Back-end : 7 vulnérabilités signalées, dont 4 élevées et 3 modérées.

Les vulnérabilités résiduelles concernent notamment des dépendances transitives liées à Prisma et Swagger.

La migration majeure vers Prisma 7 n'a pas été effectuée afin de préserver la compatibilité avec le starter.

Ces risques restent à analyser et à traiter. Les résultats de npm audit ne constituent pas une garantie de sécurité complète.

## Gestion de version et collaboration

Le développement suit une organisation par branches :

- `main` : version de référence.
- `feature/*` : nouvelles fonctionnalités.
- `fix/*` : corrections.
- `docs/*` : documentation.

Les modifications sont intégrées par pull requests.

Les messages de commit suivent la convention Conventional Commits.

La revue de la pull request initiale fournie par OpenClassrooms est disponible ici :

[PR #2 — Revue de la lecture des tâches](https://github.com/auraweb74-S/P4-option-full-JS-dfs-Front-end-avanc-/pull/2)

## Perspectives et limites

- Finalisation de l'audit WCAG 2.1 AA.
- Mesures Lighthouse et vérification des performances.
- Analyse et correction des vulnérabilités résiduelles.
- Validation de l'installation depuis un clone vierge.
- Automatisation des tests unitaires, d'intégration et end-to-end.
- Intégration continue avec GitHub Actions.
- Génération de tâches assistée par IA (bonus optionnel).

## Auteur

Steve Saunier — Développeur web Fullstack JavaScript / TypeScript.

Projet pédagogique réalisé dans le cadre de la formation OpenClassrooms, à partir du starter fourni.
