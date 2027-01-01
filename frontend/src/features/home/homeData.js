import serviceTracteur from '@/assets/images/service-tracteur.jpg';
import serviceTroc from '@/assets/images/service-troc.jpg';
import serviceIntrants from '@/assets/images/service-intrants.jpg';
import serviceConseils from '@/assets/images/service-conseils.jpg';
import serviceFinances from '@/assets/images/service-finances.jpg';

export const PLATFORM_FIGURES = [
  { value: '22', label: 'modules fonctionnels conçus' },
  { value: '6', label: "profils d'acteurs agricoles" },
  { value: '66', label: 'tables documentées en base' },
];

export const CORE_SERVICES = [
  {
    id: 'location-engins',
    number: '01.',
    title: "Location d'engins agricoles",
    shortLabel: 'Modèle « Uber des tracteurs »',
    image: serviceTracteur,
    alt: 'Tracteur agricole vert labourant une parcelle verdoyante dans les hauteurs de Guinée',
    description:
      'Mettre en relation propriétaires et exploitants pour louer tracteurs, moissonneuses ou pulvérisateurs selon la disponibilité, la zone et la durée.',
    capabilities: ['Catalogue et tarifs', 'Réservation datée', 'Suivi GPS', 'Avis vérifiés'],
    featured: true,
    iconName: 'Tractor',
  },
  {
    id: 'troc-agricole',
    number: '02.',
    title: 'Troc agricole',
    shortLabel: 'Échanges directs',
    image: serviceTroc,
    alt: 'Échange de sacs de riz et de produits agricoles frais sur un marché rural ouest-africain',
    description:
      "Échanger des récoltes, semences, services ou de la main-d'œuvre sans dépendre uniquement de la trésorerie immédiate.",
    capabilities: ['Offres et demandes', 'Messagerie dédiée', 'Système de points'],
    featured: false,
    iconName: 'ArrowLeftRight',
  },
  {
    id: 'intrants-agricoles',
    number: '03.',
    title: 'Intrants agricoles',
    shortLabel: 'Approvisionnement',
    image: serviceIntrants,
    alt: 'Sacs de semences de riz et de maïs accompagnés de fertilisants et de jeunes plants',
    description:
      'Accéder aux semences, engrais et équipements proposés par des fournisseurs référencés, en commande individuelle ou groupée.',
    capabilities: ['Catalogue fournisseurs', 'Achats groupés', 'Suivi des stocks'],
    featured: false,
    iconName: 'Sprout',
  },
  {
    id: 'conseils-agricoles',
    number: '04.',
    title: 'Conseils agricoles',
    shortLabel: 'Accompagnement',
    image: serviceConseils,
    alt: 'Conseiller agronome présentant des recommandations culturales sur tablette dans un champ de maïs',
    description:
      'Recevoir des recommandations culturales adaptées à la saison, au type de sol et à la région, accompagnées de notes vocales multilingues.',
    capabilities: ['Alertes météo', 'Support vocal', 'Journal cultural'],
    featured: false,
    iconName: 'Leaf',
  },
  {
    id: 'services-financiers',
    number: '05.',
    title: 'Services financiers',
    shortLabel: 'Appui et sécurité',
    image: serviceFinances,
    alt: 'Carnet de suivi agricole, jeune plant et épargne rurale posés sur une table en bois',
    description:
      "Faciliter l'accès aux partenaires tiers proposant des solutions de microcrédit, d'assurance agricole et de suivi des transactions.",
    capabilities: ['Demandes de microcrédit', 'Assurance récolte', 'Historique clair'],
    featured: false,
    iconName: 'Landmark',
  },
];

export const USER_PROFILES = [
  {
    role: 'Agriculteur individuel',
    summary:
      'Loue des engins, achète des intrants, pratique le troc et tient son journal agricole au quotidien.',
    access: 'Inscription ouverte',
  },
  {
    role: 'Coopérative agricole',
    summary:
      'Regroupe ses membres, coordonne le partage de matériel et organise des commandes groupées.',
    access: 'Inscription ouverte',
  },
  {
    role: "Propriétaire d'engins",
    summary:
      'Publie ses équipements, fixe ses disponibilités et suit les réservations et entretiens.',
    access: 'Inscription ouverte',
  },
  {
    role: "Fournisseur d'intrants",
    summary:
      'Présente ses semences, engrais et équipements, gère ses commandes et recueille les avis.',
    access: 'Inscription ouverte',
  },
  {
    role: 'ONG agricole',
    summary:
      'Suit ses projets de terrain, organise des formations et mesure les indicateurs d’impact.',
    access: 'Inscription ouverte',
  },
  {
    role: 'Administrateur',
    summary:
      'Modère la plateforme, traite les signalements et veille au bon règlement des litiges.',
    access: 'Compte créé par l’équipe',
  },
];

export const COMMUNITY_PILLARS = [
  {
    number: '01.',
    title: 'Forum d’entraide thématique',
    description:
      'Partagez vos pratiques culturales, posez vos questions techniques et bénéficiez des retours d’autres exploitants de votre région.',
  },
  {
    number: '02.',
    title: 'Groupes collaboratifs',
    description:
      'Organisez le partage d’équipements, les achats groupés d’intrants et l’entraide saisonnière autour d’un même territoire.',
  },
  {
    number: '03.',
    title: 'Formations et événements',
    description:
      'Suivez le calendrier des ateliers pratiques, foires agricoles et sessions encadrées par les coopératives et ONG partenaires.',
  },
  {
    number: '04.',
    title: 'Confiance et réputation',
    description:
      'Les évaluations après transaction, les badges de fiabilité et le signalement encadré sécurisent les échanges entre acteurs.',
  },
];

export const FIELD_CAPABILITIES = [
  {
    iconName: 'Mic',
    title: 'Conseils vocaux et multilingues',
    description:
      'Accéder aux recommandations et alertes en version audio dans plusieurs langues locales et internationales pour lever les barrières de lecture.',
  },
  {
    iconName: 'CloudRain',
    title: 'Alertes météo géolocalisées',
    description:
      'Anticiper pluies, sécheresses et variations climatiques afin de planifier semis, traitements et récoltes au bon moment.',
  },
  {
    iconName: 'BookOpen',
    title: 'Journal et calendrier agricoles',
    description:
      'Enregistrer les interventions quotidiennes, suivre les stocks d’intrants et programmer les rappels de tâches saisonnières.',
  },
  {
    iconName: 'WifiOff',
    title: 'Mode hors ligne prévu',
    description:
      'Consulter et saisir les données essentielles en zone à faible connectivité avec synchronisation au retour du réseau.',
  },
  {
    iconName: 'BarChart3',
    title: 'Rapports et suivi de gestion',
    description:
      'Structurer le suivi des coûts, des transactions et des rendements grâce à des rapports exportables en PDF, Excel ou CSV.',
  },
  {
    iconName: 'ShieldCheck',
    title: 'Authentification sécurisée active',
    description:
      'Vos données personnelles et vos transactions sont protégées par un système de sécurité avancé, garantissant un accès fiable et confidentiel à votre espace.',
  },
];

export const FOOTER_NAV_LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', href: '#a-propos' },
  { label: 'Nos services', href: '#services' },
  { label: 'Communauté', href: '#communaute' },
  { label: 'Conseils agricoles', href: '#conseils' },
];
