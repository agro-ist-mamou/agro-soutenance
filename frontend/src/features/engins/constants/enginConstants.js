export const ENGIN_TYPE_VALUES = Object.freeze([
  'TRACTEUR',
  'MOISSONNEUSE',
  'PULVERISATEUR',
  'AUTRE',
]);

export const ENGIN_TYPES = Object.freeze([
  {
    value: 'TRACTEUR',
    label: 'Tracteur',
    shortLabel: 'Tracteur',
    description: 'Labour, transport agricole et traction d’outils',
  },
  {
    value: 'MOISSONNEUSE',
    label: 'Moissonneuse',
    shortLabel: 'Moissonneuse',
    description: 'Récolte mécanisée des céréales et grandes cultures',
  },
  {
    value: 'PULVERISATEUR',
    label: 'Pulvérisateur',
    shortLabel: 'Pulvérisateur',
    description: 'Traitement et protection ciblée des parcelles',
  },
  {
    value: 'AUTRE',
    label: 'Autre engin',
    shortLabel: 'Autre',
    description: 'Motoculteur, batteuse, remorque ou équipement spécialisé',
  },
]);

export const ENGIN_STATUT = Object.freeze({
  DISPONIBLE: 'DISPONIBLE',
  EN_MAINTENANCE: 'EN_MAINTENANCE',
  EN_LOCATION: 'EN_LOCATION',
  RETIRE: 'RETIRE',
});

export const OWNER_EDITABLE_STATUTS = Object.freeze([
  'DISPONIBLE',
  'EN_MAINTENANCE',
]);

export const ENGIN_STATUT_META = Object.freeze({
  DISPONIBLE: {
    value: 'DISPONIBLE',
    label: 'Disponible',
    description: 'L’engin est opérationnel et prêt à être loué selon son calendrier.',
    textClass: 'text-[#0B5B28]',
    softBgClass: 'bg-[#E3F5E4]',
    borderClass: 'border-[#B9DFBC]',
  },
  EN_MAINTENANCE: {
    value: 'EN_MAINTENANCE',
    label: 'En maintenance',
    description: 'Indisponible temporairement pour entretien ou réparation.',
    textClass: 'text-[#8A5A00]',
    softBgClass: 'bg-[#FDF4DC]',
    borderClass: 'border-[#EDD083]',
  },
  EN_LOCATION: {
    value: 'EN_LOCATION',
    label: 'En location',
    description: 'Statut géré automatiquement par le système. Non modifiable par le propriétaire.',
    textClass: 'text-[#154C79]',
    softBgClass: 'bg-[#E7F1FA]',
    borderClass: 'border-[#BAD4EA]',
  },
  RETIRE: {
    value: 'RETIRE',
    label: 'Retiré',
    description: 'Suppression logique définitive. Cet engin n’est plus modifiable ni visible au catalogue.',
    textClass: 'text-[#5C6660]',
    softBgClass: 'bg-[#ECEFED]',
    borderClass: 'border-[#CBD3CE]',
  },
});

export const ENGIN_LIMITS = Object.freeze({
  LOCALISATION_MAX: 200,
  MODELE_MAX: 100,
  DESCRIPTION_MAX: 2000,
  YEAR_MIN: 1950,
  COORD_DECIMALS_MAX: 7,
  PRICE_DECIMALS_MAX: 2,
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 50,
  MAX_PHOTOS: 5,
  MAX_PHOTO_BYTES: 2 * 1024 * 1024,
  ALLOWED_PHOTO_TYPES: Object.freeze(['image/jpeg', 'image/png', 'image/webp']),
  ALLOWED_PHOTO_EXTENSIONS: Object.freeze(['.jpg', '.jpeg', '.png', '.webp']),
});

export const ENGIN_LIMIT_OPTIONS = Object.freeze([10, 20, 30, 50]);

export function getEnginTypeMeta(type) {
  return ENGIN_TYPES.find((item) => item.value === type) ?? null;
}

