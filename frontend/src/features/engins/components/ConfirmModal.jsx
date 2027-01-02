import { AlertTriangle, Loader2, X } from 'lucide-react';
import { useEffect, useId, useRef } from 'react';

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  tone = 'danger',
  isBusy = false,
  error = null,
  onConfirm,
  onCancel,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    cancelBtnRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape' && !isBusy) {
        onCancel?.();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, isBusy, onCancel]);

  if (!isOpen) {
    return null;
  }

  const isDanger = tone === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022114]/55 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={() => {
        if (!isBusy) {
          onCancel?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="w-full max-w-md rounded-2xl border border-[#DCE5DA] bg-white p-6 shadow-[0_24px_60px_-20px_rgba(2,33,20,0.45)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDanger
                  ? 'bg-red-100 text-red-700'
                  : 'bg-[#E8F6E9] text-[#053822]'
              }`}
            >
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-bold text-[#053822]">
                {title}
              </h2>
              <p
                id={descriptionId}
                className="mt-1.5 text-sm leading-relaxed text-[#4C5C52]"
              >
                {description}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            aria-label="Fermer la fenêtre de confirmation"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#4C5C52] transition-colors hover:bg-[#F1F6F0] hover:text-[#053822] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={isBusy}
            onClick={onCancel}
            className="inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border border-[#CED9CC] bg-white px-4 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onConfirm}
            className={`inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
              isDanger
                ? 'bg-red-700 hover:bg-red-800 focus-visible:ring-red-600'
                : 'bg-[#117A34] hover:bg-[#0B5B28] focus-visible:ring-[#138A4B]'
            }`}
          >
            {isBusy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : null}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
