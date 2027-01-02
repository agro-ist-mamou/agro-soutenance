export function FieldLabel({
  htmlFor,
  children,
  required = false,
  optional = false,
  icon: Icon = null,
  rightSlot = null,
  className = '',
  labelClassName = '',
}) {
  const baseLabelClass =
    labelClassName ||
    'inline-flex items-center gap-1.5 text-agro-meta font-semibold text-[#0B2D17]';

  if (!optional && !rightSlot) {
    return (
      <label
        htmlFor={htmlFor}
        className={`mb-1 block ${baseLabelClass} ${className}`}
      >
        {Icon ? (
          <Icon className="h-3.5 w-3.5 shrink-0 text-[#138A4B]" aria-hidden="true" />
        ) : null}
        <span>
          {children}
          {required ? (
            <>
              <span
                aria-hidden="true"
                className="ml-0.5 font-bold text-red-600"
              >
                *
              </span>
              <span className="sr-only"> (obligatoire)</span>
            </>
          ) : null}
        </span>
      </label>
    );
  }

  return (
    <div className={`mb-1 flex items-baseline justify-between gap-2 ${className}`}>
      <label htmlFor={htmlFor} className={baseLabelClass}>
        {Icon ? (
          <Icon className="h-3.5 w-3.5 shrink-0 text-[#138A4B]" aria-hidden="true" />
        ) : null}
        <span>
          {children}
          {required ? (
            <>
              <span
                aria-hidden="true"
                className="ml-0.5 font-bold text-red-600"
              >
                *
              </span>
              <span className="sr-only"> (obligatoire)</span>
            </>
          ) : null}
        </span>
      </label>

      {rightSlot ?? (
        <span className="shrink-0 text-agro-caption font-medium text-slate-500">
          Facultatif
        </span>
      )}
    </div>
  );
}
