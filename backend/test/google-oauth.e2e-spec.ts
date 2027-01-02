import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { App } from 'supertest/types';
import { AuthModule } from '../src/auth/auth.module';
import { VERIFIEUR_GOOGLE } from '../src/auth/google/google-verifier';
import type { VerifieurGoogleOAuth } from '../src/auth/google/google-verifier';
import {
  limiteConnexion,
  limiteGoogleCallback,
  limiteGoogleComplete,
  limiteGoogleStart,
} from '../src/auth/limite';
import { hacherMotDePasse } from '../src/auth/utils/mot-de-passe.util';
import { controleOrigine } from '../src/common/csrf';
import { validation } from '../src/common/validation';
import { Prisma } from '../src/generated/prisma/client';
import { PrismaService } from '../src/prisma/prisma.service';
import { ProfilsModule } from '../src/profils/profils.module';

// Base PostgreSQL simulée en mémoire pour tester les contrats HTTP complets + concurrence sans serveur PG local
function creerPrismaMemoire() {
  let seqUser = 1;
  let seqExt = 1;
  let seqProfil = 1;
  const utilisateurs = new Map<number, any>();
  const comptesExternes = new Map<number, any>();
  const profils = new Map<number, any>();
  const langues = new Map<string, any>([
    ['fr', { idLangue: 1, codeLangue: 'fr', nomLangue: 'Français', supportVocal: true, actif: true }],
  ]);

  const erreurP2002 = () =>
    new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
      code: 'P2002',
      clientVersion: '7.10.1',
    });

  const hydrater = (u: any, include?: any) => {
    if (!u) return null;
    const out: any = { ...u };
    if (include?.langue) {
      out.langue = [...langues.values()].find((l) => l.idLangue === u.idLangue);
    }
    if (include?.profils) {
      out.profils = [...profils.values()]
        .filter((p) => p.idUtilisateur === u.idUtilisateur && p.statutProfil === 'ACTIF')
        .sort((a, b) => a.idProfil - b.idProfil)
        .map((p) => ({ ...p, organisation: p.organisation ?? null }));
    }
    return out;
  };

  const api: any = {
    langue: {
      findUnique: ({ where }: any) => Promise.resolve(langues.get(where.codeLangue) ?? null),
    },
    utilisateur: {
      findUnique: ({ where, include }: any) => {
        const list = [...utilisateurs.values()];
        const u = where.idUtilisateur
          ? utilisateurs.get(where.idUtilisateur)
          : where.email
            ? list.find((x) => x.email === where.email)
            : list.find((x) => x.telephone === where.telephone);
        return Promise.resolve(hydrater(u, include));
      },
      findUniqueOrThrow: ({ where, include }: any) => {
        const u = utilisateurs.get(where.idUtilisateur);
        if (!u) return Promise.reject(new Error('Not found'));
        return Promise.resolve(hydrater(u, include));
      },
      create: ({ data, include }: any) => {
        const list = [...utilisateurs.values()];
        if (data.email && list.some((x) => x.email === data.email)) return Promise.reject(erreurP2002());
        if (data.telephone && list.some((x) => x.telephone === data.telephone)) return Promise.reject(erreurP2002());
        const u = {
          idUtilisateur: seqUser++,
          roleCompte: 'USER',
          statutCompte: 'ACTIF',
          dateInscription: new Date('2027-01-01T00:00:00.000Z'),
          photoProfil: null,
          motDePasseModifieLe: null,
          ...data,
          latitude: data.latitude != null ? { toNumber: () => Number(data.latitude) } : null,
          longitude: data.longitude != null ? { toNumber: () => Number(data.longitude) } : null,
        };
        utilisateurs.set(u.idUtilisateur, u);
        return Promise.resolve(hydrater(u, include));
      },
    },
    compteExterne: {
      findUnique: ({ where, include }: any) => {
        const list = [...comptesExternes.values()];
        let c: any = null;
        if (where.fournisseur_identifiantExterne) {
          c = list.find(
            (x) =>
              x.fournisseur === where.fournisseur_identifiantExterne.fournisseur &&
              x.identifiantExterne === where.fournisseur_identifiantExterne.identifiantExterne,
          );
        } else if (where.idUtilisateur_fournisseur) {
          c = list.find(
            (x) =>
              x.idUtilisateur === where.idUtilisateur_fournisseur.idUtilisateur &&
              x.fournisseur === where.idUtilisateur_fournisseur.fournisseur,
          );
        }
        if (!c) return Promise.resolve(null);
        return Promise.resolve(
          include?.utilisateur ? { ...c, utilisateur: utilisateurs.get(c.idUtilisateur) } : c,
        );
      },
      create: ({ data }: any) => {
        const list = [...comptesExternes.values()];
        if (
          list.some(
            (x) => x.fournisseur === data.fournisseur && x.identifiantExterne === data.identifiantExterne,
          ) ||
          list.some(
            (x) => x.idUtilisateur === data.idUtilisateur && x.fournisseur === data.fournisseur,
          )
        ) {
          return Promise.reject(erreurP2002());
        }
        const c = { idCompteExterne: seqExt++, dateLiaison: new Date(), ...data };
        comptesExternes.set(c.idCompteExterne, c);
        return Promise.resolve(c);
      },
    },
    profil: {
      create: ({ data }: any) => {
        const p = {
          idProfil: seqProfil++,
          idUtilisateur: data.idUtilisateur,
          typeProfil: data.typeProfil,
          statutProfil: 'ACTIF',
          dateCreation: new Date('2027-01-01T00:00:00.000Z'),
          organisation: null,
        };
        profils.set(p.idProfil, p);
        return Promise.resolve(p);
      },
      findUnique: ({ where }: any) => {
        const p = profils.get(where.idProfil);
        return Promise.resolve(p ?? null);
      },
    },
    codeOtp: {
      findFirst: () => Promise.resolve(null),
      updateMany: () => Promise.resolve({ count: 0 }),
      create: () => Promise.resolve({}),
    },
    $transaction: async (fn: any) => {
      if (typeof fn === 'function') {
        return fn(api);
      }
      return Promise.all(fn);
    },
    _seed: { utilisateurs, comptesExternes, profils },
  };
  return api;
}