export function getEnginTypeLabel(type) {
  return getEnginTypeMeta(type)?.label ?? String(type ?? 'Engin');
}

export function getEnginStatutMeta(statut) {
  return (
    ENGIN_STATUT_META[statut] ?? {
      value: String(statut ?? ''),
      label: String(statut ?? 'Inconnu'),
      description: '',
      textClass: 'text-[#45534B]',
      softBgClass: 'bg-[#EEF2EE]',
      borderClass: 'border-[#D4E4D1]',
    }
  );
}

export function isValidEnginType(type) {
  return ENGIN_TYPE_VALUES.includes(type);
}

export function isValidOwnerStatut(statut) {
  return OWNER_EDITABLE_STATUTS.includes(statut);
}

export function getCurrentYear() {
  return new Date().getUTCFullYear();
}

export function todayUtcIso(now = new Date()) {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(isoDate, days) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return null;
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return todayUtcIso(date);
}

export function formatDateFr(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return String(isoDate ?? '');
  }
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date);
  } catch {
    return isoDate;
  }
}

export function formatPriceGnf(value) {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    return '— GNF';
  }
  const hasDecimals = !Number.isInteger(numeric);
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numeric);
  return `${formatted} GNF`;
}

export function formatDistanceKm(value) {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) {
    return null;
  }
  if (numeric < 1) {
    return `${Math.round(numeric * 1000)} m`;
  }
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: numeric < 10 ? 1 : 0,
    maximumFractionDigits: 1,
  }).format(numeric);
  return `${formatted} km`;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) {
    return '';
  }
  if (bytes < 1024) {
    return `${bytes} o`;
  }
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} Mo`;
}

export function getMainPhoto(engin) {
  const photos = Array.isArray(engin?.photos) ? engin.photos : [];
  if (photos.length === 0) {
    return null;
  }
  return photos.find((photo) => photo?.estPrincipale) ?? photos[0];
}

export function computeEnginStats(engins) {
  const list = Array.isArray(engins) ? engins : [];
  const stats = {
    total: list.length,
    disponibles: 0,
    enMaintenance: 0,
    enLocation: 0,
    retires: 0,
  };
  for (const engin of list) {
    switch (engin?.statut) {
      case ENGIN_STATUT.DISPONIBLE:
        stats.disponibles += 1;
        break;
      case ENGIN_STATUT.EN_MAINTENANCE:
        stats.enMaintenance += 1;
        break;
      case ENGIN_STATUT.EN_LOCATION:
        stats.enLocation += 1;
        break;
      case ENGIN_STATUT.RETIRE:
        stats.retires += 1;
        break;
      default:
        break;
    }
  }
  return stats;
}

export function buildPaginationRange(currentPage, totalPages) {
  const total = Math.max(1, Math.floor(Number(totalPages) || 1));
  const current = Math.min(total, Math.max(1, Math.floor(Number(currentPage) || 1)));

  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages = [1];
  const windowStart = Math.max(2, current - 1);
  const windowEnd = Math.min(total - 1, current + 1);

  if (windowStart > 2) {
    pages.push('ellipsis-left');
  }
  for (let p = windowStart; p <= windowEnd; p += 1) {
    pages.push(p);
  }
  if (windowEnd < total - 1) {
    pages.push('ellipsis-right');
  }
  pages.push(total);
  return pages;
}

export function formatRangeSummary(page, limite, total) {
  const safeTotal = Math.max(0, Math.floor(Number(total) || 0));
  if (safeTotal === 0) {
    return { start: 0, end: 0, total: 0 };
  }
  const safeLimit = Math.max(1, Math.floor(Number(limite) || ENGIN_LIMITS.DEFAULT_LIMIT));
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const start = Math.min(safeTotal, (safePage - 1) * safeLimit + 1);
  const end = Math.min(safeTotal, safePage * safeLimit);
  return { start, end, total: safeTotal };
}

