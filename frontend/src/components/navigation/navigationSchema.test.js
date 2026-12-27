import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AUTHENTICATED_NAV_GROUPS,
  MANDATORY_RUBRICS,
  MOBILE_BOTTOM_TABS,
  OPTIONAL_MODULES,
  PUBLIC_NAV_ITEMS,
  collectAuthenticatedRubricIds,
} from './navigationSchema.js';

test('la navigation connectée préserve les 13 rubriques obligatoires', () => {
  const presentIds = collectAuthenticatedRubricIds();
  assert.equal(MANDATORY_RUBRICS.length, 13);

  for (const requiredId of MANDATORY_RUBRICS) {
    assert.ok(
      presentIds.includes(requiredId),
      `Rubrique obligatoire manquante : ${requiredId}`,
    );
  }
});

test('la navbar publique respecte les 4 entrées validées sans doublon Conseils', () => {
  assert.deepEqual(
    PUBLIC_NAV_ITEMS.map((item) => item.label),
    ['Accueil', 'Services', 'Communauté', 'Aide & Support'],
  );
  assert.equal(
    PUBLIC_NAV_ITEMS.filter((item) => item.label.includes('Conseils')).length,
    0,
  );
});

test('les modules facultatifs restent isolés et n’incluent pas YouTube', () => {
  assert.deepEqual(
    OPTIONAL_MODULES.map((mod) => mod.id),
    ['marketplace', 'drones', 'chatbot'],
  );

  const serialized = JSON.stringify({
    PUBLIC_NAV_ITEMS,
    AUTHENTICATED_NAV_GROUPS,
    OPTIONAL_MODULES,
    MOBILE_BOTTOM_TABS,
  }).toLowerCase();

  assert.equal(serialized.includes('youtube'), false);
});

test('l’espace métier couvre exactement les 5 profils officiels', () => {
  const suivi = AUTHENTICATED_NAV_GROUPS.find(
    (group) => group.id === 'suivi-donnees',
  );
  const espaceMetier = suivi.sections.find(
    (section) => section.id === 'espace-metier',
  );
  assert.equal(espaceMetier.items.length, 5);
});

test('la barre de navigation mobile basse comporte 5 onglets tactiles', () => {
  assert.deepEqual(
    MOBILE_BOTTOM_TABS.map((tab) => tab.label),
    ['Accueil', 'Services', 'Messages', 'Alertes', 'Profil'],
  );
});