function extraireCookie(res: request.Response, nom: string): string | undefined {
  const header = res.headers['set-cookie'] as string[] | string | undefined;
  const list = Array.isArray(header) ? header : header ? [header] : [];
  const ligne = list.find((l) => l.startsWith(`${nom}=`));
  return ligne ? ligne.split(';')[0] : undefined;
}

function extraireSetCookieLigne(res: request.Response, nom: string): string | undefined {
  const header = res.headers['set-cookie'] as string[] | string | undefined;
  const list = Array.isArray(header) ? header : header ? [header] : [];
  return list.find((l) => l.startsWith(`${nom}=`));
}

describe('Lot 3b — Contrats HTTP complets & non-régression Lots 1/2/2b/3a', () => {
  let app: INestApplication<App>;
  let prismaMock: ReturnType<typeof creerPrismaMemoire>;
  let mockIdentite: { idGoogle: string; email: string; prenom: string; nom: string };

  beforeAll(async () => {
    process.env.JWT_SECRET = 'jwt-e2e-secret-tres-long-au-moins-32-chars!';
    process.env.OAUTH_COOKIE_SECRET = 'oauth-e2e-secret-distinct-au-moins-32-chars!';
    process.env.GOOGLE_CLIENT_ID = 'google-client-id-e2e';
    process.env.GOOGLE_CLIENT_SECRET = 'google-client-secret-e2e';
    process.env.GOOGLE_REDIRECT_URI = 'http://localhost:3000/api/auth/google/callback';
    process.env.FRONT_URL = 'http://localhost:5173';
    process.env.NODE_ENV = 'test';

    prismaMock = creerPrismaMemoire();
    mockIdentite = {
      idGoogle: 'google-sub-new-user',
      email: 'kadiatou@gmail.com',
      prenom: 'Kadiatou',
      nom: 'Camara',
    };

    const verifieurMock: VerifieurGoogleOAuth = {
      genererPkce: () => ({
        state: 'state-e2e-unique',
        nonce: 'nonce-e2e-unique',
        codeVerifier: 'verifier-e2e-unique',
        codeChallenge: 'challenge-e2e-unique',
      }),
      construireUrlAutorisation: (pkce) =>
        `https://accounts.google.com/o/oauth2/v2/auth?scope=openid+email+profile&state=${pkce.state}&nonce=${pkce.nonce}&code_challenge=${pkce.codeChallenge}&code_challenge_method=S256`,
      echangerEtVerifierIdToken: () => Promise.resolve({ ...mockIdentite }),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true, ignoreEnvFile: true }),
        AuthModule,
        ProfilsModule,
      ],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .overrideProvider(VERIFIEUR_GOOGLE)
      .useValue(verifieurMock)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.use(cookieParser());
    app.use(controleOrigine);
    app.useGlobalPipes(validation);
    await app.init();
  });

  beforeEach(() => {
    limiteGoogleStart.reinitialiser();
    limiteGoogleCallback.reinitialiser();
    limiteGoogleComplete.reinitialiser();
    limiteConnexion.reinitialiser();
  });

  afterAll(async () => {
    await app.close();
  });

  it('parcours complet nouvel utilisateur Google : start → callback → pending → complete (201, profils: []) → /me → profil facultatif → login 401 sans mot de passe', async () => {
    // 1. start
    const startRes = await request(app.getHttpServer()).get('/api/auth/google/start').expect(302);
    expect(startRes.headers.location).toContain('code_challenge_method=S256');
    expect(startRes.headers.location).toContain('scope=openid+email+profile');
    const oauthCookie = extraireCookie(startRes, 'agro_oauth');
    const oauthLigne = extraireSetCookieLigne(startRes, 'agro_oauth');
    expect(oauthCookie).toBeDefined();
    expect(oauthLigne).toContain('HttpOnly');
    expect(oauthLigne).toContain('SameSite=Lax');
    expect(oauthLigne).toContain('Path=/api/auth/google');

    // 2. pending sans cookie → 401
    await request(app.getHttpServer()).get('/api/auth/google/pending').expect(401);

    // 3. callback avec state invalide → supprime agro_oauth et redirige erreur
    const badCb = await request(app.getHttpServer())
      .get('/api/auth/google/callback?code=ok&state=faux-state')
      .set('Cookie', [oauthCookie!])
      .expect(302);
    expect(badCb.headers.location).toBe('http://localhost:5173/connexion?google=erreur');
    expect(extraireSetCookieLigne(badCb, 'agro_oauth')).toContain('agro_oauth=;');

    // 4. callback valide → pose agro_google_pending et redirige /inscription/google
    const cbRes = await request(app.getHttpServer())
      .get('/api/auth/google/callback?code=ok&state=state-e2e-unique')
      .set('Cookie', [oauthCookie!])
      .expect(302);
    expect(cbRes.headers.location).toBe('http://localhost:5173/inscription/google');
    expect(extraireSetCookieLigne(cbRes, 'agro_oauth')).toContain('agro_oauth=;');
    const pendingCookie = extraireCookie(cbRes, 'agro_google_pending');
    expect(pendingCookie).toBeDefined();

    // 5. GET /api/auth/google/pending
    const pendRes = await request(app.getHttpServer())
      .get('/api/auth/google/pending')
      .set('Cookie', [pendingCookie!])
      .expect(200);
    expect(pendRes.body).toEqual({
      prenom: 'Kadiatou',
      nom: 'Camara',
      email: 'kadiatou@gmail.com',
    });

    // 6. Origine CSRF interdite sur POST /complete → 403
    await request(app.getHttpServer())
      .post('/api/auth/google/complete')
      .set('Origin', 'https://evil.example')
      .set('Cookie', [pendingCookie!])
      .send({ prenom: 'Kadiatou', nom: 'Camara', localisation: 'Mamou' })
      .expect(403);

    // 7. GPS partiel → 400
    await request(app.getHttpServer())
      .post('/api/auth/google/complete')
      .set('Origin', 'http://localhost:5173')
      .set('Cookie', [pendingCookie!])
      .send({ prenom: 'Kadiatou', nom: 'Camara', localisation: 'Mamou', latitude: 10.37 })
      .expect(400);

    // 8. Deux requêtes concurrentes sur /complete → 1 seule 201, l'autre 409
    const [r1, r2] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/auth/google/complete')
        .set('Origin', 'http://localhost:5173')
        .set('Cookie', [pendingCookie!])
        .send({
          prenom: 'Kadiatou',
          nom: 'Camara',
          localisation: 'Mamou',
          email: 'spoof@evil.com', // ignoré par whitelist + cookie vérifié
          role: 'ADMIN', // ignoré
        }),
      request(app.getHttpServer())
        .post('/api/auth/google/complete')
        .set('Origin', 'http://localhost:5173')
        .set('Cookie', [pendingCookie!])
        .send({
          prenom: 'Kadiatou',
          nom: 'Camara',
          localisation: 'Mamou',
        }),
    ]);

    const codes = [r1.status, r2.status].sort((a, b) => a - b);
    expect(codes).toEqual([201, 409]);

    const succes = r1.status === 201 ? r1 : r2;
    expect(succes.body.user).toMatchObject({
      prenom: 'Kadiatou',
      nom: 'Camara',
      email: 'kadiatou@gmail.com',
      role: 'USER',
      localisation: 'Mamou',
      codeLangue: 'fr',
      profils: [],
    });
    expect(extraireSetCookieLigne(succes, 'agro_google_pending')).toContain('agro_google_pending=;');
    const sessionCookie = extraireCookie(succes, 'agro_session');
    expect(sessionCookie).toBeDefined();

    // 9. GET /api/auth/me avec agro_session issue du flow Google → 200
    const meRes = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', [sessionCookie!])
      .expect(200);
    expect(meRes.body.user.email).toBe('kadiatou@gmail.com');
    expect(meRes.body.user.profils).toEqual([]);

    // 10. Connexion classique sur ce compte sans mot de passe → 401 générique (jamais 500)
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .send({ identifiant: 'kadiatou@gmail.com', motDePasse: 'TestPassword123' })
      .expect(401);
    expect(loginRes.body.message).toBe('Identifiant ou mot de passe incorrect');

    // 11. Création d'un profil facultatif Lot 2 avec la session Google
    await request(app.getHttpServer())
      .post('/api/profils')
      .set('Origin', 'http://localhost:5173')
      .set('Cookie', [sessionCookie!])
      .send({ type: 'AGRICULTEUR' })
      .expect(201);

    const meApresProfil = await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', [sessionCookie!])
      .expect(200);
    expect(meApresProfil.body.user.profils).toHaveLength(1);
    expect(meApresProfil.body.user.profils[0].type).toBe('AGRICULTEUR');

    // 12. Lot 3a (forgot) reste fonctionnel
    const forgotRes = await request(app.getHttpServer())
      .post('/api/auth/password/forgot')
      .set('Origin', 'http://localhost:5173')
      .send({ identifiant: 'kadiatou@gmail.com' })
      .expect(200);
    expect(forgotRes.body.message).toBe('Si un compte existe, un code a été envoyé.');
  });

  it('liaison sans session → 401 ; avec session → lie ; identité déjà liée à un autre compte → deja-lie', async () => {
    await request(app.getHttpServer()).get('/api/auth/google/start?action=link').expect(401);

    // Crée un compte classique Lot 1
    const hash = await hacherMotDePasse('SecretAgro123');
    prismaMock._seed.utilisateurs.set(500, {
      idUtilisateur: 500,
      idLangue: 1,
      nom: 'Sow',
      prenom: 'Ibrahima',
      email: 'ibrahima@agro.gn',
      telephone: null,
      motDePasseHash: hash,
      localisation: 'Labé',
      latitude: null,
      longitude: null,
      roleCompte: 'USER',
      statutCompte: 'ACTIF',
      dateInscription: new Date('2027-01-01T00:00:00.000Z'),
      photoProfil: null,
      motDePasseModifieLe: null,
    });

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('Origin', 'http://localhost:5173')
      .send({ identifiant: 'ibrahima@agro.gn', motDePasse: 'SecretAgro123' })
      .expect(200);
    const sessionIbrahima = extraireCookie(loginRes, 'agro_session')!;

    // E-mail existant non lié via auth normale → compte-existant
    mockIdentite = {
      idGoogle: 'google-sub-ibrahima',
      email: 'ibrahima@agro.gn',
      prenom: 'Ibrahima',
      nom: 'Sow',
    };
    const sAuth = await request(app.getHttpServer()).get('/api/auth/google/start').expect(302);
    const cbExistant = await request(app.getHttpServer())
      .get('/api/auth/google/callback?code=c&state=state-e2e-unique')
      .set('Cookie', [extraireCookie(sAuth, 'agro_oauth')!])
      .expect(302);
    expect(cbExistant.headers.location).toBe('http://localhost:5173/connexion?google=compte-existant');

    // Liaison réussie depuis la session Ibrahima
    const sLink = await request(app.getHttpServer())
      .get('/api/auth/google/start?action=link')
      .set('Cookie', [sessionIbrahima])
      .expect(302);
    const cbLink = await request(app.getHttpServer())
      .get('/api/auth/google/callback?code=c&state=state-e2e-unique')
      .set('Cookie', [sessionIbrahima, extraireCookie(sLink, 'agro_oauth')!])
      .expect(302);
    expect(cbLink.headers.location).toBe('http://localhost:5173/profil?google=lie');

    // Liaison sans session au callback (session expirée pendant le flow) → /profil?google=erreur
    const sLinkExp = await request(app.getHttpServer())
      .get('/api/auth/google/start?action=link')
      .set('Cookie', [sessionIbrahima])
      .expect(302);
    const cbLinkExp = await request(app.getHttpServer())
      .get('/api/auth/google/callback?code=c&state=state-e2e-unique')
      .set('Cookie', [extraireCookie(sLinkExp, 'agro_oauth')!])
      .expect(302);
    expect(cbLinkExp.headers.location).toBe('http://localhost:5173/profil?google=erreur');
  });

  it('applique les limites 429 sur start (30), callback (30) et complete (10)', async () => {
    for (let i = 0; i < 30; i++) {
      await request(app.getHttpServer()).get('/api/auth/google/start').expect(302);
    }
    await request(app.getHttpServer()).get('/api/auth/google/start').expect(429);

    for (let i = 0; i < 30; i++) {
      await request(app.getHttpServer()).get('/api/auth/google/callback').expect(302);
    }
    await request(app.getHttpServer()).get('/api/auth/google/callback').expect(429);

    for (let i = 0; i < 10; i++) {
      await request(app.getHttpServer())
        .post('/api/auth/google/complete')
        .set('Origin', 'http://localhost:5173')
        .send({ prenom: 'A', nom: 'B', localisation: 'Mamou' })
        .expect(401);
    }
    await request(app.getHttpServer())
      .post('/api/auth/google/complete')
      .set('Origin', 'http://localhost:5173')
      .send({ prenom: 'A', nom: 'B', localisation: 'Mamou' })
      .expect(429);
  });
});
