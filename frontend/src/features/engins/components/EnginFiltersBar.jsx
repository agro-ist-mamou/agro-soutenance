import {
  Banknote,
  Compass,
  ListFilter,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
  Tractor,
} from 'lucide-react';
import { useState } from 'react';
import {
  ENGIN_LIMIT_OPTIONS,
  ENGIN_TYPES,
} from '../constants/enginConstants.js';

export function EnginFiltersBar({
  filters,
  fieldErrors = {},
  isLoading = false,
  onChange,
  onSubmit,
  onReset,
}) {
  const [showGeo, setShowGeo] = useState(
    Boolean(filters.latitude || filters.longitude || filters.rayonKm),
  );
  const [geoStatus, setGeoStatus] = useState(null);

  function updateField(name, value) {
    onChange({
      ...filters,
      [name]: value,
    });
  }

  function handleUseMyPosition() {
    setGeoStatus(null);
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('La géolocalisation n’est pas disponible sur ce navigateur.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);
        setShowGeo(true);
        onChange({
          ...filters,
          latitude: lat,
          longitude: lng,
          rayonKm: filters.rayonKm || '30',
        });
        setGeoStatus('Position récupérée. Cliquez sur « Appliquer » pour rechercher.');
      },
      () => {
        setGeoStatus(
          'Impossible de récupérer votre position. Vous pouvez saisir les coordonnées manuellement.',
        );
      },
      { timeout: 8000 },
    );
  }

  const hasGeoValues = Boolean(
    filters.latitude || filters.longitude || filters.rayonKm,
  );

  const inputBase =
    'mt-1 h-10 w-full rounded-xl border bg-[#F9FBF8] px-3 text-sm text-[#14231A] placeholder:text-[#7A8980] transition-colors focus:bg-white focus:outline-none focus:ring-2';
  const inputOk = `${inputBase} border-[#D4E0D2] focus:border-[#138A4B] focus:ring-[#138A4B]/20`;
  const inputErr = `${inputBase} border-red-400 focus:border-red-600 focus:ring-red-200`;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit?.();
      }}
      noValidate
      className="rounded-2xl border border-[#DCE5DA] bg-white p-4 shadow-[0_12px_32px_-20px_rgba(4,51,31,0.22)] sm:p-5"
    >
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        {/* Type d'engin */}
        <div className="lg:col-span-3">
          <label
            htmlFor="filter-typeEngin"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#3C4D43]"
          >
            <Tractor className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
            <span>Type d’engin</span>
          </label>
          <select
            id="filter-typeEngin"
            name="typeEngin"
            value={filters.typeEngin}
            onChange={(event) => updateField('typeEngin', event.target.value)}
            className={fieldErrors.typeEngin ? inputErr : inputOk}
          >
            <option value="">Tous</option>
            {ENGIN_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {fieldErrors.typeEngin ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {fieldErrors.typeEngin}
            </p>
          ) : null}
        </div>

        {/* Prix min */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-prixMin"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#3C4D43]"
          >
            <Banknote className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
            <span>Prix min</span>
          </label>
          <input
            id="filter-prixMin"
            name="prixMin"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="0 GNF"
            value={filters.prixMin}
            onChange={(event) => updateField('prixMin', event.target.value)}
            className={`${fieldErrors.prixMin ? inputErr : inputOk} tabular-nums`}
          />
          {fieldErrors.prixMin ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {fieldErrors.prixMin}
            </p>
          ) : null}
        </div>

        {/* Prix max */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-prixMax"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#3C4D43]"
          >
            <Banknote className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
            <span>Prix max</span>
          </label>
          <input
            id="filter-prixMax"
            name="prixMax"
            type="number"
            min="0"
            step="any"
            inputMode="decimal"
            placeholder="Sans limite"
            value={filters.prixMax}
            onChange={(event) => updateField('prixMax', event.target.value)}
            className={`${fieldErrors.prixMax ? inputErr : inputOk} tabular-nums`}
          />
          {fieldErrors.prixMax ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {fieldErrors.prixMax}
            </p>
          ) : null}
        </div>

        {/* Limite par page */}
        <div className="lg:col-span-2">
          <label
            htmlFor="filter-limite"
            className="flex items-center gap-1.5 text-xs font-semibold text-[#3C4D43]"
          >
            <ListFilter className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
            <span>Par page</span>
          </label>
          <select
            id="filter-limite"
            name="limite"
            value={filters.limite}
            onChange={(event) => updateField('limite', event.target.value)}
            className={fieldErrors.limite ? inputErr : inputOk}
          >
            {ENGIN_LIMIT_OPTIONS.map((option) => (
              <option key={option} value={String(option)}>
                {option} engins
              </option>
            ))}
          </select>
          {fieldErrors.limite ? (
            <p className="mt-1 text-xs font-medium text-red-700">
              {fieldErrors.limite}
            </p>
          ) : null}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 sm:col-span-2 lg:col-span-3 lg:justify-end">
          <button
            type="button"
            onClick={onReset}
            disabled={isLoading}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D4E0D2] bg-white px-3.5 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Réinitialiser</span>
          </button>

          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#117A34] px-4 text-xs font-bold text-white transition-colors hover:bg-[#0B5B28] disabled:opacity-60 sm:flex-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2"
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Appliquer</span>
          </button>
        </div>
      </div>

      {/* Proximity GPS Toggle */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EBF0EA] pt-3">
        <button
          type="button"
          aria-expanded={showGeo}
          onClick={() => setShowGeo((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0B5B28] hover:text-[#117A34] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
        >
          <Compass className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {showGeo
              ? 'Masquer la recherche par proximité GPS'
              : 'Rechercher par proximité GPS'}
            {hasGeoValues ? ' (active)' : ''}
          </span>
        </button>

        {showGeo ? (
          <button
            type="button"
            onClick={handleUseMyPosition}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#D4E0D2] bg-[#F5F9F4] px-3 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#E7F2E5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <Compass className="h-3.5 w-3.5 text-[#138A4B]" aria-hidden="true" />
            <span>Utiliser ma position</span>
          </button>
        ) : null}
      </div>

      {showGeo ? (
        <div className="mt-3 rounded-xl border border-[#E2EAE0] bg-[#F6FAF5] p-3.5">
          <p className="mb-3 text-xs text-[#4C5C52]">
            Trie les engins du plus proche au plus éloigné et exclut ceux sans coordonnées GPS. Renseignez les trois champs ensemble.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label
                htmlFor="filter-latitude"
                className="block text-xs font-semibold text-[#3C4D43]"
              >
                Latitude
              </label>
              <input
                id="filter-latitude"
                name="latitude"
                type="number"
                step="any"
                placeholder="Ex. 10.3755"
                value={filters.latitude}
                onChange={(event) => updateField('latitude', event.target.value)}
                className={`${fieldErrors.latitude ? inputErr : inputOk} bg-white tabular-nums`}
              />
              {fieldErrors.latitude ? (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {fieldErrors.latitude}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="filter-longitude"
                className="block text-xs font-semibold text-[#3C4D43]"
              >
                Longitude
              </label>
              <input
                id="filter-longitude"
                name="longitude"
                type="number"
                step="any"
                placeholder="Ex. -12.0915"
                value={filters.longitude}
                onChange={(event) => updateField('longitude', event.target.value)}
                className={`${fieldErrors.longitude ? inputErr : inputOk} bg-white tabular-nums`}
              />
              {fieldErrors.longitude ? (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {fieldErrors.longitude}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="filter-rayonKm"
                className="block text-xs font-semibold text-[#3C4D43]"
              >
                Rayon (km)
              </label>
              <input
                id="filter-rayonKm"
                name="rayonKm"
                type="number"
                min="0"
                step="any"
                placeholder="Ex. 50"
                value={filters.rayonKm}
                onChange={(event) => updateField('rayonKm', event.target.value)}
                className={`${fieldErrors.rayonKm ? inputErr : inputOk} bg-white tabular-nums`}
              />
              {fieldErrors.rayonKm ? (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {fieldErrors.rayonKm}
                </p>
              ) : null}
            </div>
          </div>

          {geoStatus ? (
            <p className="mt-2.5 text-xs font-medium text-[#0B5B28]">{geoStatus}</p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
