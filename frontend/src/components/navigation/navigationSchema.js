// Schéma statique unique de la navigation AGRO (conforme aux 3 documents officiels).
// Cette structure ne contient aucune logique d'authentification, aucun contrôle de rôle
// dynamique et aucun appel Backend : elle sert de référence visuelle à valider par l'équipe.

export const OPTIONAL_MODULES = [
  {
    id: 'marketplace',
    label: 'Marketplace',
    note: 'Vente directe produits agricoles',
  },
  {
    id: 'drones',
    label: 'Drones avancés',
    note: 'Surveillance des cultures',
  },
  {
    id: 'chatbot',
    label: 'Chatbot intelligent',
    note: 'Assistance temps réel',
  },
];

export const PUBLIC_NAV_ITEMS = [
  {
    id: 'accueil',
    label: 'Accueil',
    icon: 'Home',
    to: '/',
    status: 'active',
  },
  {
    id: 'services',
    label: 'Services',
    icon: 'LayoutGrid',
    accessNote: 'À valider : accès public aux catalogues (Location, Troc, Fournisseurs)',
    items: [
      {
        id: 'location',
        label: "Location d'engins",
        description: 'Catalogue, réservation datée, suivi GPS et avis',
        icon: 'Tractor',
        status: 'soon',
        to: '/#services',
      },
      {
        id: 'troc',
        label: 'Troc agricole',
        description: 'Offres et demandes de produits ou services',
        icon: 'ArrowLeftRight',
        status: 'soon',
        to: '/#services',
      },
      {
        id: 'partenaires',
        label: 'Partenaires & intrants',
        description: 'Semences, engrais et fournisseurs référencés',
        icon: 'Store',
        status: 'soon',
        to: '/#services',
      },
      {
        id: 'finances',
        label: 'Services financiers',
        description: 'Microcrédits et assurances agricoles',
        icon: 'Landmark',
        status: 'soon',
        to: '/#services',
      },
      {
        id: 'conseils',
        label: 'Conseils IA & météo',
        description: 'Alertes climatiques, recommandations et audio',
        icon: 'Sprout',
        status: 'soon',
        to: '/#conseils',
      },
    ],
  },
  {
    id: 'communaute',
    label: 'Communauté',
    icon: 'Users',
    accessNote: 'À valider : lecture publique du forum et des événements',
    items: [
      {
        id: 'forum',
        label: "Forum d'entraide",
        description: 'Questions techniques, astuces et votes',
        icon: 'MessageSquare',
        status: 'soon',
        to: '/#communaute',
      },
      {
        id: 'groupes',
        label: 'Groupes collaboratifs',
        description: 'Partage d’équipements et achats groupés',
        icon: 'Users',
        status: 'soon',
        to: '/#communaute',
      },
      {
        id: 'succes',
        label: 'Partage de succès',
        description: 'Retours d’expérience de la communauté',
        icon: 'Award',
        status: 'soon',
        to: '/#communaute',
      },
      {
        id: 'evenements',
        label: 'Événements & formations',
        description: 'Calendrier des ateliers et foires agricoles',
        icon: 'CalendarDays',
        status: 'soon',
        to: '/#communaute',
      },
    ],
  },
  {
    id: 'aide',
    label: 'Aide & Support',
    icon: 'LifeBuoy',
    items: [
      {
        id: 'faq',
        label: 'FAQ et tutoriels',
        description: 'Guides de prise en main de la plateforme',
        icon: 'BookOpen',
        status: 'soon',
      },
      {
        id: 'chat-support',
        label: "Chat d'assistance",
        description: 'Support intégré (niveaux 1 à 3)',
        icon: 'MessageCircle',
        status: 'soon',
      },
      {
        id: 'contact',
        label: 'Contact & informations',
        description: 'IST Mamou — section Contact et formulaire',
        icon: 'Mail',
        status: 'active',
        to: '/#contact',
      },
    ],
  },
];

