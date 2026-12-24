export function GlobalErrorFallback({ onReload }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F6F8F7] px-4 text-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-[#075B31]">
          Une erreur d&apos;affichage est survenue
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          L&apos;application a rencontré un problème inattendu. Vous pouvez
          recharger la page pour reprendre normalement.
        </p>
        <button
          type="button"
          onClick={onReload}
          className="mt-6 inline-flex items-center justify-center rounded-[10px] bg-[#008A2A] hover:bg-[#007323] px-5 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#008A2A]"
        >
          Recharger la page
        </button>
      </div>
    </div>
  );
}
