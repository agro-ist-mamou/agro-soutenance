import { Check, ChevronRight } from 'lucide-react';
import { getProfileImage } from '../constants/profileTypes.js';

export function ProfileTypeCard({
  meta,
  selected = false,
  disabled = false,
  statusLabel = null,
  actionLabel = 'Choisir ce profil',
  onSelect,
}) {
  const imageSrc = getProfileImage(meta.id);
  const requirementNote = meta.requiresOrganisation
    ? 'Organisation requise'
    : 'Sans organisation · Détails facultatifs';

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border bg-white p-4 shadow-[0_6px_22px_-12px_rgba(11,77,38,0.2)] transition-all duration-150 ${
        disabled
          ? 'border-slate-200 opacity-75'
          : selected
            ? 'border-[#0B4D26] ring-2 ring-[#0B4D26]/20 shadow-[0_12px_28px_-10px_rgba(11,77,38,0.3)]'
            : 'border-[#DCE8DF] hover:border-[#8BC19B] hover:shadow-[0_10px_24px_-12px_rgba(11,77,38,0.25)]'
      }`}
    >
      {selected && !disabled ? (
        <span
          aria-hidden="true"
          className="absolute right-6 top-6 z-10 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B4D26] text-white shadow-sm"
        >
          <Check className="h-4 w-4" strokeWidth={2.5} />
        </span>
      ) : null}

      <div className="overflow-hidden rounded-xl bg-[#F0F7F2]">
        <img
          src={imageSrc}
          alt={meta.label}
          className={`aspect-[4/3] w-full object-cover ${disabled ? 'grayscale-[35%]' : ''}`}
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col text-center">
        <div className="flex flex-col items-center gap-1">
          <h2 className="text-lg font-extrabold text-[#0B4D26] tracking-tight">
            {meta.label}
          </h2>
          {statusLabel ? (
            <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-[#0B4D26]">
              {statusLabel}
            </span>
          ) : null}
        </div>

        <p className="mt-2 flex-1 text-[13px] leading-relaxed text-slate-600">
          {meta.description}
        </p>

        <p className="mt-3 text-center text-[11.5px] font-medium leading-snug text-slate-500">
          {requirementNote}
        </p>

        <button
          type="button"
          disabled={disabled}
          aria-pressed={selected && !disabled}
          onClick={() => {
            if (!disabled && onSelect) {
              onSelect(meta.id);
            }
          }}
          className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border text-[13px] font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2 ${
            disabled
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500'
              : selected
                ? 'cursor-pointer border-[#0B4D26] bg-[#0B4D26] text-white'
                : 'cursor-pointer border-[#0B4D26] bg-white text-[#0B4D26] hover:bg-[#ECF7EE]'
          }`}
        >
          {disabled ? (
            <span>Déjà actif</span>
          ) : selected ? (
            <>
              <span>Profil sélectionné</span>
              <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
            </>
          ) : (
            <>
              <span>{actionLabel}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
