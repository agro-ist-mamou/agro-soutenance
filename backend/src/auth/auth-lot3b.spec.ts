import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '../generated/prisma/client';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { signerValeurCookie, TYPE_COOKIE_OAUTH, TYPE_COOKIE_PENDING } from './google/google-cookies';
import { GoogleService } from './google/google.service';
import type { VerifieurGoogleOAuth } from './google/google-verifier';
import { hacherMotDePasse } from './utils/mot-de-passe.util';

const JWT_SECRET = 'jwt-secret-test-32-chars-minimum!';
const OAUTH_SECRET = 'oauth-secret-test-32-chars-minimum!';

function utilisateurCompletBase(overrides: Record<string, unknown> = {}) {
  return {
    idUtilisateur: 10,
    idLangue: 1,
    nom: 'Diallo',
    prenom: 'Mamadou',
    email: 'mamadou@agro.gn',
    telephone: '+224620000000',
    motDePasseHash: null,
    localisation: 'Mamou',
    latitude: null,
    longitude: null,
    roleCompte: 'USER',
    statutCompte: 'ACTIF',
    dateInscription: new Date('2027-01-01T00:00:00.000Z'),
    photoProfil: null,
    motDePasseModifieLe: null,
    langue: { idLangue: 1, codeLangue: 'fr', nomLangue: 'Français', supportVocal: true, actif: true },
    profils: [],
    ...overrides,
  };
}

describe('AuthGuard & AuthService — compatibilité comptes Google sans mot de passe', () => {
  const jwt = new JwtService({ secret: JWT_SECRET, signOptions: { expiresIn: '7d' } });

  it('AuthGuard rejette les cookies temporaires agro_oauth/agro_google_pending et les JWT avec champ type', async () => {
    const prisma = { utilisateur: { findUnique: jest.fn() } } as any;
    const guard = new AuthGuard(jwt, prisma);
    const res = { clearCookie: jest.fn() } as any;

    const tempOAuth = signerValeurCookie(
      { type: TYPE_COOKIE_OAUTH, state: 's', nonce: 'n', codeVerifier: 'v', action: 'auth' },
      OAUTH_SECRET,
    );
    const tempPending = signerValeurCookie(
      { type: TYPE_COOKIE_PENDING, idGoogle: 'g1', email: 'a@b.c', prenom: 'A', nom: 'B' },
      OAUTH_SECRET,
    );
    const jwtAvecType = await jwt.signAsync({ sub: '10', type: 'agro_oauth_context' });

    for (const token of [tempOAuth, tempPending, jwtAvecType]) {
      await expect(
        guard.verifierEtChargerUtilisateur({ cookies: { agro_session: token } } as any, res),
      ).rejects.toThrow(UnauthorizedException);
    }
    expect(prisma.utilisateur.findUnique).not.toHaveBeenCalled();
  });

  it('AuthGuard accepte une session Lot 1 valide et efface avec secure en prod si compte suspendu', async () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      const token = await jwt.signAsync({ sub: '10' });
      const res = { clearCookie: jest.fn() } as any;

      const prismaActif = {
        utilisateur: { findUnique: jest.fn().mockResolvedValue(utilisateurCompletBase()) },
      } as any;
      const u = await new AuthGuard(jwt, prismaActif).verifierEtChargerUtilisateur(
        { cookies: { agro_session: token } } as any,
        res,
      );
      expect(u.idUtilisateur).toBe(10);

      const prismaSuspendu = {
        utilisateur: {
          findUnique: jest.fn().mockResolvedValue(utilisateurCompletBase({ statutCompte: 'SUSPENDU' })),
        },
      } as any;
      await expect(
        new AuthGuard(jwt, prismaSuspendu).verifierEtChargerUtilisateur(
          { cookies: { agro_session: token } } as any,
          res,
        ),
      ).rejects.toThrow(ForbiddenException);
      expect(res.clearCookie).toHaveBeenCalledWith('agro_session', {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: true,
      });
    } finally {
      process.env.NODE_ENV = prevEnv;
    }
  });

  it('AuthService.connecter renvoie exactement le même 401 générique pour un compte Google sans mot de passe', async () => {
    const hash = await hacherMotDePasse('BonMotDePasse123');
    const prisma = {
      utilisateur: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce(utilisateurCompletBase({ motDePasseHash: null }))
          .mockResolvedValueOnce(null)
          .mockResolvedValueOnce(utilisateurCompletBase({ motDePasseHash: hash })),
      },
    } as any;
    const service = new AuthService(prisma);

    const errSansMdp = await service
      .connecter({ identifiant: 'mamadou@agro.gn', motDePasse: 'nimportequoi' })
      .catch((e) => e);
    const errInconnu = await service
      .connecter({ identifiant: 'inconnu@agro.gn', motDePasse: 'nimportequoi' })
      .catch((e) => e);
    const errMauvaisMdp = await service
      .connecter({ identifiant: 'mamadou@agro.gn', motDePasse: 'mauvais-mdp' })
      .catch((e) => e);

    for (const err of [errSansMdp, errInconnu, errMauvaisMdp]) {
      expect(err).toBeInstanceOf(UnauthorizedException);
      expect(err.getResponse()).toEqual({
        statusCode: 401,
        message: 'Identifiant ou mot de passe incorrect',
      });
    }
  });
});

