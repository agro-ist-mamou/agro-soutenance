import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarDays,
  Check,
  ChevronRight,
  Compass,
  Edit3,
  Info,
  Loader2,
  MapPin,
  Radar,
  Trash2,
  User,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EnginDisponibilitesManager } from '../components/EnginDisponibilitesManager.jsx';
import { EnginGallery } from '../components/EnginGallery.jsx';
import { EnginPhotosManager } from '../components/EnginPhotosManager.jsx';
import { EnginShell } from '../components/EnginShell.jsx';
import { EnginStatusLabel } from '../components/EnginStatusLabel.jsx';
import { EnginTypeIcon } from '../components/EnginTypeIcon.jsx';
import {
  ENGIN_STATUT,
  formatDateFr,
  formatPriceGnf,
  getEnginTypeLabel,
  getMainPhoto,
} from '../constants/enginConstants.js';
import {
  canEditEngin,
  canManageEnginAssets,
  canRetireEngin,
  isEnginOwner,
  isEnginRetired,
} from '../utils/enginPermissions.js';

export function EnginDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, handleSessionError } = useAuth();

  const createdBanner = searchParams.get('created') === '1';
  const focusSection = searchParams.get('section');

  const [engin, setEngin] = useState(null);
  const [selectedPhotoId, setSelectedPhotoId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [showRetireModal, setShowRetireModal] = useState(false);
  const [isRetiring, setIsRetiring] = useState(false);
  const [retireError, setRetireError] = useState(null);
  const [statusNotice, setStatusNotice] = useState(
    createdBanner
      ? 'Engin créé avec succès. Ajoutez maintenant au moins une photo pour qu’il apparaisse dans le catalogue, ainsi que vos périodes de disponibilité.'
      : null,
  );

  const onSessionError = useCallback(
    (error) => {
      if (handleSessionError(error)) {
        void navigate('/login', { replace: true });
        return true;
      }
      return false;
    },
    [handleSessionError, navigate],
  );

  useEffect(() => {
    let active = true;

    async function run() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await enginsApi.getEnginById(id);
        if (!active) return;
        const fetched = response?.engin ?? null;
        setEngin(fetched);
        const main = getMainPhoto(fetched);
        setSelectedPhotoId(main?.id ?? null);
      } catch (error) {
        if (!active) return;
        if (onSessionError(error)) {
          return;
        }
        const parsed = parseEnginApiError(error);
        setLoadError({
          statusCode: parsed.statusCode,
          message: parsed.message,
        });
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void run();
    return () => {
      active = false;
    };
  }, [id, onSessionError]);

  useEffect(() => {
    if (!isLoading && engin && focusSection) {
      const targetId =
        focusSection === 'photos'
          ? 'section-photos'
          : focusSection === 'disponibilites'
            ? 'section-disponibilites'
            : null;
      if (targetId) {
        const element = document.getElementById(targetId);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [isLoading, engin, focusSection]);

  async function handleConfirmRetire() {
    if (!engin) return;
    setIsRetiring(true);
    setRetireError(null);
    try {
      await enginsApi.retireEngin(engin.id);
      setEngin((prev) =>
        prev ? { ...prev, statut: ENGIN_STATUT.RETIRE } : prev,
      );
      setShowRetireModal(false);
      setStatusNotice(
        'Cet engin a été retiré de manière logique et définitive. Il n’est plus modifiable ni visible dans le catalogue.',
      );
    } catch (error) {
      if (onSessionError(error)) {
        return;
      }
      setRetireError(parseEnginApiError(error).message);
    } finally {
      setIsRetiring(false);
    }
  }

  const owner = isEnginOwner(engin, user);
  const retired = isEnginRetired(engin);
  const editable = canEditEngin(engin, user);
  const retirable = canRetireEngin(engin, user);
  const manageableAssets = canManageEnginAssets(engin, user);

  const photos = Array.isArray(engin?.photos) ? engin.photos : [];
  const disponibilites = Array.isArray(engin?.disponibilites)
    ? [...engin.disponibilites].sort((a, b) =>
        String(a.dateDebut ?? '').localeCompare(String(b.dateDebut ?? '')),
      )
    : [];
  const nextPeriod = disponibilites[0] ?? null;

  const typeLabel = engin ? getEnginTypeLabel(engin.typeEngin) : 'Engin';
  const title = engin
    ? engin.modele?.trim() || `${typeLabel} #${engin.id}`
    : 'Fiche engin';
  const ownerFullName = engin
    ? [engin.proprietaire?.prenom, engin.proprietaire?.nom]
        .filter(Boolean)
        .join(' ')
    : '';
  const hasCoordinates =
    owner &&
    engin?.latitude !== undefined &&
    engin?.latitude !== null &&
    engin?.longitude !== undefined &&
    engin?.longitude !== null;

  const topBarContent = (
    <>
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to={owner ? '/engins/mes' : '/engins'}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{owner ? 'Retour à mes engins' : 'Retour au catalogue'}</span>
        </Link>

        <nav
          aria-label="Fil d’Ariane"
          className="hidden min-w-0 items-center gap-1.5 text-xs text-[#6B7A71] md:flex"
        >
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <Link to="/engins" className="hover:text-[#053822] hover:underline">
            Catalogue
          </Link>
          {owner ? (
            <>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <Link to="/engins/mes" className="hover:text-[#053822] hover:underline">
                Mes engins
              </Link>
            </>
          ) : null}
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-[#053822]">{title}</span>
        </nav>
      </div>

      {engin && editable ? (
        <div className="flex items-center gap-2">
          <Link
            to={`/engins/${engin.id}/modifier`}
            className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#CED9CC] bg-white px-3.5 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0]"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Modifier</span>
          </Link>
          {retirable ? (
            <button
              type="button"
              onClick={() => {
                setRetireError(null);
                setShowRetireModal(true);
              }}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-white px-3.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retirer</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </>
  );

  return (
    <EnginShell heroVariant="none" topBarContent={topBarContent}>
      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#DCE5DA] bg-white py-20 text-center">
          <Loader2
            className="h-7 w-7 animate-spin text-[#117A34]"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#053822]">
            Chargement de la fiche engin...
          </p>
        </div>
      ) : loadError || !engin ? (
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-xs"
        >
          <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-lg font-bold text-[#053822]">
            {loadError?.statusCode === 404
              ? 'Engin introuvable'
              : 'Impossible d’afficher cet engin'}
          </h1>
          <p className="mt-2 text-sm text-[#4C5C52]">
            {loadError?.message ??
              'Cet engin n’existe pas, a été retiré ou n’est pas encore publié au catalogue.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/engins"
              className="inline-flex h-10 items-center rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Retour au catalogue
            </Link>
            <Link
              to="/engins/mes"
              className="inline-flex h-10 items-center rounded-xl border border-[#CED9CC] bg-white px-5 text-xs font-semibold text-[#053822] hover:bg-[#F1F6F0]"
            >
              Mes engins
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {statusNotice ? (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#B9DFBC] bg-[#E8F6E9] px-4 py-3 text-sm font-semibold text-[#053822]"
            >
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#117A34]" aria-hidden="true" />
              <span>{statusNotice}</span>
            </div>
          ) : null}

          {retired ? (
            <div className="rounded-xl border border-[#CBD3CE] bg-[#ECEFED] px-4 py-3 text-sm font-medium text-[#3E4842]">
              Cet engin a été retiré définitivement. La fiche reste consultable en lecture seule pour son propriétaire.
            </div>
          ) : null}

          {/* Main 2-column showcase */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <EnginGallery
                photos={photos}
                typeEngin={engin.typeEngin}
                title={title}
                selectedPhotoId={selectedPhotoId}
                onSelectPhotoId={setSelectedPhotoId}
              />
            </div>

            <aside className="flex flex-col rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_6px_22px_-16px_rgba(4,51,31,0.2)] sm:p-6 lg:col-span-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#117A34]">
                  <EnginTypeIcon type={engin.typeEngin} className="h-4 w-4" />
                  <span>{typeLabel}</span>
                </span>
                <EnginStatusLabel statut={engin.statut} variant="badge" />
              </div>

              <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-[#053822]">
                {title}
              </h1>

              <p className="mt-2 text-3xl font-bold tabular-nums text-[#117A34]">
                {formatPriceGnf(engin.prixJournalier)}
                <span className="ml-1.5 text-sm font-medium text-[#5B6B61]">
                  / jour
                </span>
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#EBF0EA] py-3 text-xs text-[#3C4D43]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <MapPin className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                  {engin.localisation}
                </span>
                {engin.anneeFabrication ? (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                    Année {engin.anneeFabrication}
                  </span>
                ) : null}
                {engin.rayonInterventionKm ? (
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Radar className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                    Rayon {engin.rayonInterventionKm} km
                  </span>
                ) : null}
              </div>

              <dl className="mt-4 space-y-2.5 text-xs">
                {ownerFullName ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-[#5B6B61]">
                      <User className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                      <span>Propriétaire</span>
                    </dt>
                    <dd className="font-semibold text-[#14231A]">
                      {ownerFullName}
                    </dd>
                  </div>
                ) : null}

                {hasCoordinates ? (
                  <div className="flex items-center justify-between gap-3">
                    <dt className="flex items-center gap-1.5 text-[#5B6B61]">
                      <Compass className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                      <span>GPS (privé)</span>
                    </dt>
                    <dd className="font-semibold tabular-nums text-[#14231A]">
                      {engin.latitude}, {engin.longitude}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {engin.description ? (
                <div className="mt-5">
                  <h2 className="text-xs font-bold text-[#053822]">
                    Description
                  </h2>
                  <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-[#2A3B31]">
                    {engin.description}
                  </p>
                </div>
              ) : null}

              {/* Availability summary card */}
              <div className="mt-5 rounded-xl border border-[#DCE8DA] bg-[#F2F9F2] p-3.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#053822]">
                  <CalendarDays className="h-4 w-4 text-[#117A34]" aria-hidden="true" />
                  <span>Disponibilités</span>
                </div>
                <p className="mt-1 text-xs text-[#2E4938]">
                  {nextPeriod
                    ? `Du ${formatDateFr(nextPeriod.dateDebut)} au ${formatDateFr(nextPeriod.dateFin)}${
                        disponibilites.length > 1
                          ? ` (+${disponibilites.length - 1} autre${disponibilites.length > 2 ? 's' : ''})`
                          : ''
                      }`
                    : 'Aucune période enregistrée pour le moment.'}
                </p>
              </div>

              {/* Visitor notice (Lot 5 honest boundary) */}
              {!owner ? (
                <p className="mt-auto flex items-start gap-2 pt-5 text-xs leading-relaxed text-[#5B6B61]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#117A34]" aria-hidden="true" />
                  <span>
                    La réservation et le paiement en ligne feront partie du Lot 5. Consultez ci-dessous l’ensemble des périodes disponibles.
                  </span>
                </p>
              ) : (
                <div className="mt-auto flex flex-wrap gap-2 pt-5">
                  <a
                    href="#section-disponibilites"
                    className="inline-flex h-9 flex-1 items-center justify-center whitespace-nowrap rounded-lg border border-[#CED9CC] bg-white px-3 text-xs font-semibold text-[#053822] hover:bg-[#F1F6F0]"
                  >
                    Gérer les dates
                  </a>
                  <a
                    href="#section-photos"
                    className="inline-flex h-9 flex-1 items-center justify-center whitespace-nowrap rounded-lg bg-[#053822] px-3 text-xs font-semibold text-white hover:bg-[#0B6B2E]"
                  >
                    Gérer les photos
                  </a>
                </div>
              )}
            </aside>
          </div>

          {/* Step A: Availabilities */}
          <EnginDisponibilitesManager
            enginId={engin.id}
            disponibilites={disponibilites}
            canManage={manageableAssets}
            isRetired={retired}
            onChange={(nextDispos) =>
              setEngin((prev) =>
                prev ? { ...prev, disponibilites: nextDispos } : prev,
              )
            }
            onSessionError={onSessionError}
          />

          {/* Step B: Photos */}
          <EnginPhotosManager
            enginId={engin.id}
            typeEngin={engin.typeEngin}
            photos={photos}
            canManage={manageableAssets}
            isRetired={retired}
            onChange={(nextPhotos) => {
              setEngin((prev) =>
                prev ? { ...prev, photos: nextPhotos } : prev,
              );
              const nextMain =
                nextPhotos.find((p) => p.estPrincipale) ?? nextPhotos[0];
              setSelectedPhotoId(nextMain ? nextMain.id : null);
            }}
            onSessionError={onSessionError}
          />
        </div>
      )}

      <ConfirmModal
        isOpen={showRetireModal}
        title="Retirer cet engin définitivement ?"
        description="Cette suppression est logique et définitive : l’engin passera au statut RETIRE, disparaîtra du catalogue et ne sera plus modifiable."
        confirmLabel="Confirmer le retrait"
        isBusy={isRetiring}
        error={retireError}
        onConfirm={() => void handleConfirmRetire()}
        onCancel={() => {
          if (!isRetiring) {
            setShowRetireModal(false);
            setRetireError(null);
          }
        }}
      />
    </EnginShell>
  );
}
