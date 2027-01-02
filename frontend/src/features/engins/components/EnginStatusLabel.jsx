import { Archive, CalendarClock, CheckCircle2, Wrench } from 'lucide-react';
import {
  ENGIN_STATUT,
  getEnginStatutMeta,
} from '../constants/enginConstants.js';

const STATUT_ICONS = {
  [ENGIN_STATUT.DISPONIBLE]: CheckCircle2,
  [ENGIN_STATUT.EN_MAINTENANCE]: Wrench,
  [ENGIN_STATUT.EN_LOCATION]: CalendarClock,
  [ENGIN_STATUT.RETIRE]: Archive,
};

const OVERLAY_STYLES = {
  [ENGIN_STATUT.DISPONIBLE]: 'bg-[#117A34]/92 text-white',
  [ENGIN_STATUT.EN_MAINTENANCE]: 'bg-[#B45309]/92 text-white',
  [ENGIN_STATUT.EN_LOCATION]: 'bg-[#155E8A]/92 text-white',
  [ENGIN_STATUT.RETIRE]: 'bg-[#3F4A44]/92 text-white',
};

/**
 * Affichage accessible du statut d'engin (icône + libellé explicite, jamais par couleur seule).
 */
export function EnginStatusLabel({ statut, variant = 'inline' }) {
  const meta = getEnginStatutMeta(statut);
  const Icon = STATUT_ICONS[statut] ?? CheckCircle2;

  if (variant === 'overlay') {
    const tone = OVERLAY_STYLES[statut] ?? 'bg-[#053822]/90 text-white';
    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur-xs ${tone}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
      </span>
    );
  }

  if (variant === 'badge') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold ${meta.softBgClass} ${meta.borderClass} ${meta.textClass}`}
      >
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold ${meta.textClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
