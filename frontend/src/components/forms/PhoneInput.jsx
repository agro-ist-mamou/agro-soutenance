import { ChevronDown, Phone } from 'lucide-react';

const DIAL_CODES = [
  { code: '+224', country: 'Guinée', colors: ['#CE1126', '#FCD116', '#009460'] },
  { code: '+221', country: 'Sénégal', colors: ['#00853F', '#FDEF42', '#E31B23'] },
  { code: '+223', country: 'Mali', colors: ['#14B53A', '#FCD116', '#CE1126'] },
  {
    code: '+225',
    country: "Côte d'Ivoire",
    colors: ['#F77F00', '#FFFFFF', '#009E60'],
  },
  {
    code: '+226',
    country: 'Burkina Faso',
    colors: ['#EF2B2D', '#009E49', '#FCD116'],
  },
  {
    code: '+232',
    country: 'Sierra Leone',
    colors: ['#1EB53A', '#FFFFFF', '#0072C6'],
  },
  { code: '+33', country: 'France', colors: ['#002395', '#FFFFFF', '#ED2939'] },
];

function CountryFlagSvg({ colors }) {
  return (
    <svg
      viewBox="0 0 24 16"
      className="h-[15px] w-[22px] rounded-[3px] shrink-0 shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]"
      aria-hidden="true"
    >
      <rect x="0" y="0" width="8" height="16" fill={colors[0]} />
      <rect x="8" y="0" width="8" height="16" fill={colors[1]} />
      <rect x="16" y="0" width="8" height="16" fill={colors[2]} />
    </svg>
  );
}

export function PhoneInput({
  id,
  dialCode,
  phone,
  onDialCodeChange,
  onPhoneChange,
  onBlur,
  error,
  placeholder = 'Téléphone (facultatif)',
  disabled = false,
}) {
  const activeCountry =
    DIAL_CODES.find((item) => item.code === dialCode) ?? DIAL_CODES[0];

  return (
    <div>
      <div
        className={`flex items-center rounded-[10px] border bg-white h-[45px] sm:h-[46px] transition-colors focus-within:ring-2 focus-within:ring-[#008A2A]/20 ${
          error
            ? 'border-red-500 focus-within:border-red-600'
            : 'border-[#CFD8D2] focus-within:border-[#008A2A]'
        }`}
      >
        <div className="relative flex items-center gap-2 pl-3.5 pr-3 h-full border-r border-[#CFD8D2] shrink-0">
          <Phone
            className="h-[19px] w-[19px] text-[#0B6B2C] mr-1 shrink-0"
            strokeWidth={2}
            aria-hidden="true"
          />
          <CountryFlagSvg colors={activeCountry.colors} />
          <span className="text-[14.5px] font-semibold text-[#0B2D17] tabular-nums">
            {activeCountry.code}
          </span>
          <ChevronDown
            className="h-4 w-4 text-[#0B6B2C] shrink-0"
            strokeWidth={2.2}
            aria-hidden="true"
          />
          <label htmlFor={`${id}-dial`} className="sr-only">
            Indicatif téléphonique
          </label>
          <select
            id={`${id}-dial`}
            value={dialCode}
            disabled={disabled}
            onChange={(event) => onDialCodeChange(event.target.value)}
            className="absolute inset-0 h-full w-full opacity-0 cursor-pointer"
          >
            {DIAL_CODES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.country} ({item.code})
              </option>
            ))}
          </select>
        </div>

        <label htmlFor={id} className="sr-only">
          Téléphone (facultatif)
        </label>
        <input
          id={id}
          name="telephone"
          type="tel"
          autoComplete="tel-national"
          value={phone}
          disabled={disabled}
          onChange={(event) => onPhoneChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full min-w-0 bg-transparent px-3.5 py-2 text-[14.5px] font-medium text-[#0B2D17] placeholder:text-[#6D7671] focus:outline-none tabular-nums"
        />
      </div>

      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-medium text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
