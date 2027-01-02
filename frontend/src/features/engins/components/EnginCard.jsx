import {
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Compass,
  Edit3,
  Eye,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import {
  ENGIN_LIMITS,
  ENGIN_STATUT,
  formatDistanceKm,
  formatPriceGnf,
  getEnginTypeLabel,
  getMainPhoto,
} from '../constants/enginConstants.js';
import { EnginMediaFrame } from './EnginMediaFrame.jsx';
import { EnginStatusLabel } from './EnginStatusLabel.jsx';

/**
 * Carte d'engin utilisée dans le catalogue (mode="catalog") et dans Mes engins (mode="owner").
 * Respecte strictement le contrat Lot 4 :
 * - Catalogue : n'affiche ni description, ni disponibilités, ni coordonnées GPS.
 * - Mes engins : affiche les coordonnées GPS privées si renseignées et un menu Actions ▾ accessible.
 */
export function EnginCard({ engin, mode = 'catalog', onRetireClick }) {
  const isOwnerMode = mode === 'owner';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const mainPhoto = getMainPhoto(engin);
  const photoCount = Array.isArray(engin.photos) ? engin.photos.length : 0;
  const typeLabel = getEnginTypeLabel(engin.typeEngin);
  const distanceLabel =
    !isOwnerMode && engin.distanceKm !== undefined && engin.distanceKm !== null
      ? formatDistanceKm(engin.distanceKm)
      : null;
  const hasCoordinates =
    isOwnerMode &&
    engin.latitude !== undefined &&
    engin.latitude !== null &&
    engin.longitude !== undefined &&
    engin.longitude !== null;
  const isRetired = engin.statut === ENGIN_STATUT.RETIRE;

  const title = engin.modele?.trim()
    ? engin.modele.trim()
    : `${typeLabel} #${engin.id}`;

  const ownerName = [engin.proprietaire?.prenom, engin.proprietaire?.nom]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    if (!menuOpen) {
      return undefined;
    }
    function handleOutsideClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border bg-white transition-all duration-200 ${
        menuOpen ? 'z-40' : 'z-0'
      } ${
        isRetired
          ? 'border-[#D5DDD4] opacity-85'
          : 'border-[#DCE5DA] shadow-[0_6px_22px_-16px_rgba(4,51,31,0.22)] hover:-translate-y-0.5 hover:border-[#A9C9A6] hover:shadow-[0_14px_30px_-18px_rgba(4,51,31,0.28)]'
      }`}
    >
      {/* Photo */}
      <Link
        to={`/engins/${engin.id}`}
        className="relative block overflow-hidden rounded-t-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#138A4B]"
      >
        <EnginMediaFrame
          src={mainPhoto?.url ?? null}
          alt={title}
          typeEngin={engin.typeEngin}
          className="aspect-16/10 w-full"
          imgClassName="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          showFallbackHint={!mainPhoto}
          fallbackLabel={isOwnerMode ? 'Sans photo' : 'Aperçu catégorie'}
        />

        <div className="pointer-events-none absolute right-3 top-3">
          <EnginStatusLabel statut={engin.statut} variant="overlay" />
        </div>

        {distanceLabel ? (
          <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-lg bg-[#042416]/78 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-xs">
            <Navigation className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{distanceLabel}</span>
          </span>
        ) : null}

        {isOwnerMode ? (
          <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-md bg-[#042416]/72 px-2 py-0.5 text-[11px] font-medium tabular-nums text-white backdrop-blur-xs">
            <ImageIcon className="h-3 w-3" aria-hidden="true" />
            <span>
              {photoCount}/{ENGIN_LIMITS.MAX_PHOTOS}
            </span>
          </span>
        ) : null}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-medium text-[#138A4B]">{typeLabel}</p>

        <Link
          to={`/engins/${engin.id}`}
          className="mt-1 block truncate text-base font-bold leading-snug text-[#0A2E1C] transition-colors hover:text-[#138A4B] focus-visible:outline-none focus-visible:underline"
          title={title}
        >
          {title}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4C5C52]">
          <MapPin
            className="h-3.5 w-3.5 shrink-0 text-[#138A4B]"
            aria-hidden="true"
          />
          <span className="truncate font-medium">{engin.localisation}</span>
        </div>

        {/* Unboxed inline metadata */}
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5B6B61]">
          {engin.anneeFabrication ? (
            <span className="tabular-nums">Année {engin.anneeFabrication}</span>
          ) : null}
          {engin.anneeFabrication && engin.rayonInterventionKm ? (
            <span aria-hidden="true">·</span>
          ) : null}
          {engin.rayonInterventionKm ? (
            <span className="tabular-nums">Rayon {engin.rayonInterventionKm} km</span>
          ) : null}
          {!isOwnerMode && ownerName ? (
            <>
              {(engin.anneeFabrication || engin.rayonInterventionKm) ? (
                <span aria-hidden="true">·</span>
              ) : null}
              <span className="truncate">{ownerName}</span>
            </>
          ) : null}
        </div>

        {hasCoordinates ? (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#4C5C52]">
            <Compass
              className="h-3.5 w-3.5 shrink-0 text-[#138A4B]"
              aria-hidden="true"
            />
            <span className="truncate tabular-nums">
              {engin.latitude}, {engin.longitude}
            </span>
          </div>
        ) : null}

        {/* Footer row */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EBF0EA] pt-3.5">
          <div className="min-w-0">
            <p className="truncate text-[1.0625rem] font-bold tabular-nums text-[#0B6B2E]">
              {formatPriceGnf(engin.prixJournalier)}
              <span className="ml-1 text-xs font-medium text-[#5B6B61]">
                / jour
              </span>
            </p>
          </div>

          {!isOwnerMode ? (
            <Link
              to={`/engins/${engin.id}`}
              className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-[#053822] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B6B2E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2"
            >
              <span>Voir détails</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          ) : (
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CED9CC] bg-white px-3.5 text-xs font-semibold text-[#053822] transition-colors hover:border-[#8DB48A] hover:bg-[#F3F8F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
              >
                <span>Actions</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    menuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {menuOpen ? (
                <div
                  role="menu"
                  aria-label={`Actions pour ${title}`}
                  className="absolute bottom-full right-0 z-30 mb-1.5 w-48 overflow-hidden rounded-xl border border-[#D4E0D2] bg-white py-1.5 shadow-[0_14px_34px_-12px_rgba(4,51,31,0.3)]"
                >
                  <Link
                    role="menuitem"
                    to={`/engins/${engin.id}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#16261B] transition-colors hover:bg-[#F1F6F0]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                    <span>Consulter la fiche</span>
                  </Link>

                  {!isRetired ? (
                    <>
                      <Link
                        role="menuitem"
                        to={`/engins/${engin.id}/modifier`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#16261B] transition-colors hover:bg-[#F1F6F0]"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                        <span>Modifier la fiche</span>
                      </Link>
                      <Link
                        role="menuitem"
                        to={`/engins/${engin.id}?section=disponibilites`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#16261B] transition-colors hover:bg-[#F1F6F0]"
                      >
                        <CalendarDays className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                        <span>Disponibilités</span>
                      </Link>
                      <Link
                        role="menuitem"
                        to={`/engins/${engin.id}?section=photos`}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-[#16261B] transition-colors hover:bg-[#F1F6F0]"
                      >
                        <ImageIcon className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
                        <span>Photos ({photoCount}/{ENGIN_LIMITS.MAX_PHOTOS})</span>
                      </Link>

                      {onRetireClick ? (
                        <>
                          <div className="my-1 border-t border-[#EBF0EA]" />
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              setMenuOpen(false);
                              onRetireClick(engin);
                            }}
                            className="flex w-full cursor-pointer items-center gap-2.5 px-3.5 py-2 text-left text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Retirer l’engin</span>
                          </button>
                        </>
                      ) : null}
                    </>
                  ) : (
                    <p className="px-3.5 py-2 text-[11px] italic text-[#5B6B61]">
                      Lecture seule définitive
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
