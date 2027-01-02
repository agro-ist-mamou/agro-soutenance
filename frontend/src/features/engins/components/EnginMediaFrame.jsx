import { useState } from 'react';
import { getEnginTypeLabel } from '../constants/enginConstants.js';
import { getEnginFallbackImage } from '../constants/enginMedia.js';

/**
 * Cadre média résilient avec photographie de catégorie en secours :
 * - Affiche la vraie photo utilisateur lorsqu'elle existe et charge correctement.
 * - Bascule proprement vers une photographie haute qualité correspondant au type d'engin
 *   si aucune photo n'est encore fournie ou si le chargement échoue.
 */
export function EnginMediaFrame({
  src,
  alt,
  typeEngin,
  className = 'aspect-16/10 w-full',
  imgClassName = 'h-full w-full object-cover',
  showFallbackHint = false,
  fallbackLabel = 'Aperçu catégorie',
  loading = 'lazy',
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const usingRealPhoto = Boolean(src) && failedSrc !== src;
  const fallbackSrc = getEnginFallbackImage(typeEngin);
  const resolvedSrc = usingRealPhoto ? src : fallbackSrc;

  return (
    <div
      className={`relative overflow-hidden bg-[#E5ECE4] ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt ?? getEnginTypeLabel(typeEngin)}
        referrerPolicy="no-referrer"
        loading={loading}
        onError={() => {
          if (usingRealPhoto) {
            setFailedSrc(src);
          }
        }}
        className={imgClassName}
      />

      {!usingRealPhoto && showFallbackHint && fallbackLabel ? (
        <span className="pointer-events-none absolute bottom-2 left-2 rounded-md bg-[#042416]/72 px-2 py-0.5 text-[11px] font-medium text-white/95 backdrop-blur-xs">
          {fallbackLabel}
        </span>
      ) : null}
    </div>
  );
}
