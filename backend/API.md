# AGRO – API du lot 1 : gestion du compte

**Base :** `http://localhost:3000/api`  
**Format :** JSON  
**Front-end :** `http://localhost:5173`

## 1. Routes disponibles

| Méthode | Route | Corps de la requête | Succès | Erreurs |
|---|---|---|---|---|
| POST | `/auth/register` | `nom`, `prenom`, `email` et/ou `telephone`, `motDePasse`, `localisation` ; option : `latitude`, `longitude`, `codeLangue` | 201 + user + cookie | 400, 403, 409, 429 |
| POST | `/auth/login` | `identifiant` (email ou téléphone), `motDePasse` | 200 + user + cookie | 400, 401, 403, 429 |
| GET | `/auth/me` | Aucun (cookie) | 200 + user | 401, 403 |
| POST | `/auth/logout` | Aucun | 204 | 403 |

## 2. Exemple d'inscription

```json
{
  "nom": "Diallo",
  "prenom": "Moussa",
  "telephone": "+224 622 00 00 00",
  "motDePasse": "motdepasse123",
  "localisation": "Mamou, Guinée"
}
```

## 3. Format de la réponse

La réponse contient un objet `user` avec les champs suivants :

`id`, `nom`, `prenom`, `email`, `telephone`, `localisation`, `latitude`, `longitude`, `codeLangue`, `role`, `dateInscription`.

Les valeurs absentes sont renvoyées à `null`.

Aucun mot de passe ou hash de mot de passe n'est exposé dans la réponse.

## 4. Format des erreurs

Exemple :

```json
{
  "statusCode": 400,
  "message": "Données invalides",
  "errors": [
    {
      "champ": "motDePasse",
      "message": "..."
    }
  ]
}
```

Le champ `errors` accompagne les erreurs de validation de champ (400, 409).

## 5. Sécurité

- Cookie `agro_session` : JWT, HttpOnly, SameSite=Lax, durée de 7 jours.
- Attribut Secure activé en production.
- Le Front-end doit envoyer `credentials: 'include'` avec les requêtes nécessitant la session.
- Les requêtes POST, PUT, PATCH et DELETE sont protégées contre les origines non autorisées. Une origine différente ou absente avec le cookie entraîne une erreur 403.
- Limite d'inscription : 20 requêtes par heure et par adresse IP.
- Limite de connexion : 10 tentatives toutes les 15 minutes par IP et identifiant.
- Les mots de passe sont hachés avec Argon2id.

## 6. Variables d'environnement

Les variables suivantes doivent être configurées dans le fichier `.env`, qui ne doit jamais être publié sur GitHub :

```env
DATABASE_URL=
JWT_SECRET=
ADMIN_NOM=
ADMIN_PRENOM=
ADMIN_EMAIL=
ADMIN_MOT_DE_PASSE=
ADMIN_LOCALISATION=
```

Variables optionnelles :

`PORT`, `NODE_ENV`, `LIMITE_REGISTER_MAX`, `LIMITE_REGISTER_MINUTES`, `LIMITE_LOGIN_MAX`, `LIMITE_LOGIN_MINUTES`.

## 7. Installation et démarrage

Prérequis :
- PostgreSQL démarré.
- Base de données `agro_db` créée.
- Fichier `.env` correctement configuré.

Depuis le dossier `backend/`, exécuter :

```bash
npm install
npx prisma migrate dev --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npx prisma db seed --config prisma7.config.ts
npm run start:dev
```