import {
  ArrowRight,
  Check,
  Handshake,
  Package,
  Sprout,
  Tractor,
  Users,
} from 'lucide-react';
import { getProfileImage, PROFILE_TYPE } from '../constants/profileTypes.js';

const PROFILE_ICON_MAP = {
  [PROFILE_TYPE.AGRICULTEUR]: Sprout,
  [PROFILE_TYPE.COOPERATIVE]: Users,
  [PROFILE_TYPE.FOURNISSEUR]: Package,
  [PROFILE_TYPE.PROPRIETAIRE]: Tractor,
  [PROFILE_TYPE.ONG]: Handshake,
};

const PROFILE_IMAGE_POSITION_MAP = {
  [PROFILE_TYPE.AGRICULTEUR]: 'object-top',
  [PROFILE_TYPE.COOPERATIVE]: 'object-top',
  [PROFILE_TYPE.FOURNISSEUR]: 'object-center',
  [PROFILE_TYPE.PROPRIETAIRE]: 'object-[65%_center]',
  [PROFILE_TYPE.ONG]: 'object-[center_65%]',
};

export function ProfileTypeCard({
  meta,
  selected = false,
  disabled = false,
  statusLabel = null,
  actionLabel = 'Sélectionner',
  onSelect,
}) {
  const imageSrc = getProfileImage(meta.id);
  const Icon = PROFILE_ICON_MAP[meta.id] ?? Sprout;
  const imagePosition = PROFILE_IMAGE_POSITION_MAP[meta.id] ?? 'object-center';

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-[18px] border bg-white transition-all duration-150 ${
        disabled
          ? 'border-[#DCE5DD] opacity-80'
          : selected
            ? 'border-[#0B7D1A] ring-2 ring-[#0B7D1A]/30 shadow-[0_14px_30px_-12px_rgba(6,75,31,0.34)]'
            : 'border-[#E2EAE3] shadow-[0_8px_22px_-12px_rgba(4,61,22,0.18)] hover:-translate-y-0.5 hover:border-[#8BC493] hover:shadow-[0_14px_28px_-12px_rgba(4,61,22,0.26)]'
      }`}
    >
      {/* Photo réaliste plein cadre en haut de carte */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#DDECE0] xl:aspect-auto xl:h-[192px]">
        <img
          src={imageSrc}
          alt={meta.label}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${imagePosition} transition-transform duration-200 ${
            disabled
              ? 'grayscale-[30%]'
              : 'group-hover:scale-[1.03]'
          }`}
        />
        {selected && !disabled ? (
          <span
            aria-hidden="true"
            className="absolute right-2.5 top-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B7D1A] text-white shadow-md ring-2 ring-white"
          >
            <Check className="h-4 w-4" strokeWidth={2.8} />
          </span>
        ) : null}
      </div>

      {/* Pastille icône circulaire verte chevauchant la jonction photo / corps */}
      <div className="relative z-10 -mt-7 flex justify-center">
        <span
          aria-hidden="true"
          className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-white shadow-[0_4px_12px_rgba(4,61,22,0.22)] transition-colors ${
            disabled
              ? 'bg-[#6B7E71] text-white'
              : selected
                ? 'bg-[#065E13] text-white'
                : 'bg-[#0B7D1A] text-white'
          }`}
        >
          <Icon className="h-6 w-6" strokeWidth={2.1} />
        </span>
      </div>

      {/* Corps centré : titre, description courte, bouton pilule */}
      <div className="flex flex-1 flex-col items-center px-3.5 pb-4 pt-2.5 text-center sm:px-4">
        <h2 className="text-[18px] font-extrabold leading-tight tracking-tight text-[#064B1F]">
          {meta.label}
        </h2>

        {statusLabel ? (
          <span className="mt-1 text-[11.5px] font-semibold text-[#0B7D1A]">
            {statusLabel}
          </span>
        ) : null}

        <p className="mt-2 flex-1 text-[13px] leading-[1.42] text-[#28382D]">
          {meta.description}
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
          className={`mt-4 inline-flex h-[38px] w-full max-w-[176px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border-[1.5px] px-4 text-[13.5px] font-bold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B7D1A] focus-visible:ring-offset-2 ${
            disabled
              ? 'cursor-not-allowed border-[#CBD5CD] bg-[#EDF2EE] text-[#5B6E61]'
              : selected
                ? 'cursor-pointer border-[#0B7D1A] bg-[#0B7D1A] text-white hover:bg-[#086314]'
                : 'cursor-pointer border-[#0B7D1A] bg-white text-[#064B1F] hover:bg-[#E7F4E7]'
          }`}
        >
          {disabled ? (
            <span>Déjà actif</span>
          ) : selected ? (
            <>
              <span>Sélectionné</span>
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.7} aria-hidden="true" />
            </>
          ) : (
            <>
              <span>{actionLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </article>
  );
}
