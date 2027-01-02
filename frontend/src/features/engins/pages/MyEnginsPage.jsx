import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Info,
  Plus,
  RefreshCw,
  Tractor,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { EnginCard } from '../components/EnginCard.jsx';
import { EnginShell } from '../components/EnginShell.jsx';
import { ENGIN_STATUT, computeEnginStats } from '../constants/enginConstants.js';
import { hasActiveProprietaireProfile } from '../utils/enginPermissions.js';

function KpiCard({ icon, label, value, iconTone }) {
  const IconComponent = icon;
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-[#DCE5DA] bg-white p-4 shadow-[0_6px_20px_-16px_rgba(4,51,31,0.2)] sm:p-5">
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconTone}`}
      >
        <IconComponent className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none tabular-nums text-[#053822]">
          {value}
        </p>
        <p className="mt-1 truncate text-xs font-medium text-[#5B6B61]">
          {label}
        </p>
      </div>
    </div>
  );
}

export function MyEnginsPage() {
  const { profiles, handleSessionError } = useAuth();
  const navigate = useNavigate();
  const isProprietaire = hasActiveProprietaireProfile(profiles);

  const [engins, setEngins] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [successMessage, setSuccessMessage] = useState(null);

  const [pendingRetire, setPendingRetire] = useState(null);
  const [isRetiring, setIsRetiring] = useState(false);
  const [retireError, setRetireError] = useState(null);

  useEffect(() => {
    let active = true;

    async function run() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await enginsApi.listMyEngins();
        if (!active) return;
        setEngins(Array.isArray(response?.engins) ? response.engins : []);
      } catch (error) {
        if (!active) return;
        if (handleSessionError(error)) {
          await navigate('/login', { replace: true });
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
  }, [reloadKey, handleSessionError, navigate]);

  async function confirmRetire() {
    if (!pendingRetire) return;
    setIsRetiring(true);
    setRetireError(null);
    setSuccessMessage(null);
    try {
      await enginsApi.retireEngin(pendingRetire.id);
      setEngins((prev) =>
        prev.map((item) =>
          String(item.id) === String(pendingRetire.id)
            ? { ...item, statut: ENGIN_STATUT.RETIRE }
            : item,
        ),
      );
      setPendingRetire(null);
      setSuccessMessage('L’engin a été retiré de manière logique et définitive.');
    } catch (error) {
      if (handleSessionError(error)) {
        await navigate('/login', { replace: true });
        return;
      }
      setRetireError(parseEnginApiError(error).message);
    } finally {
      setIsRetiring(false);
    }
  }

  const stats = computeEnginStats(engins);

  const filteredEngins = engins.filter((item) => {
    if (statusFilter === 'ALL') return true;
    return item.statut === statusFilter;
  });

  const filterTabs = [
    { id: 'ALL', label: 'Tous', count: stats.total },
    { id: ENGIN_STATUT.DISPONIBLE, label: 'Disponibles', count: stats.disponibles },
    { id: ENGIN_STATUT.EN_MAINTENANCE, label: 'En maintenance', count: stats.enMaintenance },
    { id: ENGIN_STATUT.EN_LOCATION, label: 'En location', count: stats.enLocation },
    { id: ENGIN_STATUT.RETIRE, label: 'Retirés', count: stats.retires },
  ];

  return (
    <EnginShell
      heroVariant="mes"
      backTo="/engins"
      backLabel="Catalogue"
      breadcrumbs={[
        { label: 'Mon compte', to: '/compte' },
        { label: 'Catalogue', to: '/engins' },
        { label: 'Mes engins' },
      ]}
      title="Mes engins"
      subtitle="Gérez vos équipements, suivez leur statut opérationnel et mettez à jour vos disponibilités et photos."
      actions={
        isProprietaire ? (
          <Link
            to="/engins/nouveau"
            className="hidden h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1D9A3D] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#178233] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:inline-flex"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Publier un engin</span>
          </Link>
        ) : null
      }
    >
      <div className="space-y-6">
        {!isProprietaire ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#EDD083] bg-[#FDF4DC] p-5 text-[#5A3B00] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">
                  Profil Propriétaire requis pour gérer des engins
                </p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Le contrat Lot 4 exige un profil métier <strong>PROPRIETAIRE</strong> actif pour publier et administrer des engins.
                </p>
              </div>
            </div>
            <Link
              to="/profils/ajouter"
              className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Ajouter un profil Propriétaire
            </Link>
          </div>
        ) : null}

        {successMessage ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-[#B9DFBC] bg-[#E8F6E9] px-4 py-3 text-sm font-semibold text-[#053822]"
          >
            <Check className="h-4 w-4 shrink-0 text-[#117A34]" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        ) : null}

        {/* KPI Row */}
        {!loadError ? (
          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
            <KpiCard
              icon={Tractor}
              label="Total"
              value={isLoading ? '—' : stats.total}
              iconTone="bg-[#E8F4E9] text-[#0B6B2E]"
            />
            <KpiCard
              icon={CheckCircle2}
              label="Disponibles"
              value={isLoading ? '—' : stats.disponibles}
              iconTone="bg-[#E5F6E8] text-[#117A34]"
            />
            <KpiCard
              icon={Wrench}
              label="En maintenance"
              value={isLoading ? '—' : stats.enMaintenance}
              iconTone="bg-[#FDF1DC] text-[#B45309]"
            />
            <KpiCard
              icon={Ban}
              label="Retirés"
              value={isLoading ? '—' : stats.retires}
              iconTone="bg-[#FBEAEA] text-[#B91C1C]"
            />
          </div>
        ) : null}

        {loadError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs sm:p-10"
          >
            <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[#053822]">
              {loadError.statusCode === 403
                ? 'Accès réservé aux propriétaires'
                : 'Impossible de charger vos engins'}
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#4C5C52]">
              {loadError.message}
              {loadError.statusCode === 404
                ? ' La route GET /engins/mes ne semble pas encore disponible sur le serveur backend.'
                : ''}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              {loadError.statusCode === 403 ? (
                <Link
                  to="/profils/ajouter"
                  className="inline-flex h-10 items-center rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
                >
                  Ajouter un profil Propriétaire
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Réessayer</span>
                </button>
              )}
            </div>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-[#DCE5DA] bg-white"
              >
                <div className="aspect-16/10 w-full animate-pulse bg-[#E5ECE4]" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-20 animate-pulse rounded bg-[#E5ECE4]" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-[#E5ECE4]" />
                  <div className="flex items-center justify-between border-t border-[#EBF0EA] pt-3.5">
                    <div className="h-5 w-24 animate-pulse rounded bg-[#E5ECE4]" />
                    <div className="h-9 w-24 animate-pulse rounded-lg bg-[#E5ECE4]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : engins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C7D7C5] bg-white px-6 py-14 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F6E9] text-[#053822]">
              <Tractor className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-base font-bold text-[#053822]">
              Vous n’avez encore publié aucun engin
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#4C5C52]">
              Créez votre première fiche, puis ajoutez vos disponibilités et au moins une photo pour apparaître dans le catalogue.
            </p>
            {isProprietaire ? (
              <Link
                to="/engins/nouveau"
                className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#117A34] px-5 text-xs font-bold text-white hover:bg-[#0B5B28]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Publier mon premier engin</span>
              </Link>
            ) : null}
          </div>
        ) : (
          <>
            {/* Status Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filtrer mes engins par statut"
              className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#DCE5DA] bg-white p-1.5"
            >
              {filterTabs.map((tab) => {
                const selected = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setStatusFilter(tab.id)}
                    className={`inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] ${
                      selected
                        ? 'bg-[#053822] text-white'
                        : 'text-[#4C5C52] hover:bg-[#F1F6F0] hover:text-[#053822]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`tabular-nums ${
                        selected ? 'text-white/80' : 'text-[#7A8980]'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>

            {filteredEngins.length === 0 ? (
              <p className="rounded-2xl border border-[#DCE5DA] bg-white px-4 py-10 text-center text-sm text-[#4C5C52]">
                Aucun engin avec ce statut pour le moment.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEngins.map((engin) => (
                  <EnginCard
                    key={engin.id}
                    engin={engin}
                    mode="owner"
                    onRetireClick={(item) => {
                      setRetireError(null);
                      setPendingRetire(item);
                    }}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingRetire)}
        title="Retirer cet engin définitivement ?"
        description={
          pendingRetire
            ? `L’engin « ${pendingRetire.modele || pendingRetire.typeEngin} » (#${pendingRetire.id}) passera au statut RETIRE. Cette suppression logique est définitive : il ne sera plus modifiable ni visible dans le catalogue.`
            : ''
        }
        confirmLabel="Confirmer le retrait"
        isBusy={isRetiring}
        error={retireError}
        onConfirm={() => void confirmRetire()}
        onCancel={() => {
          if (!isRetiring) {
            setPendingRetire(null);
            setRetireError(null);
          }
        }}
      />
    </EnginShell>
  );
}
