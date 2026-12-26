import test from 'node:test';
import assert from 'node:assert/strict';
import { PUBLIC_NAV_ITEMS } from './navigationSchema.js';
import {
  ADMIN_ROLE_LABEL,
  NAV_MODE,
  NO_ACTIVE_PROFILE_LABEL,
  SIMPLE_USER_LABEL,
  buildLiveProfileMenuItems,
  buildUserProfileSummary,
  getActiveProfileLabel,
  getCompactProfileLabel,
  getShortUserName,
  getSimpleUserNavSections,
  getUserDisplayName,
  getUserEmail,
  getUserInitial,
  groupProfileMenuItems,
  isAdminRole,
  resolveNavMode,
} from './navigationState.js';

test('resolveNavMode empêche tout flash public pendant le chargement', () => {
  assert.equal(resolveNavMode({ isLoading: true, user: null, profiles: [] }), NAV_MODE.LOADING);
  assert.equal(
    resolveNavMode({
      isLoading: true,
      user: { id: 1, role: 'USER' },
      profiles: [{ id: 10, type: 'AGRICULTEUR' }],
    }),
    NAV_MODE.LOADING,
  );
});

test('resolveNavMode distingue visiteur, utilisateur simple et profil métier', () => {
  assert.equal(resolveNavMode({ isLoading: false, user: null, profiles: [] }), NAV_MODE.PUBLIC);
  assert.equal(
    resolveNavMode({ isLoading: false, user: { id: 1, role: 'USER' }, profiles: [] }),
    NAV_MODE.SIMPLE_USER,
  );
  assert.equal(
    resolveNavMode({
      isLoading: false,
      user: { id: 1, role: 'USER' },
      profiles: [{ id: 10, type: 'AGRICULTEUR' }],
    }),
    NAV_MODE.AUTHENTICATED_PROFILE,
  );
});

test('le rôle ADMIN reste distinct des cinq profils métier officiels', () => {
  const adminSimple = {
    id: 2,
    prenom: 'Aminata',
    nom: 'Diallo',
    email: 'admin@agro.gn',
    role: 'ADMIN',
  };

  assert.equal(isAdminRole(adminSimple), true);
  assert.equal(isAdminRole({ role: 'USER' }), false);

  const summarySimple = buildUserProfileSummary({
    user: adminSimple,
    profiles: [],
    activeProfile: null,
  });
  assert.equal(summarySimple.isAdmin, true);
  assert.equal(summarySimple.roleLabel, ADMIN_ROLE_LABEL);
  assert.equal(summarySimple.statusText, SIMPLE_USER_LABEL);
  assert.equal(summarySimple.activeProfileLabel, null);

  const summaryWithProfile = buildUserProfileSummary({
    user: adminSimple,
    profiles: [{ id: 5, type: 'COOPERATIVE' }],
    activeProfile: { id: 5, type: 'COOPERATIVE' },
  });
  assert.equal(summaryWithProfile.isAdmin, true);
  assert.equal(summaryWithProfile.roleLabel, ADMIN_ROLE_LABEL);
  assert.equal(summaryWithProfile.activeProfileLabel, 'Coopérative');
  assert.equal(summaryWithProfile.statusText, 'Profil actif : Coopérative');

  assert.equal(getActiveProfileLabel({ type: 'INCONNU' }), null);
});

test('buildUserProfileSummary gère le multi-profil sans profil actif sélectionné', () => {
  const summary = buildUserProfileSummary({
    user: { id: 3, prenom: 'Mamadou', nom: 'Bah', role: 'USER' },
    profiles: [
      { id: 1, type: 'AGRICULTEUR' },
      { id: 2, type: 'PROPRIETAIRE' },
    ],
    activeProfile: null,
  });

  assert.equal(summary.displayName, 'Mamadou Bah');
  assert.equal(summary.initial, 'M');
  assert.equal(summary.statusText, NO_ACTIVE_PROFILE_LABEL);
  assert.equal(summary.isSimpleUser, false);
});

test('getUserDisplayName et getUserInitial utilisent les replis attendus', () => {
  assert.equal(getUserDisplayName({ prenom: ' Fatou ', nom: ' Camara ' }), 'Fatou Camara');
  assert.equal(getUserDisplayName({ email: 'user@agro.gn' }), 'user@agro.gn');
  assert.equal(getUserDisplayName(null), 'Mon compte');
  assert.equal(getUserInitial({ prenom: 'ibrahima' }), 'I');
  assert.equal(getUserInitial({ nom: 'sow' }), 'S');
  assert.equal(getUserInitial({ email: 'demo@agro.gn' }), 'D');
  assert.equal(getUserInitial(null), 'U');
});

