# AGRO – API du Back-end (lots 1 et 2 : compte et profils)

Référence complète : document « AGRO – Contrat d'API des lots 1 et 2 (compte et profils) ».

Base : `http://localhost:3000/api` · JSON · Front : `http://localhost:5173`

## Routes

| Route | Corps | Succès | Erreurs |
|---|---|---|---|
| POST /auth/register | nom, prenom, email et/ou telephone, motDePasse, localisation ; option : latitude + longitude, codeLangue | 201 + user + cookie | 400, 403, 409, 429 |
| POST /auth/login | identifiant (email ou téléphone), motDePasse | 200 + user + cookie | 400, 401, 403, 429 |
| GET /auth/me | aucun (cookie) | 200 + user | 401, 403 |
| POST /auth/logout | aucun | 204 | 403 |
| POST /profils | `{ type, organisation?, details? }` | 201 `{ profil }` | 400, 401, 403, 409 |
| GET /profils/:id | aucun | 200 `{ profil }` | 401, 403, 404 |
| PATCH /profils/:id | `{ organisation?, details? }` | 200 `{ profil }` | 400, 401, 403, 404 |

Types de profil : `AGRICULTEUR`, `PROPRIETAIRE`, `COOPERATIVE`, `FOURNISSEUR`, `ONG`.

Un profil par type et par utilisateur. `organisation` est obligatoire pour COOPERATIVE, FOURNISSEUR et ONG.

## Réponse `user`

`id, nom, prenom, email, telephone, localisation, latitude, longitude, codeLangue, role, dateInscription, profils` (valeur absente : `null`).

`profils` : profils actifs, au format `{ id, type, nomOrganisation }`.

## Erreurs

```json
{
  "statusCode": 400,
  "message": "Données invalides",
  "errors": [
    { "champ": "organisation.nom", "message": "..." }
  ]
}
```

`errors` accompagne les erreurs de champ (400, 409). Les champs imbriqués portent un chemin à points.

## Sécurité

- Cookie `agro_session` : JWT, HttpOnly, SameSite=Lax, 7 jours, Secure en production.
- Le Front envoie `credentials: 'include'`.
- POST/PUT/PATCH/DELETE : origine différente, ou absente avec le cookie : 403.
- Limites : inscription 20/heure par IP ; connexion 10/15 min par IP + identifiant.
- Mots de passe hachés avec Argon2id.

## Variables `.env` (jamais sur GitHub)

`DATABASE_URL`, `JWT_SECRET`, `ADMIN_NOM`, `ADMIN_PRENOM`, `ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE`, `ADMIN_LOCALISATION`

Optionnelles : `PORT`, `NODE_ENV`, `LIMITE_REGISTER_MAX`, `LIMITE_REGISTER_MINUTES`, `LIMITE_LOGIN_MAX`, `LIMITE_LOGIN_MINUTES`

Aucune nouvelle variable `.env` n'est nécessaire pour le lot 2.

## Installation

Prérequis : PostgreSQL démarré, base `agro_db` créée et fichier `.env` correctement renseigné.

Dans le dossier `backend/`, chaque membre de l'équipe doit exécuter les commandes suivantes :

```bash
npm install
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx prisma db seed --config prisma7.config.ts
npm run start:dev
```

**Important :** `npx prisma migrate deploy --config prisma7.config.ts` applique les migrations enregistrées dans le projet, y compris celles du lot 2 qui créent les tables nécessaires à la gestion des profils.

Il faut exécuter cette commande après avoir récupéré les dernières modifications du dépôt et avant de démarrer le serveur.

Le fichier `.env` existant reste inchangé : aucune nouvelle variable n'est requise pour le lot 2.