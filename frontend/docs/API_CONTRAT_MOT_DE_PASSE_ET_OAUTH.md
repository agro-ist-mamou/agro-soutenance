# Contrat d’API proposé — Réinitialisation du mot de passe & Authentification OAuth 2.0 (AGRO)

> **Statut : Proposition technique destinée à l’équipe backend.**
> À la date de rédaction, l’audit en lecture seule du dossier `backend/` confirme qu’aucune route `auth`, de réinitialisation de mot de passe ou d’OAuth 2.0 n’est encore enregistrée. Le frontend AGRO appelle déjà les routes `POST` de réinitialisation décrites ci-dessous et affiche honnêtement un message d’indisponibilité tant qu’elles renvoient `404`/`501`. **Aucune simulation de succès n’est effectuée côté client.**

---

## 1. Conventions générales

- **Préfixe global** : `/api` (aligné avec `backend/src/main.ts` et `frontend/src/services/api/endpoints.js`).
- **Format d’échange** : `Content-Type: application/json; charset=utf-8`.
- **Format d’erreur unifié** (aligné avec `frontend/src/services/api/apiClient.js`) :

```json
{
  "statusCode": 400,
  "message": "Description claire et localisée en français.",
  "errors": [
    {
      "champ": "email",
      "message": "Adresse e-mail invalide."
    }
  ]
}
```

- **Règle sur les mots de passe** : ne **jamais** appliquer `.trim()` sur `nouveauMotDePasse` ou `confirmationMotDePasse`. Longueur attendue : **8 à 128 caractères** (espaces inclus). Hachage fort côté serveur (`Argon2id` recommandé, ou `bcrypt` avec coût adapté ≥ 12).

---

## 2. Réinitialisation du mot de passe

### 2.1. Principes de sécurité obligatoires

1. **Transmission du jeton par corps de requête `POST` uniquement** :
   - Le jeton ne doit **jamais** transiter dans la query string d’une requête `GET` vers l’API (`/api/auth/reset-password?token=...` est **interdit**) afin d’éviter toute fuite dans les journaux d’accès serveur, historiques proxy, en-têtes `Referer` ou logs CDN.
   - Côté email, le lien dirigera vers la route frontend `/reset-password#token=<TOKEN_BRUT>` (fragment `#` jamais envoyé au serveur HTTP). Dès le montage du composant, `ResetPasswordPage.jsx` extrait le jeton en mémoire puis nettoie immédiatement l’URL via `window.history.replaceState`.
2. **Génération & stockage du jeton** :
   - Jeton généré via CSPRNG avec au moins **256 bits d’entropie** (32 octets aléatoires encodés en base64url, soit ~43 caractères).
   - **Jamais stocké en clair en base de données** : conserver uniquement `SHA-256(token)` ou `HMAC-SHA256(serverSecret, token)`.
   - Comparaison en temps constant (`crypto.timingSafeEqual`).
3. **Durée de validité (TTL) courte** :
   - **15 à 30 minutes** maximum (`expiresAt`).
   - Rejeter tout jeton expiré même s’il n’a jamais été utilisé.
4. **Usage unique** :
   - Stocker un horodatage `usedAt` (nullable).
   - Lors de `POST /api/auth/reset-password`, effectuer une mise à jour **atomique en transaction** (`WHERE tokenHash = ? AND usedAt IS NULL AND expiresAt > NOW()`).
   - À l’émission d’un nouveau jeton pour un même utilisateur, invalider immédiatement tous ses jetons précédents non utilisés.
5. **Invalidation des sessions actives** :
   - Après modification réussie du mot de passe, révoquer toutes les sessions/refresh tokens existants de l’utilisateur (incrémenter `tokenVersion` ou supprimer les sessions côté base) et nettoyer le cookie de session courant.
6. **Protection anti-énumération** :
   - `POST /api/auth/forgot-password` doit **toujours** renvoyer `202 Accepted` (ou `200 OK`) avec le même message générique, que l’adresse e-mail existe ou non dans la base.
   - Uniformiser les temps de réponse (traitement asynchrone de l’envoi d’e-mail via file d’attente).
