import serviceConseils from '@/assets/images/service-conseils.jpg';
import serviceTracteur from '@/assets/images/service-tracteur.jpg';
import serviceFinances from '@/assets/images/service-finances.jpg';
import serviceIntrants from '@/assets/images/service-intrants.jpg';
import serviceTroc from '@/assets/images/service-troc.jpg';

// Tracés SVG pleins (viewBox 24x24) proches des icônes de la maquette
export const ICONS = {
  home: 'M12 3 2 11.5h3V21h5v-6h4v6h5v-9.5h3z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.5 8h3v8h-3zM12 5.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6z',
  grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
  group: 'M12 5a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM5 7a2.4 2.4 0 1 1 0 4.800 2.4 2.4 0 0 1 0-4.800zm14 0a2.4 2.4 0 1 1 0 4.800 2.4 2.4 0 0 1 0-4.800zM7 19v-2.500c0-2.500 2.500-4 5-4s5 1.500 5 4V19zM1 18v-2c0-2 2-3.200 4.500-3.200.6 0 1.200.1 1.700.2C6 14.200 5.500 15.500 5.500 17v1zm17.500 0v-1c0-1.500-.5-2.800-1.700-4 .5-.1 1.100-.2 1.700-.2 2.500 0 4.500 1.200 4.500 3.200v2z',
  leaf: 'M20 3C9 3 4 8 4 14c0 1.500.4 2.900 1 4l-2 2 1.500 1.500 2-2c1.100.7 2.400 1 3.800 1C17 20.500 21 13 20 3zM8 17l-1-1 8-8z',
  phone: 'M6.600 2.500 10 7.500 8 10c1.300 2.700 3.300 4.700 6 6l2.500-2 5 3.400c-.5 2.600-2.300 4.100-4.500 4.100C9.500 21.500 2.500 14.500 2.500 7c0-2.200 1.500-4 4.100-4.500z',
  user: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3.500 21c0-4.500 3.800-7 8.500-7s8.500 2.500 8.500 7z',
  userAdd: 'M10 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM2 21c0-4.500 3.500-7 8-7s8 2.500 8 7zM18 8h2v2.500h2.500v2H20V15h-2v-2.500h-2.500v-2H18z',
};

export const NAV_ITEMS = [
  { label: 'Accueil', icon: 'home', to: '/' },
  { label: 'À propos', icon: 'info', to: '/#a-propos' },
  { label: 'Nos services', icon: 'grid', hasMenu: true },
  { label: 'Communauté', icon: 'group', to: '/#communaute' },
  { label: 'Conseils agricoles', icon: 'leaf', to: '/#conseils' },
  { label: 'Contact', icon: 'phone', to: '/#contact' },
];

export const SERVICES = [
  { title: "Location d'engins agricoles", image: serviceTracteur, to: '/#services', text: 'Trouver ou proposer des tracteurs et équipements agricoles.' },
  { title: 'Troc agricole', image: serviceTroc, to: '/#services', text: 'Échanger des produits et ressources agricoles.' },
  { title: 'Intrants agricoles', image: serviceIntrants, to: '/#services', text: 'Découvrir les semences, fertilisants et autres intrants.' },
  { title: 'Conseils agricoles', image: serviceConseils, to: '/#services', text: 'Accéder aux informations et conseils techniques.' },
  { title: 'Services financiers', image: serviceFinances, to: '/#services', text: 'Découvrir les possibilités de financement agricole.' },
];
