import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Star,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getEnginTypeLabel } from '../constants/enginConstants.js';
import { EnginMediaFrame } from './EnginMediaFrame.jsx';

export function EnginGallery({
  photos = [],
  typeEngin,
  title,
  selectedPhotoId = null,
  onSelectPhotoId,
}) {
  const safePhotos = useMemo(() => (Array.isArray(photos) ? photos : []), [photos]);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    safePhotos.findIndex((p) => String(p.id) === String(selectedPhotoId)),
  );
  const activePhoto = safePhotos[activeIndex] ?? null;
  const hasMultiple = safePhotos.length > 1;

  const visibleThumbCount = 4;
  const visibleThumbs = safePhotos.slice(0, visibleThumbCount);
  const extraCount = Math.max(0, safePhotos.length - visibleThumbCount);

  function goPrev() {
    if (!hasMultiple) return;
    const nextIdx = (activeIndex - 1 + safePhotos.length) % safePhotos.length;
    onSelectPhotoId?.(safePhotos[nextIdx].id);
  }

  function goNext() {
    if (!hasMultiple) return;
    const nextIdx = (activeIndex + 1) % safePhotos.length;
    onSelectPhotoId?.(safePhotos[nextIdx].id);
  }

  useEffect(() => {
    if (!lightboxOpen) {
      return undefined;
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft' && safePhotos.length > 1) {
        const nextIdx = (activeIndex - 1 + safePhotos.length) % safePhotos.length;
        onSelectPhotoId?.(safePhotos[nextIdx].id);
      } else if (event.key === 'ArrowRight' && safePhotos.length > 1) {
        const nextIdx = (activeIndex + 1) % safePhotos.length;
        onSelectPhotoId?.(safePhotos[nextIdx].id);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, activeIndex, safePhotos, onSelectPhotoId]);

  const fallbackAlt = title ?? getEnginTypeLabel(typeEngin);

  return (
    <div className="space-y-3">
      {/* Main Photo */}
      <div className="group relative overflow-hidden rounded-2xl border border-[#DCE5DA] bg-white shadow-[0_10px_30px_-18px_rgba(4,51,31,0.22)]">
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Agrandir la photo"
          className="block w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#138A4B]"
        >
          <EnginMediaFrame
            src={activePhoto?.url ?? null}
            alt={fallbackAlt}
            typeEngin={typeEngin}
            className="aspect-4/3 w-full"
            imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            showFallbackHint={!activePhoto}
            fallbackLabel="Aperçu catégorie — aucune photo ajoutée"
            loading="eager"
          />
        </button>

        {/* Counter Badge */}
        <span
          className="pointer-events-none absolute right-3 top-3 rounded-lg bg-[#042416]/75 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-xs"
          aria-label={
            safePhotos.length > 0
              ? `Photo ${activeIndex + 1} sur ${safePhotos.length}`
              : 'Photo d’illustration'
          }
        >
          {safePhotos.length > 0
            ? `${activeIndex + 1} / ${safePhotos.length}`
            : 'Aperçu'}
        </span>

        {/* Zoom affordance */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Ouvrir la galerie en plein écran"
          className="absolute bottom-3 right-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#042416]/70 text-white opacity-90 backdrop-blur-xs transition-opacity hover:bg-[#042416] hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Prev / Next */}
        {hasMultiple ? (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Photo précédente"
              className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#053822] shadow-md transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Photo suivante"
              className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/92 text-[#053822] shadow-md transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {/* Thumbnails Strip */}
      {safePhotos.length > 1 ? (
        <div
          className="grid grid-cols-5 gap-2.5"
          aria-label="Miniatures des photos"
        >
          {visibleThumbs.map((photo, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectPhotoId?.(photo.id)}
                aria-label={`Afficher la photo ${idx + 1}${photo.estPrincipale ? ' (principale)' : ''}`}
                aria-pressed={selected}
                className={`relative aspect-4/3 cursor-pointer overflow-hidden rounded-xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] ${
                  selected
                    ? 'border-[#138A4B] shadow-sm'
                    : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <EnginMediaFrame
                  src={photo.url}
                  alt={`Miniature ${idx + 1}`}
                  typeEngin={typeEngin}
                  className="h-full w-full"
                />
                {photo.estPrincipale ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-1 top-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-[#053822] text-white"
                  >
                    <Star className="h-2.5 w-2.5 fill-current" />
                  </span>
                ) : null}
              </button>
            );
          })}

          {extraCount > 0 ? (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="flex aspect-4/3 cursor-pointer items-center justify-center rounded-xl border border-[#D4E0D2] bg-[#EAF0E8] text-sm font-bold tabular-nums text-[#053822] transition-colors hover:bg-[#DCE7DA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
            >
              +{extraCount}
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Lightbox Modal */}
      {lightboxOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Galerie photo plein écran"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02170E]/92 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative flex max-h-[90vh] w-full max-w-5xl flex-col items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-3 flex w-full items-center justify-between text-white">
              <p className="truncate text-sm font-semibold">
                {fallbackAlt}
                {safePhotos.length > 0 ? (
                  <span className="ml-2 text-xs font-normal tabular-nums text-white/75">
                    ({activeIndex + 1} / {safePhotos.length})
                  </span>
                ) : null}
              </p>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Fermer la galerie plein écran"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative w-full overflow-hidden rounded-2xl bg-[#042416]">
              <EnginMediaFrame
                src={activePhoto?.url ?? null}
                alt={fallbackAlt}
                typeEngin={typeEngin}
                className="max-h-[75vh] w-full"
                imgClassName="max-h-[75vh] w-full object-contain"
                loading="eager"
              />

              {hasMultiple ? (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Photo précédente"
                    className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#053822] shadow-lg hover:bg-white"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Photo suivante"
                    className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#053822] shadow-lg hover:bg-white"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