// Les 13 rubriques fonctionnelles obligatoires regroupées pour éviter une barre surchargée.
export const AUTHENTICATED_NAV_GROUPS = [
  {
    id: 'tableau-de-bord',
    label: 'Tableau de bord',
    icon: 'LayoutDashboard',
    rubricIds: ['dashboard'],
    status: 'soon',
  },
  {
    id: 'activites',
    label: 'Activités',
    icon: 'Tractor',
    sections: [
      {
        id: 'location',
        title: "Location d'engins",
        icon: 'Tractor',
        status: 'soon',
        items: [
          'Catalogue & filtres',
          'Réservation en ligne',
          'Mes locations',
          'Suivi GPS',
          'Paiements',
          'Évaluations & avis',
        ],
      },
      {
        id: 'troc',
        title: 'Troc agricole',
        icon: 'ArrowLeftRight',
        status: 'soon',
        items: [
          'Offres & demandes',
          'Publier une annonce',
          'Messagerie d’échange',
          'Validation bilatérale',
          'Système de points',
        ],
      },
    ],
  },
  {
    id: 'services-marche',
    label: 'Services & Marché',
    icon: 'Store',
    sections: [
      {
        id: 'partenaires',
        title: 'Partenaires & Intrants',
        icon: 'Store',
        status: 'soon',
        items: [
          'Catalogue fournisseurs',
          'Panier & commandes',
          'Promotions & offres',
          'Microcrédit & assurance',
          'Capteurs IoT / Drones*',
        ],
      },
      {
        id: 'conseils',
        title: 'Conseils IA & Météo',
        icon: 'Sprout',
        status: 'soon',
        items: [
          'Alertes météo temps réel',
          'Recommandations de culture',
          'Notes vocales & dictée',
          'Santé des plantes & eau',
        ],
      },
    ],
  },
  {
    id: 'suivi-donnees',
    label: 'Suivi & Données',
    icon: 'BarChart3',
    sections: [
      {
        id: 'donnees',
        title: 'Données & Rapports',
        icon: 'FileSpreadsheet',
        status: 'soon',
        items: [
          'Journal agricole numérique',
          'Calendrier hors ligne',
          'Stocks & alertes bas',
          'Rapports rendements',
          'Export PDF / Excel',
        ],
      },
      {
        id: 'espace-metier',
        title: 'Espace métier (selon rôle)',
        icon: 'Briefcase',
        status: 'soon',
        items: [
          'Petit agriculteur',
          'Coopérative agricole',
          "Fournisseur d'intrants",
          "Propriétaire d'engins",
          'ONG / Institution',
        ],
      },
    ],
  },
  {
    id: 'communaute',
    label: 'Communauté',
    icon: 'Users',
    sections: [
      {
        id: 'communaute',
        title: 'Communauté & collaboration',
        icon: 'Users',
        status: 'soon',
        items: [
          'Forum d’entraide & votes',
          'Groupes collaboratifs',
          'Partage de succès',
          'Événements & formations',
        ],
      },
    ],
  },
];

// Menus utilitaires de droite de la navbar connectée (complètent les 13 rubriques obligatoires).
export const NOTIFICATIONS_MENU = {
  id: 'notifications',
  title: 'Notifications et rappels',
  items: [
    'Alertes météo et rappels de tâches',
    'Disponibilité d’engins et transactions',
    'Promotions et offres spéciales',
    'Discussions, événements et entretien',
  ],
};

export const MESSAGES_MENU = {
  id: 'messagerie',
  title: 'Messagerie intégrée',
  items: [
    'Négociations de troc',
    'Échanges location et commandes',
    'Coopérative interne et bénéficiaires ONG',
  ],
};

export const HELP_MENU = {
  id: 'aide',
  title: 'Aide et support',
  items: [
    { label: 'FAQ et tutoriels', status: 'soon' },
    { label: "Chat d'assistance intégré", status: 'soon' },
    { label: 'Email et hotline (niveaux 1–3)', status: 'soon' },
  ],
};