7. **Limitation du débit (Rate limiting) & anti-abus** :
   - `POST /api/auth/forgot-password` : max **3 requêtes / 15 min par IP** et **1 requête / 60 s par e-mail normalisé** (plus un plafond quotidien, ex. 5/24h par compte).
   - `POST /api/auth/reset-password/verify` : max **10 requêtes / 15 min par IP**.
   - `POST /api/auth/reset-password` : max **5 tentatives / 15 min par IP** et révocation du jeton après 5 échecs consécutifs.
   - Renvoyer `429 Too Many Requests` avec en-tête `Retry-After`.
8. **Journalisation d’audit sans secrets** :
   - Journaliser l’horodatage, l’IP (tronquée/anonymisée si besoin), `userId` (si connu) et le résultat (`DEMANDE`, `SUCCES`, `JETON_INVALIDE`, `JETON_EXPIRE`, `RATE_LIMIT`).
   - Ne **jamais** journaliser le jeton brut, le mot de passe ni la confirmation.

---

### 2.2. `POST /api/auth/forgot-password`

Déclenche l’envoi d’un e-mail contenant un lien de réinitialisation vers `/reset-password#token=<TOKEN>`.

- **Authentification** : publique.
- **Corps de la requête** :

```json
{
  "email": "moussa@exemple.com"
}
```

- **Validations serveur** :
  - `email` obligatoire, `trim()`, mis en minuscules, format RFC valide, longueur ≤ 150.
- **Réponse `202 Accepted`** (identique que le compte existe ou non) :

```json
{
  "message": "Si un compte est associé à cette adresse e-mail, un lien de réinitialisation vous a été envoyé."
}
```

- **Réponses d’erreur possibles** :
  - `400 Bad Request` : format d’e-mail invalide (`errors: [{ champ: "email", message: "..." }]`).
  - `429 Too Many Requests` : trop de tentatives.
  - `500 Internal Server Error` : erreur serveur générique (sans détail interne).

---

### 2.3. `POST /api/auth/reset-password/verify`

Permet de vérifier si un jeton est encore valide avant d’afficher ou de soumettre le formulaire (utilisé via `authApi.verifyResetToken`).

- **Authentification** : publique.
- **Corps de la requête** :

```json
{
  "token": "string (16 à 256 caractères)"
}
```

- **Réponse `200 OK`** (jeton valide) :

```json
{
  "valide": true,
  "expireDansSecondes": 1420
}
```

- **Réponses d’erreur possibles** :
  - `400 Bad Request` / `410 Gone` : jeton invalide, expiré ou déjà utilisé (message générique recommandé : « Ce lien de réinitialisation est invalide ou a expiré. »).
  - `429 Too Many Requests` : trop de vérifications.

---

### 2.4. `POST /api/auth/reset-password`

Remplace effectivement le mot de passe et invalide le jeton ainsi que les anciennes sessions.

- **Authentification** : publique (protégée par le jeton à usage unique).
- **Corps de la requête** :

```json
{
  "token": "string (16 à 256 caractères)",
  "nouveauMotDePasse": "string (8 à 128 caractères, jamais trimmé)"
}
```

- **Validations serveur** :
  - `token` obligatoire, présent, non expiré (`expiresAt > NOW()`), non consommé (`usedAt IS NULL`).
  - `nouveauMotDePasse` obligatoire, type `string`, 8 à 128 caractères (ne **pas** appliquer `.trim()`).
- **Effets atomiques en transaction Prisma** :
  1. Vérifier et marquer `usedAt = NOW()` sur le jeton.
  2. Mettre à jour le hash du mot de passe de l’utilisateur (`Argon2id`/`bcrypt`).
  3. Révoquer les autres jetons de réinitialisation actifs et toutes les sessions de l’utilisateur.
  4. Envoyer un e-mail de notification de sécurité (« Votre mot de passe AGRO a été modifié »).
- **Réponse `200 OK`** :

```json
{
  "message": "Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter."
}
```

- **Réponses d’erreur possibles** :
  - `400 Bad Request` : validation échouée (`champ: "token"` ou `champ: "nouveauMotDePasse"`).
  - `401 Unauthorized` / `410 Gone` : jeton invalide, expiré ou déjà utilisé.
  - `429 Too Many Requests` : trop de tentatives.

