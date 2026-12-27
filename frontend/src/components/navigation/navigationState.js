import { getProfileTypeMeta } from '../../features/profiles/constants/profileTypes.js';

export const NAV_MODE = Object.freeze({
  LOADING: 'loading',
  PUBLIC: 'public',
  SIMPLE_USER: 'simple-user',
  AUTHENTICATED_PROFILE: 'authenticated-profile',
});

export const USER_ROLE_ADMIN = 'ADMIN';
export const ADMIN_ROLE_LABEL = 'Administrateur';
export const ADMIN_ROLE_DESCRIPTION =
  'Rôle de compte distinct des cinq profils métier';
export const SIMPLE_USER_LABEL = 'Utilisateur simple';
export const NO_ACTIVE_PROFILE_LABEL = 'Aucun profil actif sélectionné';

export function resolveNavMode({ isLoading = false, user = null, profiles = [] } = {}) {
  if (isLoading) {
    return NAV_MODE.LOADING;
  }
  if (!user) {
    return NAV_MODE.PUBLIC;
  }
  if (!Array.isArray(profiles) || profiles.length === 0) {
    return NAV_MODE.SIMPLE_USER;
  }
  return NAV_MODE.AUTHENTICATED_PROFILE;
}

export function isAdminRole(user) {
  return user?.role === USER_ROLE_ADMIN;
}

export function getAccountRoleNotice(user) {
  if (!isAdminRole(user)) {
    return null;
  }
  return {
    label: ADMIN_ROLE_LABEL,
    description: ADMIN_ROLE_DESCRIPTION,
  };
}

export function getUserDisplayName(user) {
  const prenom = typeof user?.prenom === 'string' ? user.prenom.trim() : '';
  const nom = typeof user?.nom === 'string' ? user.nom.trim() : '';
  const fullName = [prenom, nom].filter(Boolean).join(' ');
  if (fullName) {
    return fullName;
  }
  const email = typeof user?.email === 'string' ? user.email.trim() : '';
  if (email) {
    return email;
  }
  return 'Mon compte';
}

export function getUserInitial(user) {
  const prenom = typeof user?.prenom === 'string' ? user.prenom.trim() : '';
  if (prenom) {
    return prenom.charAt(0).toUpperCase();
  }
  const nom = typeof user?.nom === 'string' ? user.nom.trim() : '';
  if (nom) {
    return nom.charAt(0).toUpperCase();
  }
  const email = typeof user?.email === 'string' ? user.email.trim() : '';
  if (email) {
    return email.charAt(0).toUpperCase();
  }
  return 'U';
}

export function getActiveProfileLabel(activeProfile) {
  return getProfileTypeMeta(activeProfile?.type)?.label ?? null;
}

export function getUserEmail(user) {
  const email = typeof user?.email === 'string' ? user.email.trim() : '';
  return email || null;
}

export function getShortUserName(user) {
  const prenom = typeof user?.prenom === 'string' ? user.prenom.trim() : '';
  if (prenom) {
    return prenom;
  }
  const nom = typeof user?.nom === 'string' ? user.nom.trim() : '';
  if (nom) {
    return nom;
  }
  const email = getUserEmail(user);
  if (email) {
    const localPart = email.split('@')[0]?.trim();
    return localPart || email;
  }
  return 'Mon compte';
}

export function getCompactProfileLabel({
  profiles = [],
  activeProfile = null,
} = {}) {
  const safeProfiles = Array.isArray(profiles) ? profiles : [];
  if (safeProfiles.length === 0) {
    return SIMPLE_USER_LABEL;
  }
  return getActiveProfileLabel(activeProfile) ?? 'Profils métier';
}

