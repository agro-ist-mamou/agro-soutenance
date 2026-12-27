import { Info } from 'lucide-react';
import { useState } from 'react';

const OAUTH_PROVIDERS = [
  {
    id: 'google',
    label: 'Google',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84Z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
        />
      </svg>
    ),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" fill="#1877F2" />
        <path
          fill="#FFFFFF"
          d="M13.3 19v-6.3h2.1l.32-2.45H13.3V8.7c0-.7.2-1.18 1.2-1.18h1.3V5.32c-.22-.03-1-.1-1.9-.1-1.88 0-3.17 1.15-3.17 3.26v1.77H8.6v2.45h2.13V19h2.57Z"
        />
      </svg>
    ),
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2" />
        <path
          fill="#FFFFFF"
          d="M7.6 10h2.1v6.9H7.6V10Zm1.05-3.35a1.22 1.22 0 1 1 0 2.44 1.22 1.22 0 0 1 0-2.44Zm2.95 3.35h2v.95h.03c.28-.53.97-1.1 2-1.1 2.13 0 2.53 1.4 2.53 3.23v3.82h-2.1v-3.38c0-.8-.02-1.84-1.12-1.84-1.13 0-1.3.88-1.3 1.78v3.44h-2.04V10Z"
        />
      </svg>
    ),
  },
];

export function SocialAuthBar({ compact = false }) {
  const [noticeText, setNoticeText] = useState(null);

  function handleUnavailableClick(providerLabel) {
    setNoticeText(
      `La connexion avec ${providerLabel} est bientôt disponible : elle sera activée dès la mise en place de l'authentification OAuth 2.0 côté backend.`,
    );
  }

  return (
    <div className={compact ? 'mt-3.5' : 'mt-4'}>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-[#E2EAE4]" aria-hidden="true" />
        <span className="text-[12.5px] font-semibold text-[#0B2D17] whitespace-nowrap">
          Ou continuer avec
        </span>
        <span className="h-px flex-1 bg-[#E2EAE4]" aria-hidden="true" />
      </div>

      {/* Boutons visibles avec icônes officielles, mais désactivés (aucune simulation OAuth) */}
      <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
        {OAUTH_PROVIDERS.map((provider) => (
          <button
            key={provider.id}
            type="button"
            aria-disabled="true"
            onClick={() => handleUnavailableClick(provider.label)}
            title={`${provider.label} — Bientôt disponible`}
            className="flex flex-col items-center justify-center gap-0.5 rounded-[10px] border border-[#DCE5DF] bg-[#F7FAF8] px-2.5 py-2 text-[#23432F] transition-colors duration-150 hover:border-[#BFD0C4] hover:bg-[#EFF5F1] cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-1"
          >
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold leading-tight whitespace-nowrap">
              {provider.icon}
              <span>{provider.label}</span>
            </span>
            <span className="text-[10.5px] font-medium leading-none text-slate-500 whitespace-nowrap">
              Bientôt disponible
            </span>
          </button>
        ))}
      </div>

      {noticeText ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-[#D4E4D8] bg-[#F3F8F4] px-3 py-2 text-[12px] leading-relaxed text-[#14532D]"
        >
          <Info className="h-4 w-4 mt-0.5 shrink-0 text-[#008A2A]" aria-hidden="true" />
          <p className="flex-1">{noticeText}</p>
        </div>
      ) : null}
    </div>
  );
}