---

### 2.5. Modèle Prisma suggéré (à valider par l’équipe backend)

> Ne pas copier sans revue de l’équipe backend : le fichier `backend/prisma/schema.prisma` n’a pas été modifié par le frontend.

```prisma
model PasswordResetToken {
  id          String    @id @default(cuid())
  userId      String
  tokenHash   String    @unique
  expiresAt   DateTime
  usedAt      DateTime?
  requestedIp String?
  createdAt   DateTime  @default(now())

  @@index([userId, usedAt])
  @@index([expiresAt])
}
```

---

## 3. Connexion via réseaux sociaux (OAuth 2.0)

Le composant `frontend/src/features/auth/components/SocialAuthBar.jsx`, affiché sur `/login` et `/register`, présente :

- **Fournisseurs d’authentification prévus** : **Google**, **Facebook**, **LinkedIn** — visibles avec leurs icônes officielles, la mention explicite **« Bientôt disponible »** et désactivés (`aria-disabled="true"` / aucune simulation de connexion) tant que les routes OAuth backend ne sont pas opérationnelles.

### 3.1. Routes backend proposées

| Fournisseur | Initiation (redirection serveur) | Callback OAuth |
|---|---|---|
| Google | `GET /api/auth/oauth/google` | `GET /api/auth/oauth/google/callback` |
| Facebook | `GET /api/auth/oauth/facebook` | `GET /api/auth/oauth/facebook/callback` |
| LinkedIn | `GET /api/auth/oauth/linkedin` | `GET /api/auth/oauth/linkedin/callback` |

### 3.2. Exigences de sécurité OAuth 2.0

1. **Variables secrètes strictement côté serveur** : `GOOGLE_CLIENT_ID`/`SECRET`, `FACEBOOK_APP_ID`/`SECRET`, `LINKEDIN_CLIENT_ID`/`SECRET` et `OAUTH_CALLBACK_BASE_URL` ne doivent **jamais** être exposés dans `frontend/`.
2. **Protection CSRF (`state`) & PKCE (`S256`)** :
   - Générer un `state` aléatoire (256 bits) stocké dans un cookie `HttpOnly; SameSite=Lax; Secure` à durée courte (5 min) et vérifié en temps constant au callback.
   - Activer PKCE (`code_challenge` / `code_verifier`) pour tous les fournisseurs le supportant.
3. **Liaison de compte sûre** :
   - Ne jamais lier automatiquement un compte OAuth à un compte local existant si l’e-mail renvoyé par le fournisseur n’est **pas vérifié** (`email_verified === true`).
   - En cas de conflit d’e-mail, rediriger vers `/login?oauth_error=EMAIL_CONFLICT` avec un message explicite invitant à se connecter avec le mot de passe puis à lier le fournisseur dans les paramètres du compte.
4. **Session finale alignée sur le lot 1** :
   - Au callback réussi, poser le même cookie de session `HttpOnly` que `POST /api/auth/login` puis rediriger vers `${FRONTEND_ORIGIN}/compte` (sans jamais mettre de jeton de session dans l’URL).
5. **Gestion des erreurs de callback** :
   - Rediriger vers `${FRONTEND_ORIGIN}/login?oauth_error=<CODE>` avec codes normalisés : `ACCESS_DENIED`, `INVALID_STATE`, `EMAIL_UNVERIFIED`, `EMAIL_CONFLICT`, `PROVIDER_UNAVAILABLE`.
6. **Scopes minimaux** :
   - Google : `openid email profile`
   - Facebook : `email public_profile`
   - LinkedIn : `openid profile email`

---

## 4. Points à confirmer avant mise en production

- Fournisseur SMTP / transactionnel pour l’envoi des e-mails de réinitialisation.
- Politique finale sur les délais TTL et les plafonds de rate limiting selon l’environnement (développement vs production).
- Stratégie retenue pour la réinitialisation des comptes inscrits **uniquement par numéro de téléphone** (sans e-mail) — ex. OTP SMS ultérieur.