describe('GoogleService — 4 scénarios OAuth, complétion atomique et conflits P2002', () => {
  function creerVerifieur(identite = { idGoogle: 'sub-google-1', email: 'nouveau@gmail.com', prenom: 'Aïssatou', nom: 'Bah' }): VerifieurGoogleOAuth {
    return {
      genererPkce: () => ({ state: 'state-1', nonce: 'nonce-1', codeVerifier: 'verif-1', codeChallenge: 'chal-1' }),
      construireUrlAutorisation: () => 'https://accounts.google.com/o/oauth2/v2/auth?mock=1',
      echangerEtVerifierIdToken: jest.fn().mockResolvedValue(identite),
    };
  }

  const oauthAuth = {
    type: TYPE_COOKIE_OAUTH as const,
    state: 'state-1',
    nonce: 'nonce-1',
    codeVerifier: 'verif-1',
    action: 'auth' as const,
  };

  it('Scénario 1 : identité Google liée (ACTIF / SUSPENDU / BANNI)', async () => {
    const prisma = {
      compteExterne: {
        findUnique: jest
          .fn()
          .mockResolvedValueOnce({ utilisateur: { idUtilisateur: 5, statutCompte: 'ACTIF' } })
          .mockResolvedValueOnce({ utilisateur: { idUtilisateur: 6, statutCompte: 'SUSPENDU' } })
          .mockResolvedValueOnce({ utilisateur: { idUtilisateur: 7, statutCompte: 'BANNI' } }),
      },
    } as any;
    const service = new GoogleService(prisma, creerVerifieur());

    expect(
      await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: oauthAuth }),
    ).toEqual({ redirect: '/', ouvrirSessionUserId: 5 });
    expect(
      await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: oauthAuth }),
    ).toEqual({ redirect: '/connexion?google=suspendu' });
    expect(
      await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: oauthAuth }),
    ).toEqual({ redirect: '/connexion?google=banni' });
  });

  it('Scénario 2 : e-mail existant non lié ne crée jamais de liaison automatique', async () => {
    const prisma = {
      compteExterne: { findUnique: jest.fn().mockResolvedValue(null), create: jest.fn() },
      utilisateur: { findUnique: jest.fn().mockResolvedValue({ idUtilisateur: 99 }) },
    } as any;
    const service = new GoogleService(prisma, creerVerifieur());

    const res = await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: oauthAuth });
    expect(res).toEqual({ redirect: '/connexion?google=compte-existant' });
    expect(prisma.compteExterne.create).not.toHaveBeenCalled();
  });

  it('Scénario 3 : nouvelle identité Google renvoie pending et redirige vers /inscription/google', async () => {
    const prisma = {
      compteExterne: { findUnique: jest.fn().mockResolvedValue(null) },
      utilisateur: { findUnique: jest.fn().mockResolvedValue(null) },
    } as any;
    const service = new GoogleService(prisma, creerVerifieur());

    const res = await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: oauthAuth });
    expect(res).toEqual({
      redirect: '/inscription/google',
      pending: {
        idGoogle: 'sub-google-1',
        email: 'nouveau@gmail.com',
        prenom: 'Aïssatou',
        nom: 'Bah',
      },
    });
  });

  it('Scénario 4 : liaison (succès, déjà liée à un autre compte, session expirée ou changée)', async () => {
    const oauthLink = { ...oauthAuth, action: 'link' as const, utilisateurId: 12 };

    // Session expirée
    const serviceExp = new GoogleService({} as any, creerVerifieur());
    expect(
      await serviceExp.traiterCallback({
        code: 'c',
        state: 'state-1',
        oauthContext: oauthLink,
        sessionUserId: null,
      }),
    ).toEqual({ redirect: '/profil?google=erreur' });

    // Session changée vers un autre utilisateur
    expect(
      await serviceExp.traiterCallback({
        code: 'c',
        state: 'state-1',
        oauthContext: oauthLink,
        sessionUserId: 99,
      }),
    ).toEqual({ redirect: '/profil?google=erreur' });

    // Identité Google déjà liée à un autre compte
    const prismaDejaLie = {
      utilisateur: { findUnique: jest.fn().mockResolvedValue({ idUtilisateur: 12, statutCompte: 'ACTIF' }) },
      compteExterne: {
        findUnique: jest.fn().mockResolvedValue({ idUtilisateur: 44 }),
        create: jest.fn(),
      },
    } as any;
    expect(
      await new GoogleService(prismaDejaLie, creerVerifieur()).traiterCallback({
        code: 'c',
        state: 'state-1',
        oauthContext: oauthLink,
        sessionUserId: 12,
      }),
    ).toEqual({ redirect: '/profil?google=deja-lie' });
    expect(prismaDejaLie.compteExterne.create).not.toHaveBeenCalled();

    // Liaison réussie
    const prismaOk = {
      utilisateur: { findUnique: jest.fn().mockResolvedValue({ idUtilisateur: 12, statutCompte: 'ACTIF' }) },
      compteExterne: {
        findUnique: jest.fn().mockResolvedValueOnce(null).mockResolvedValueOnce(null),
        create: jest.fn().mockResolvedValue({}),
      },
    } as any;
    expect(
      await new GoogleService(prismaOk, creerVerifieur()).traiterCallback({
        code: 'c',
        state: 'state-1',
        oauthContext: oauthLink,
        sessionUserId: 12,
      }),
    ).toEqual({ redirect: '/profil?google=lie' });
    expect(prismaOk.compteExterne.create).toHaveBeenCalledWith({
      data: {
        idUtilisateur: 12,
        fournisseur: 'GOOGLE',
        identifiantExterne: 'sub-google-1',
        emailExterne: 'nouveau@gmail.com',
      },
    });
  });

  it('gère annulation Google et state invalide', async () => {
    const service = new GoogleService({} as any, creerVerifieur());
    expect(
      await service.traiterCallback({ error: 'access_denied', oauthContext: oauthAuth }),
    ).toEqual({ redirect: '/connexion?google=annule' });
    expect(
      await service.traiterCallback({ code: 'c', state: 'mauvais-state', oauthContext: oauthAuth }),
    ).toEqual({ redirect: '/connexion?google=erreur' });
    expect(
      await service.traiterCallback({ code: 'c', state: 'state-1', oauthContext: null }),
    ).toEqual({ redirect: '/connexion?google=erreur' });
  });

  it('completerInscription crée utilisateur (USER/ACTIF, sans profil) + compte_externe en transaction et gère P2002 en 409', async () => {
    const pending = {
      type: TYPE_COOKIE_PENDING as const,
      idGoogle: 'sub-new',
      email: 'aissatou@gmail.com',
      prenom: 'Aïssatou',
      nom: 'Bah',
    };

    const userCree = utilisateurCompletBase({
      idUtilisateur: 21,
      prenom: 'Aïssatou',
      nom: 'Bah',
      email: 'aissatou@gmail.com',
      telephone: null,
      profils: [],
    });

    const tx = {
      utilisateur: {
        create: jest.fn().mockResolvedValue(userCree),
        findUniqueOrThrow: jest.fn().mockResolvedValue(userCree),
      },
      compteExterne: { create: jest.fn().mockResolvedValue({}) },
    };
    const prisma = {
      langue: { findUnique: jest.fn().mockResolvedValue({ idLangue: 1, codeLangue: 'fr', actif: true }) },
      compteExterne: { findUnique: jest.fn().mockResolvedValue(null) },
      utilisateur: { findUnique: jest.fn().mockResolvedValue(null) },
      $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
    } as any;

    const service = new GoogleService(prisma, creerVerifieur());
    const user = await service.completerInscription(pending, {
      prenom: 'Aïssatou',
      nom: 'Bah',
      localisation: 'Mamou',
      codeLangue: 'fr',
    });

    expect(user.role).toBe('USER');
    expect(user.profils).toEqual([]);
    expect(tx.utilisateur.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        motDePasseHash: null,
        roleCompte: 'USER',
        statutCompte: 'ACTIF',
        email: 'aissatou@gmail.com',
      }),
    });

    // Concurrence : P2002 levé par PostgreSQL → 409
    prisma.$transaction.mockRejectedValueOnce(
      new Prisma.PrismaClientKnownRequestError('Unique constraint', {
        code: 'P2002',
        clientVersion: '7.10.1',
      }),
    );
    prisma.compteExterne.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ idCompteExterne: 1 });

    await expect(
      service.completerInscription(pending, {
        prenom: 'Aïssatou',
        nom: 'Bah',
        localisation: 'Mamou',
      }),
    ).rejects.toThrow(ConflictException);
  });
});
