import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Tractor,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { EnginCard } from '../components/EnginCard.jsx';
import { EnginFiltersBar } from '../components/EnginFiltersBar.jsx';
import { EnginShell } from '../components/EnginShell.jsx';
import {
  ENGIN_LIMITS,
  buildPaginationRange,
  formatRangeSummary,
} from '../constants/enginConstants.js';
import { hasActiveProprietaireProfile } from '../utils/enginPermissions.js';
import { validateCatalogFilters } from '../validations/enginValidation.js';

function readFiltersFromSearch(searchParams) {
  return {
    typeEngin: searchParams.get('typeEngin') ?? '',
    prixMin: searchParams.get('prixMin') ?? '',
    prixMax: searchParams.get('prixMax') ?? '',
    latitude: searchParams.get('latitude') ?? '',
    longitude: searchParams.get('longitude') ?? '',
    rayonKm: searchParams.get('rayonKm') ?? '',
    page: searchParams.get('page') ?? String(ENGIN_LIMITS.DEFAULT_PAGE),
    limite: searchParams.get('limite') ?? String(ENGIN_LIMITS.DEFAULT_LIMIT),
  };
}

function buildSearchParams(params) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      next.set(key, String(value));
    }
  }
  return next;
}

function CatalogSkeletonGrid() {
  return (
    <div
      aria-label="Chargement des engins"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {[1, 2, 3, 4, 5, 6].map((idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-[#DCE5DA] bg-white"
        >
          <div className="aspect-16/10 w-full animate-pulse bg-[#E5ECE4]" />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 animate-pulse rounded bg-[#E5ECE4]" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-[#E5ECE4]" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-[#E5ECE4]" />
            <div className="flex items-center justify-between border-t border-[#EBF0EA] pt-3.5">
              <div className="h-5 w-28 animate-pulse rounded bg-[#E5ECE4]" />
              <div className="h-9 w-24 animate-pulse rounded-lg bg-[#E5ECE4]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function EnginsCatalogPage() {
  const { profiles, handleSessionError } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const isProprietaire = hasActiveProprietaireProfile(profiles);

  const [formFilters, setFormFilters] = useState(() =>
    readFiltersFromSearch(searchParams),
  );
  const [filterErrors, setFilterErrors] = useState({});

  const [data, setData] = useState({
    engins: [],
    page: ENGIN_LIMITS.DEFAULT_PAGE,
    limite: ENGIN_LIMITS.DEFAULT_LIMIT,
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const searchKey = searchParams.toString();

  useEffect(() => {
    let active = true;

    async function run() {
      const raw = readFiltersFromSearch(new URLSearchParams(searchKey));
      setFormFilters(raw);

      const { params, fieldErrors } = validateCatalogFilters(raw);
      if (!params || Object.keys(fieldErrors).length > 0) {
        if (!active) return;
        setFilterErrors(fieldErrors);
        setIsLoading(false);
        return;
      }

      setFilterErrors({});
      setIsLoading(true);
      setLoadError(null);

      try {
        const response = await enginsApi.listEngins(params);
        if (!active) return;
        setData({
          engins: Array.isArray(response?.engins) ? response.engins : [],
          page: Number(response?.page ?? params.page ?? ENGIN_LIMITS.DEFAULT_PAGE),
          limite: Number(
            response?.limite ?? params.limite ?? ENGIN_LIMITS.DEFAULT_LIMIT,
          ),
          total: Number(response?.total ?? 0),
        });
      } catch (error) {
        if (!active) return;
        if (handleSessionError(error)) {
          await navigate('/login', { replace: true });
          return;
        }
        const parsed = parseEnginApiError(error);
        if (parsed.fieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
          setFilterErrors(parsed.fieldErrors);
        }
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
  }, [searchKey, reloadKey, handleSessionError, navigate]);

  function handleApplyFilters() {
    const { params, fieldErrors } = validateCatalogFilters({
      ...formFilters,
      page: '1',
    });
    if (!params || Object.keys(fieldErrors).length > 0) {
      setFilterErrors(fieldErrors);
      return;
    }
    setFilterErrors({});
    setSearchParams(buildSearchParams(params));
  }

  function handleResetFilters() {
    setFilterErrors({});
    const resetState = {
      typeEngin: '',
      prixMin: '',
      prixMax: '',
      latitude: '',
      longitude: '',
      rayonKm: '',
      page: String(ENGIN_LIMITS.DEFAULT_PAGE),
      limite: String(ENGIN_LIMITS.DEFAULT_LIMIT),
    };
    setFormFilters(resetState);
    setSearchParams(new URLSearchParams());
  }

  function goToPage(nextPage) {
    const current = readFiltersFromSearch(searchParams);
    const { params } = validateCatalogFilters({
      ...current,
      page: String(nextPage),
    });
    if (params) {
      setSearchParams(buildSearchParams(params));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  const totalPages = Math.max(1, Math.ceil(data.total / Math.max(1, data.limite)));
  const paginationItems = buildPaginationRange(data.page, totalPages);
  const rangeSummary = formatRangeSummary(data.page, data.limite, data.total);
  const hasGeoActive = Boolean(
    searchParams.get('latitude') &&
      searchParams.get('longitude') &&
      searchParams.get('rayonKm'),
  );

  return (
    <EnginShell
      heroVariant="catalog"
      breadcrumbs={[
        { label: 'Mon compte', to: '/compte' },
        { label: 'Catalogue d’engins' },
      ]}
      title="Catalogue des engins agricoles"
      subtitle="Trouvez l’équipement adapté à vos travaux agricoles. Filtrez par type, budget journalier ou proximité GPS."
      actions={
        isProprietaire ? (
          <Link
            to="/engins/nouveau"
            className="hidden h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1D9A3D] px-4 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#178233] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:inline-flex"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Publier un engin</span>
          </Link>
        ) : (
          <Link
            to="/engins/mes"
            className="hidden h-10 items-center justify-center whitespace-nowrap rounded-xl bg-white/95 px-4 text-xs font-bold text-[#053822] shadow-sm transition-colors hover:bg-white lg:inline-flex"
          >
            Mes engins
          </Link>
        )
      }
    >
      <div className="space-y-6">
        <div className="relative z-20 lg:-mt-8">
          <EnginFiltersBar
            filters={formFilters}
            fieldErrors={filterErrors}
            isLoading={isLoading}
            onChange={setFormFilters}
            onSubmit={handleApplyFilters}
            onReset={handleResetFilters}
          />
        </div>

        {loadError ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-white p-6 text-center shadow-xs sm:p-10"
          >
            <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[#053822]">
              Impossible de charger le catalogue
            </h2>
            <p className="mx-auto mt-1.5 max-w-lg text-sm text-[#4C5C52]">
              {loadError.message}
              {loadError.statusCode === 404
                ? ' Les routes API /engins du Lot 4 ne sont peut-être pas encore déployées sur le serveur backend.'
                : ''}
            </p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-5 inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Réessayer</span>
            </button>
          </div>
        ) : isLoading ? (
          <CatalogSkeletonGrid />
        ) : data.engins.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C7D7C5] bg-white px-6 py-14 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F6E9] text-[#053822]">
              <Tractor className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-base font-bold text-[#053822]">
              Aucun engin trouvé
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[#4C5C52]">
              Aucun engin ne correspond à vos filtres actuels. À l’étape B, seuls les engins disposant d’au moins une photo apparaissent au catalogue.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex h-10 cursor-pointer items-center rounded-xl border border-[#CED9CC] bg-white px-5 text-xs font-semibold text-[#053822] hover:bg-[#F1F6F0]"
              >
                Réinitialiser les filtres
              </button>
              {isProprietaire ? (
                <Link
                  to="/engins/nouveau"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#117A34] px-5 text-xs font-bold text-white hover:bg-[#0B5B28]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Publier un engin</span>
                </Link>
              ) : null}
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#4C5C52]">
              <p className="font-medium">
                Affichage{' '}
                <strong className="tabular-nums text-[#053822]">
                  {rangeSummary.start}–{rangeSummary.end}
                </strong>{' '}
                sur{' '}
                <strong className="tabular-nums text-[#053822]">
                  {rangeSummary.total}
                </strong>{' '}
                {rangeSummary.total > 1 ? 'engins' : 'engin'}
                {hasGeoActive ? ' · Tri par proximité' : ' · Plus récents d’abord'}
              </p>
              <p className="tabular-nums">
                Page {data.page} sur {totalPages}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.engins.map((engin) => (
                <EnginCard key={engin.id} engin={engin} mode="catalog" />
              ))}
            </div>

            {totalPages > 1 ? (
              <nav
                aria-label="Pagination du catalogue"
                className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DCE5DA] pt-5"
              >
                <p className="text-xs text-[#4C5C52]">
                  Affichage{' '}
                  <span className="font-semibold tabular-nums text-[#053822]">
                    {rangeSummary.start}–{rangeSummary.end}
                  </span>{' '}
                  sur{' '}
                  <span className="font-semibold tabular-nums text-[#053822]">
                    {rangeSummary.total}
                  </span>{' '}
                  engins
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={data.page <= 1}
                    onClick={() => goToPage(data.page - 1)}
                    aria-label="Page précédente"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#CED9CC] bg-white text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {paginationItems.map((item) => {
                    if (typeof item === 'string') {
                      return (
                        <span
                          key={item}
                          className="px-1.5 text-xs text-[#6B7A71]"
                          aria-hidden="true"
                        >
                          …
                        </span>
                      );
                    }
                    const isCurrent = item === data.page;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => goToPage(item)}
                        aria-current={isCurrent ? 'page' : undefined}
                        className={`inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                          isCurrent
                            ? 'bg-[#053822] text-white'
                            : 'border border-[#CED9CC] bg-white text-[#053822] hover:bg-[#F1F6F0]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    disabled={data.page >= totalPages}
                    onClick={() => goToPage(data.page + 1)}
                    aria-label="Page suivante"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#CED9CC] bg-white text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            ) : null}
          </>
        )}
      </div>
    </EnginShell>
  );
}
