# AGRO — API du Back-end (lots 1, 2 et 3a)

Référence complète : document « AGRO — Contrat d’API des lots 1, 2 et 3 : compte, profils, récupération et Google ».

Base : `http://localhost:3000/api` · JSON · Front : `http://localhost:5173`

## Routes

| Route | Corps | Succès | Erreurs |
| --- | --- | --- | --- |
| `POST /auth/register` | nom, prenom, email et/ou telephone, motDePasse, localisation ; option : latitude + longitude, codeLangue | 201 + user + cookie | 400, 403, 409, 429 |
| `POST /auth/login` | identifiant (email ou téléphone), motDePasse | 200 + user + cookie | 400, 401, 403, 429 |
| `GET /auth/me` | aucun (cookie) | 200 + user | 401, 403 |
| `POST /auth/logout` | aucun | 204 | 403 |
| `POST /auth/password/forgot` | `{ identifiant }` | `200 { message }` | 400, 403, 429 |
| `POST /auth/password/verify-otp` | `{ identifiant, code }` | `200 { valide: true }` | 400, 403, 429 |
| `POST /auth/password/reset` | `{ identifiant, code, nouveauMotDePasse }` | 204 | 400, 403, 429 |
| `POST /profils` | `{ type, organisation?, details? }` | `201 { profil }` | 400, 401, 403, 409 |
| `GET /profils/:id` | aucun | `200 { profil }` | 401, 403, 404 |
| `PATCH /profils/:id` | `{ organisation?, details? }` | `200 { profil }` | 400, 401, 403, 404 |

Types de profil : `AGRICULTEUR`, `PROPRIETAIRE`, `COOPERATIVE`, `FOURNISSEUR`, `ONG`.

Un profil par type et par utilisateur. `organisation` est obligatoire pour `COOPERATIVE`, `FOURNISSEUR` et `ONG`.

## Mot de passe oublié

- `forgot` répond toujours « Si un compte existe, un code a été envoyé. » Aucun code pour un compte inexistant, suspendu ou banni.
- Code à 6 chiffres, valable 10 minutes, 5 essais, un seul code actif.
- Code refusé : 400, champ `code`, « Code invalide ou expiré. »
- Compte suspendu ou banni après l'envoi du code : `verify-otp` et `reset` répondent la même erreur 400.
- `nouveauMotDePasse` : 8 à 128 caractères.
- Après `reset` : aucune connexion automatique, anciennes sessions refusées (401).
- En développement, le code s'affiche dans le terminal du serveur. En production, le serveur refuse de démarrer sans fournisseur d'envoi.

## Réponse user

`id`, `nom`, `prenom`, `email`, `telephone`, `localisation`, `latitude`, `longitude`, `codeLangue`, `role`, `dateInscription`, `profils` (valeur absente : `null`).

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

- Cookie `agro_session` : JWT, `HttpOnly`, `SameSite=Lax`, 7 jours, `Secure` en production.
- Le Front envoie `credentials: 'include'`.
- `POST`/`PUT`/`PATCH`/`DELETE` : origine différente, ou absente avec le cookie : 403.
- Limites : inscription 20/heure par IP ; connexion 10/15 min par IP + identifiant.
- `forgot` : 5/15 min par IP + identifiant, 10/heure par identifiant, 20/heure par IP.
- `verify-otp` et `reset` : 10/15 min chacune par IP + identifiant.
- Mots de passe et codes hachés avec Argon2.

## Variables `.env` (jamais sur GitHub)

`DATABASE_URL`, `JWT_SECRET`, `ADMIN_NOM`, `ADMIN_PRENOM`, `ADMIN_EMAIL`, `ADMIN_MOT_DE_PASSE`, `ADMIN_LOCALISATION`

Optionnelles : `PORT`, `NODE_ENV`, `LIMITE_REGISTER_MAX`, `LIMITE_REGISTER_MINUTES`, `LIMITE_LOGIN_MAX`, `LIMITE_LOGIN_MINUTES`

## Installation

Prérequis : PostgreSQL démarré, base `agro_db` créée et fichier `.env` correctement renseigné.

Dans le dossier `backend/`, après avoir récupéré les dernières modifications du dépôt :

```bash
npm install
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx prisma db seed --config prisma7.config.ts
npm run start:dev
```