export function buildUserProfileSummary({
  user = null,
  profiles = [],
  activeProfile = null,
} = {}) {
  const safeProfiles = Array.isArray(profiles) ? profiles : [];
  const hasProfiles = safeProfiles.length > 0;
  const activeProfileLabel = hasProfiles
    ? getActiveProfileLabel(activeProfile)
    : null;
  const roleNotice = getAccountRoleNotice(user);

  let statusText = SIMPLE_USER_LABEL;
  if (hasProfiles) {
    statusText = activeProfileLabel
      ? `Profil actif : ${activeProfileLabel}`
      : NO_ACTIVE_PROFILE_LABEL;
  }

  return {
    displayName: getUserDisplayName(user),
    shortName: getShortUserName(user),
    email: getUserEmail(user),
    initial: getUserInitial(user),
    isAdmin: Boolean(roleNotice),
    roleLabel: roleNotice?.label ?? null,
    roleDescription: roleNotice?.description ?? null,
    hasProfiles,
    isSimpleUser: Boolean(user) && !hasProfiles,
    activeProfileLabel,
    compactProfileLabel: getCompactProfileLabel({
      profiles: safeProfiles,
      activeProfile,
    }),
    statusText,
  };
}

export function buildLiveProfileMenuItems({
  mode,
  activeProfile = null,
  hasMultipleProfiles = false,
  availableProfileTypes = [],
} = {}) {
  const items = [
    {
      id: 'compte',
      label: 'Mon compte',
      description: 'Gérer mes informations et mes profils',
      icon: 'User',
      to: '/compte',
      status: 'active',
    },
  ];

  if (mode === NAV_MODE.AUTHENTICATED_PROFILE && activeProfile?.id != null) {
    const label = getActiveProfileLabel(activeProfile);
    if (label) {
      items.push({
        id: 'profil-actif',
        label: `Mon profil ${label}`,
        description: 'Consulter ou modifier ce profil métier',
        icon: 'Briefcase',
        to: `/profils/${activeProfile.id}`,
        status: 'active',
      });
    }
  }

  if (mode === NAV_MODE.AUTHENTICATED_PROFILE && hasMultipleProfiles) {
    items.push({
      id: 'changer-profil',
      label: 'Changer de profil',
      description: 'Choisir un autre profil actif',
      icon: 'ArrowLeftRight',
      to: '/profils/selection',
      status: 'active',
    });
  }

  if (mode === NAV_MODE.SIMPLE_USER) {
    items.push({
      id: 'choisir-profil',
      label: 'Choisir un profil métier',
      description: 'Facultatif — activer un espace métier',
      icon: 'Briefcase',
      to: '/profils/ajouter',
      status: 'active',
    });
  } else if (
    mode === NAV_MODE.AUTHENTICATED_PROFILE &&
    Array.isArray(availableProfileTypes) &&
    availableProfileTypes.length > 0
  ) {
    items.push({
      id: 'ajouter-profil',
      label: 'Ajouter un profil',
      description: 'Compléter avec un autre type métier',
      icon: 'UserPlus',
      to: '/profils/ajouter',
      status: 'active',
    });
  }

  items.push(
    {
      id: 'profil-public',
      label: 'Profil public & réputation',
      description: 'Notes, avis, badges et signalements',
      icon: 'BadgeCheck',
      status: 'soon',
    },
    {
      id: 'historique-paiements',
      label: 'Historique des paiements',
      description: 'Transactions, reçus et litiges',
      icon: 'CreditCard',
      status: 'soon',
    },
    {
      id: 'parametres',
      label: 'Paramètres',
      description: 'Langue, vocal, hors ligne et 2FA',
      icon: 'Settings',
      status: 'soon',
    },
  );

  return items;
}

export function groupProfileMenuItems(items = []) {
  const safeItems = Array.isArray(items) ? items : [];
  const accountIds = new Set(['compte', 'profil-actif']);
  const managementIds = new Set([
    'changer-profil',
    'ajouter-profil',
    'choisir-profil',
  ]);

  return {
    accountItems: safeItems.filter((item) => accountIds.has(item.id)),
    profileMgmtItems: safeItems.filter((item) => managementIds.has(item.id)),
    upcomingItems: safeItems.filter((item) => item.status === 'soon'),
  };
}

export function getSimpleUserNavSections(publicNavItems = []) {
  return publicNavItems
    .filter((item) => item.id === 'services' || item.id === 'communaute')
    .map((item) => ({
      id: item.id,
      label: item.label,
      icon: item.icon,
      items: (item.items ?? []).map((sub) => ({
        id: sub.id,
        label: sub.label,
        description: sub.description,
        icon: sub.icon,
        status: 'soon',
      })),
    }));
}