test('buildLiveProfileMenuItems adapte les actions pour utilisateur simple, mono et multi-profils', () => {
  const simpleItems = buildLiveProfileMenuItems({
    mode: NAV_MODE.SIMPLE_USER,
  });
  assert.deepEqual(
    simpleItems.filter((item) => item.status === 'active').map((item) => item.to),
    ['/compte', '/profils/ajouter'],
  );
  assert.equal(
    simpleItems.filter((item) => item.status === 'soon').every((item) => !item.to),
    true,
  );

  const monoItems = buildLiveProfileMenuItems({
    mode: NAV_MODE.AUTHENTICATED_PROFILE,
    activeProfile: { id: 7, type: 'AGRICULTEUR' },
    hasMultipleProfiles: false,
    availableProfileTypes: [{ id: 'PROPRIETAIRE' }],
  });
  assert.deepEqual(
    monoItems.filter((item) => item.status === 'active').map((item) => item.to),
    ['/compte', '/profils/7', '/profils/ajouter'],
  );
  assert.equal(
    monoItems.some((item) => item.id === 'changer-profil'),
    false,
  );

  const multiItemsNoMore = buildLiveProfileMenuItems({
    mode: NAV_MODE.AUTHENTICATED_PROFILE,
    activeProfile: null,
    hasMultipleProfiles: true,
    availableProfileTypes: [],
  });
  assert.deepEqual(
    multiItemsNoMore.filter((item) => item.status === 'active').map((item) => item.to),
    ['/compte', '/profils/selection'],
  );
  assert.equal(
    multiItemsNoMore.some((item) => item.id === 'ajouter-profil'),
    false,
  );
});

test('getSimpleUserNavSections marque les rubriques futures sans lien cliquable', () => {
  const sections = getSimpleUserNavSections(PUBLIC_NAV_ITEMS);
  assert.deepEqual(
    sections.map((section) => section.id),
    ['services', 'communaute'],
  );
  for (const section of sections) {
    for (const item of section.items) {
      assert.equal(item.status, 'soon');
      assert.equal(item.to, undefined);
    }
  }
});

test('getUserEmail, getShortUserName et getCompactProfileLabel gèrent les données optionnelles', () => {
  assert.equal(getUserEmail({ email: '  mamadou@agro.gn  ' }), 'mamadou@agro.gn');
  assert.equal(getUserEmail({ email: '   ' }), null);
  assert.equal(getUserEmail({}), null);

  assert.equal(getShortUserName({ prenom: ' Aminata ', nom: 'Diallo' }), 'Aminata');
  assert.equal(getShortUserName({ nom: 'Barry' }), 'Barry');
  assert.equal(getShortUserName({ email: 'contact@agro.gn' }), 'contact');
  assert.equal(getShortUserName(null), 'Mon compte');

  assert.equal(
    getCompactProfileLabel({ profiles: [], activeProfile: null }),
    SIMPLE_USER_LABEL,
  );
  assert.equal(
    getCompactProfileLabel({
      profiles: [{ id: 1, type: 'COOPERATIVE' }],
      activeProfile: { id: 1, type: 'COOPERATIVE' },
    }),
    'Coopérative',
  );
  assert.equal(
    getCompactProfileLabel({
      profiles: [
        { id: 1, type: 'AGRICULTEUR' },
        { id: 2, type: 'ONG' },
      ],
      activeProfile: null,
    }),
    'Profils métier',
  );
});

test('groupProfileMenuItems sépare Compte, Gestion des profils et Fonctionnalités à venir', () => {
  const items = buildLiveProfileMenuItems({
    mode: NAV_MODE.AUTHENTICATED_PROFILE,
    activeProfile: { id: 10, type: 'AGRICULTEUR' },
    hasMultipleProfiles: true,
    availableProfileTypes: [{ id: 'ONG' }],
  });
  const grouped = groupProfileMenuItems(items);

  assert.deepEqual(
    grouped.accountItems.map((i) => i.id),
    ['compte', 'profil-actif'],
  );
  assert.deepEqual(
    grouped.profileMgmtItems.map((i) => i.id),
    ['changer-profil', 'ajouter-profil'],
  );
  assert.deepEqual(
    grouped.upcomingItems.map((i) => i.id),
    ['profil-public', 'historique-paiements', 'parametres'],
  );
  assert.equal(
    grouped.upcomingItems.every((i) => i.status === 'soon' && !i.to),
    true,
  );
});
