import logoAgro from '@/assets/images/logo-agro.png';
import fallbackAutre from '@/assets/images/engins/fallback-autre.jpg';
import fallbackMoissonneuse from '@/assets/images/engins/fallback-moissonneuse.jpg';
import fallbackPulverisateur from '@/assets/images/engins/fallback-pulverisateur.jpg';
import fallbackTracteur from '@/assets/images/engins/fallback-tracteur.jpg';
import heroCatalog from '@/assets/images/engins/hero-catalog.jpg';
import heroMes from '@/assets/images/engins/hero-mes.jpg';

export const AGRO_SIDEBAR_LOGO = logoAgro;

export const ENGIN_HERO_IMAGES = Object.freeze({
  catalog: heroCatalog,
  mes: heroMes,
  form: heroCatalog,
});

export const ENGIN_FALLBACK_IMAGES = Object.freeze({
  TRACTEUR: fallbackTracteur,
  MOISSONNEUSE: fallbackMoissonneuse,
  PULVERISATEUR: fallbackPulverisateur,
  AUTRE: fallbackAutre,
});

export function getEnginFallbackImage(typeEngin) {
  return ENGIN_FALLBACK_IMAGES[typeEngin] ?? fallbackAutre;
}