export const PROFILE_MENU_ITEMS = [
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
    id: 'espace-metier',
    label: 'Espace métier',
    description: 'Tableau de bord adapté au rôle',
    icon: 'Briefcase',
    status: 'soon',
  },
  {
    id: 'compte',
    label: 'Mon compte actuel',
    description: 'Accéder à la page du lot 1',
    icon: 'User',
    status: 'active',
    to: '/compte',
  },
  {
    id: 'parametres',
    label: 'Paramètres',
    description: 'Langue, vocal, hors ligne et 2FA',
    icon: 'Settings',
    status: 'soon',
  },
  {
    id: 'deconnexion',
    label: 'Déconnexion',
    description: 'Action inactive dans cet aperçu statique',
    icon: 'LogOut',
    status: 'static',
  },
];

// Les 13 identifiants de rubriques obligatoires issus de l'analyse croisée des 3 documents.
export const MANDATORY_RUBRICS = [
  'dashboard',
  'location',
  'troc',
  'conseils',
  'communaute',
  'partenaires',
  'donnees',
  'espace-metier',
  'messagerie',
  'notifications',
  'profil-reputation',
  'parametres',
  'aide',
];

export const ARCHITECTURE_COLUMNS = [
  {
    id: 'activites',
    title: 'Activités',
    groups: [
      {
        title: "Location d'engins",
        items: AUTHENTICATED_NAV_GROUPS[1].sections[0].items,
      },
      {
        title: 'Troc agricole',
        items: AUTHENTICATED_NAV_GROUPS[1].sections[1].items,
      },
    ],
  },
  {
    id: 'services-marche',
    title: 'Services & Marché',
    groups: [
      {
        title: 'Partenaires & Intrants',
        items: AUTHENTICATED_NAV_GROUPS[2].sections[0].items,
      },
      {
        title: 'Conseils IA & Météo',
        items: AUTHENTICATED_NAV_GROUPS[2].sections[1].items,
      },
    ],
  },
  {
    id: 'suivi-donnees',
    title: 'Suivi & Données',
    groups: [
      {
        title: 'Données & Rapports',
        items: AUTHENTICATED_NAV_GROUPS[3].sections[0].items,
      },
      {
        title: 'Espace métier (selon rôle)',
        items: AUTHENTICATED_NAV_GROUPS[3].sections[1].items,
      },
    ],
  },
  {
    id: 'communaute-compte',
    title: 'Communauté & Compte',
    groups: [
      {
        title: 'Communauté',
        items: AUTHENTICATED_NAV_GROUPS[4].sections[0].items,
      },
      {
        title: 'Notifications & Messagerie',
        items: ['Notifications et rappels', 'Messagerie intégrée'],
      },
      {
        title: 'Profil & Transactions',
        items: ['Profil public', 'Badges', 'Historique', 'Litiges'],
      },
      {
        title: 'Paramètres & Aide permanente',
        items: ['Langue', 'Vocal', 'Hors ligne', '2FA', 'FAQ / Support'],
      },
    ],
  },
];

export const MOBILE_BOTTOM_TABS = [
  { id: 'accueil', label: 'Accueil', icon: 'Home' },
  { id: 'services', label: 'Services', icon: 'LayoutGrid' },
  { id: 'messages', label: 'Messages', icon: 'MessageCircle' },
  { id: 'alertes', label: 'Alertes', icon: 'Bell' },
  { id: 'profil', label: 'Profil', icon: 'User' },
];

export function collectAuthenticatedRubricIds() {
  const ids = new Set();

  for (const group of AUTHENTICATED_NAV_GROUPS) {
    for (const id of group.rubricIds ?? []) {
      ids.add(id);
    }
    for (const section of group.sections ?? []) {
      ids.add(section.id);
    }
  }

  ids.add(NOTIFICATIONS_MENU.id);
  ids.add(MESSAGES_MENU.id);
  ids.add(HELP_MENU.id);

  if (PROFILE_MENU_ITEMS.some((item) => item.id === 'profil-public')) {
    ids.add('profil-reputation');
  }
  if (PROFILE_MENU_ITEMS.some((item) => item.id === 'parametres')) {
    ids.add('parametres');
  }

  return Array.from(ids);
}
