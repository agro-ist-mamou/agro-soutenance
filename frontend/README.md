# AGRO — Frontend autonome (`agro-frontend`)

Application web frontend autonome de la plateforme agricole **AGRO** (projet académique — Institut Supérieur de Technologie de Mamou, Guinée), développée en **JavaScript (`.js` / `.jsx`)** avec **React 19**, **Vite 8**, **React Router 8** et **Tailwind CSS v4**.

Ce dossier est totalement indépendant du monorepo d'origine et prêt à être ouvert dans Visual Studio Code.

## Périmètre du Lot 1

- **Inscription** : `/` et `/register` (`POST /auth/register`)
- **Connexion** : `/login` (`POST /auth/login`)
- **Compte connecté** : `/compte` (`GET /auth/me` et `POST /auth/logout`)
- **Routes inconnues** : `* → /` (redirection conservée à l'identique)

Les requêtes API utilisent systématiquement `credentials: 'include'` (cookie `HttpOnly` `agro_session`), sans `localStorage` ni `sessionStorage`. Aucun `trim()` n'est appliqué aux mots de passe.

> **Notes de fidélité aux maquettes** : le sélecteur **Français** (verrouillé sur `fr`, sans appel API) et le lien **Mot de passe oublié ?** (message informatif local uniquement, sans appel API) sont conservés conformément aux maquettes validées.

## Gestion des erreurs `401` / `403`

Fondée exclusivement sur les messages contractuels actuels du Lot 1 (`src/services/api/apiClient.js`) :

- `401` : session expirée, absente ou invalide (efface la session en mémoire).
- `403` `'Ce compte est suspendu'` (`suspended`) ou `'Ce compte est banni'` (`banned`) : efface la session et affiche le message contractuel.
- `403` `'Origine non autorisée'` (`origin`) : **n'efface pas** l'utilisateur en mémoire et ne déclenche aucune déconnexion automatique.
- Cas futurs (`403` permission insuffisante, `403` accès interdit à une ressource) : à raccorder lorsque le backend NestJS définira son contrat définitif.

## État de compatibilité avec le backend NestJS

Le backend NestJS est attendu sur `http://localhost:3000/api` (préfixe global `/api`). Les endpoints `/api/auth/register`, `/api/auth/login`, `/api/auth/me` et `/api/auth/logout` doivent être implémentés côté backend pour valider une authentification réelle de bout en bout.

## Prérequis

- **Node.js** : **22 LTS** recommandé (compatible **20.19+** / **22+**)
- **npm** : **10+**

## Installation

```bash
cd agro-frontend
npm ci
```

*(Pour mettre à jour les dépendances ultérieurement : `npm install`.)*

## Configuration de l'environnement

```bash
cp .env.example .env
```

Sur Windows (PowerShell) :

```powershell
Copy-Item .env.example .env
```

- **Recommandé en développement local** : laissez `VITE_API_URL=/api`. Le proxy configuré dans `vite.config.js` redirige `/api/*` vers `http://localhost:3000/api/*` (cookies `HttpOnly` `SameSite=Lax` sur la même origine `http://localhost:5173`).
- **Option directe** : `VITE_API_URL=http://localhost:3000/api` si le backend autorise explicitement `http://localhost:5173` en CORS avec `credentials: true`.

## Commandes

```bash
# Serveur de développement (http://localhost:5173)
npm run dev

# Tests unitaires natifs (node:test)
npm test

# Vérification ESLint
npm run lint

# Build de production (génère dist/)
npm run build

# Prévisualisation du build de production
npm run preview
```

## Structure du projet

```text
agro-frontend/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── AppProviders.jsx
│   │   └── router.jsx
│   ├── assets/
│   │   └── images/
│   │       ├── farmer-reference-left.jpg
│   │       ├── field-reference-bg.jpg
│   │       └── logo-agro.png
│   ├── components/
│   │   ├── feedback/
│   │   │   ├── ErrorBoundary.jsx
│   │   │   └── GlobalErrorFallback.jsx
│   │   └── forms/
│   │       └── PhoneInput.jsx
│   ├── config/
│   │   └── env.js
│   ├── contexts/
│   │   ├── AuthContext.jsx
│   │   └── authContextValue.js
│   ├── features/
│   │   └── auth/
│   │       ├── api/
│   │       │   └── authApi.js
│   │       ├── hooks/
│   │       │   └── useAuth.js
│   │       ├── pages/
│   │       │   ├── AccountPage.jsx
│   │       │   ├── LoginPage.jsx
│   │       │   └── RegisterPage.jsx
│   │       ├── validations/
│   │       │   ├── authValidation.js
│   │       │   └── authValidation.test.js
│   │       └── index.js
│   ├── layouts/
│   │   └── AuthLayout.jsx
│   ├── routes/
│   │   ├── ProtectedRoute.jsx
│   │   └── PublicRoute.jsx
│   ├── services/
│   │   └── api/
│   │       ├── apiClient.js
│   │       ├── apiClient.test.js
│   │       └── endpoints.js
│   ├── styles/
│   │   └── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── eslint.config.js
├── index.html
├── jsconfig.json
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

*Note : Tailwind CSS v4 est intégré via `@tailwindcss/vite` dans `vite.config.js` (un seul bloc `@theme` dans `src/styles/index.css`). L'alias `@/` pointe vers `src/` dans `vite.config.js` et `jsconfig.json`. Les modules des lots futurs (tableau de bord, location d'engins, troc, conseils IA, hors ligne, multilingue, RBAC) ne sont créés qu'à l'ouverture de leur lot.*
