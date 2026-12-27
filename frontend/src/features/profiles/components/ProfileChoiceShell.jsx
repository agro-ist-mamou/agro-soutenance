import {
  ChevronDown,
  HelpCircle,
  Home,
  LogOut,
  ShieldCheck,
  Sprout,
  TrendingUp,
  User,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ApiRequestError } from '@/services/api/apiClient.js';

const BG_FIELDS_URL = '/maquettes/lot2-profils/assets/bg-choice-fields.jpg';

function GuineaTricolorMap() {
  return (
    <svg
      viewBox="0 0 120 82"
      aria-hidden="true"
      className="h-11 w-auto shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)] sm:h-12"
    >
      <defs>
        <clipPath id="guinea-map-clip">
          <path d="M10 38c3-6 9-12 16-14 5-1 8-6 14-9 6-3 14-4 20-1 4 2 8-1 13-1 6 0 13 4 17 10 3 4 8 6 12 9 5 4 8 9 7 15-1 5-6 9-10 13-3 3-3 9-7 12-4 3-10 3-15 1-3-1-6-5-10-6-5-1-9 2-14 1-5-1-9-6-13-10-4-4-11-4-16-8-4-3-6-9-4-12z" />
        </clipPath>
      </defs>
      <g clipPath="url(#guinea-map-clip)">
        <rect x="0" y="0" width="44" height="82" fill="#E31E24" />
        <rect x="44" y="0" width="32" height="82" fill="#FCD116" />
        <rect x="76" y="0" width="44" height="82" fill="#009444" />
      </g>
    </svg>
  );
}

function CornerLeavesSvg() {
  return (
    <svg
      viewBox="0 0 140 160"
      aria-hidden="true"
      className="pointer-events-none absolute -left-5 -top-4 z-20 hidden w-[96px] select-none drop-shadow-[0_6px_12px_rgba(4,61,22,0.28)] md:block lg:w-[118px]"
    >
      <path
        d="M8 6C34 10 56 26 68 50C42 46 20 30 8 6Z"
        fill="#3CB81E"
      />
      <path
        d="M12 10C32 22 48 36 63 48"
        stroke="#A4E856"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M2 34C32 26 60 32 82 54C52 60 24 54 2 34Z"
        fill="#2A9E16"
      />
      <path
        d="M6 36C30 39 54 44 76 52"
        stroke="#92DF45"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M4 60C28 58 50 68 62 92C38 92 16 80 4 60Z"
        fill="#4BC822"
      />
      <path
        d="M8 62C26 70 42 78 57 88"
        stroke="#B8F268"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M2 94C18 88 34 94 42 114C24 118 8 110 2 94Z"
        fill="#238C12"
      />
    </svg>
  );
}

export function ProfileChoiceShell({ children }) {
  const {
    user,
    profiles,
    activeProfile,
    activeProfileId,
    clearWorkingProfile,
    logout,
  } = useAuth();
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState(null);
  const headerControlsRef = useRef(null);

  useEffect(() => {
    function handlePointerDown(event) {
      if (
        headerControlsRef.current &&
        !headerControlsRef.current.contains(event.target)
      ) {
        setOpenMenu(null);
      }
    }
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    }
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setLogoutError(null);
    setIsLoggingOut(true);
    try {
      await logout();
      await navigate('/login', { replace: true });
    } catch (error) {
      if (error instanceof ApiRequestError) {
        setLogoutError(error.message);
      } else {
        setLogoutError('Impossible de vous déconnecter pour le moment.');
      }
    } finally {
      setIsLoggingOut(false);
    }
  }

  const displayName = user
    ? `${user.prenom ?? ''} ${user.nom ?? ''}`.trim() || user.email || 'Membre AGRO'
    : 'Membre AGRO';

  return (
    <div className="flex min-h-screen flex-col bg-[#043D16] text-[#14281B]">
      {/* En-tête vert forêt fidèle à la maquette (/profils/ajouter uniquement) */}
      <header className="relative z-40 w-full bg-[#043D16] shadow-[0_6px_22px_rgba(2,28,10,0.32)]">
        {/* Courbe dynamique verte lumineuse dans le bandeau */}
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="agroHeaderWave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#043D16" stopOpacity="0" />
              <stop offset="45%" stopColor="#14801E" stopOpacity="0.6" />
              <stop offset="72%" stopColor="#42BD1D" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#08591C" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <path
            d="M660 80 C760 72, 850 18, 970 0 L1180 0 C1050 28, 950 74, 830 80 Z"
            fill="url(#agroHeaderWave)"
          />
          <path
            d="M780 80 C900 72, 1020 34, 1440 14 L1440 80 Z"
            fill="#033212"
            fillOpacity="0.65"
          />
        </svg>

        <div className="relative mx-auto flex h-[62px] w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:h-[66px] sm:px-6 lg:px-8">
          {/* Logo officiel AGRO présenté sur pastille claire + devise */}
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link
              to="/"
              className="inline-flex shrink-0 items-center rounded-xl bg-[#FBF9F2] px-2.5 py-1 shadow-[0_2px_10px_rgba(0,0,0,0.2)] transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5F13D] focus-visible:ring-offset-2 focus-visible:ring-offset-[#043D16]"
            >
              <img
                src={logoUrl}
                alt="AGRO — Accueil"
                className="h-[34px] w-auto object-contain sm:h-[40px]"
              />
            </Link>

            <span
              aria-hidden="true"
              className="hidden h-9 w-px shrink-0 bg-white/30 md:block"
            />

            <p className="hidden text-[13.5px] leading-[1.22] md:block lg:text-[14.5px]">
              <span className="block font-semibold text-white">
                Une agriculture connectée,
              </span>
              <span className="block font-bold text-[#E5F13D]">
                une Guinée plus prospère
              </span>
            </p>
          </div>

          {/* Actions de droite : Accueil · Aide · Compte */}
          <div
            ref={headerControlsRef}
            className="flex shrink-0 items-center gap-2 sm:gap-3.5"
          >
            <Link
              to="/"
              className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#4DD92E] bg-[#0B661B]/65 px-3.5 text-[13.5px] font-bold text-white transition-colors duration-150 hover:bg-[#108222] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5F13D] sm:px-5 sm:text-[14.5px]"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Accueil</span>
            </Link>

            <span
              aria-hidden="true"
              className="hidden h-6 w-px shrink-0 bg-white/35 sm:block"
            />

            {/* Bouton Aide avec popover contextuel */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'help'}
                aria-controls="profile-choice-help-popover"
                onClick={() =>
                  setOpenMenu((current) => (current === 'help' ? null : 'help'))
                }
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5F13D] sm:px-3 sm:text-[14.5px]"
              >
                <HelpCircle className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Aide</span>
              </button>

              {openMenu === 'help' ? (
                <div
                  id="profile-choice-help-popover"
                  role="dialog"
                  aria-label="Aide sur le choix des profils"
                  className="absolute right-0 top-[50px] z-50 w-[300px] rounded-2xl border border-[#C6D8C7] bg-[#FBF9F2] p-4 text-left text-[#16261B] shadow-[0_18px_40px_-10px_rgba(3,40,15,0.45)] sm:w-[330px]"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-[#DDD6C2] pb-2.5">
                    <h2 className="text-[14px] font-extrabold text-[#064B1F]">
                      Comment choisir un profil ?
                    </h2>
                    <button
                      type="button"
                      onClick={() => setOpenMenu(null)}
                      aria-label="Fermer l'aide"
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-[#E4EFE5] hover:text-[#064B1F]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <ul className="mt-3 space-y-2 text-[12.5px] leading-relaxed text-[#2F4336]">
                    <li>
                      <strong className="text-[#064B1F]">1. Étape facultative :</strong>{' '}
                      vous pouvez naviguer librement sur AGRO sans profil métier.
                    </li>
                    <li>
                      <strong className="text-[#064B1F]">2. Cinq profils :</strong>{' '}
                      chaque type correspond à un rôle agricole distinct.
                    </li>
                    <li>
                      <strong className="text-[#064B1F]">3. Plusieurs profils :</strong>{' '}
                      vous pourrez ajouter d&apos;autres types ou changer de profil actif à tout moment depuis votre compte.
                    </li>
                  </ul>
                  <div className="mt-3 border-t border-[#DDD6C2] pt-2.5 text-right">
                    <Link
                      to="/#contact"
                      onClick={() => setOpenMenu(null)}
                      className="text-xs font-bold text-[#0B7D1A] underline underline-offset-2 hover:text-[#064B1F]"
                    >
                      Contacter l&apos;équipe AGRO
                    </Link>
                  </div>
                </div>
              ) : null}
            </div>

            <span
              aria-hidden="true"
              className="hidden h-6 w-px shrink-0 bg-white/35 sm:block"
            />

            {/* Menu compte utilisateur */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === 'account'}
                aria-controls="profile-choice-account-menu"
                aria-label="Ouvrir le menu de mon compte"
                onClick={() =>
                  setOpenMenu((current) =>
                    current === 'account' ? null : 'account',
                  )
                }
                className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5F13D]"
              >
                <User className="h-[22px] w-[22px] shrink-0" strokeWidth={2.2} aria-hidden="true" />
                <ChevronDown
                  className={`h-4 w-4 shrink-0 transition-transform duration-150 ${
                    openMenu === 'account' ? 'rotate-180 text-[#E5F13D]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openMenu === 'account' ? (
                <div
                  id="profile-choice-account-menu"
                  className="absolute right-0 top-[50px] z-50 w-[260px] overflow-hidden rounded-2xl border border-[#C6D8C7] bg-[#FBF9F2] text-left text-[#16261B] shadow-[0_18px_40px_-10px_rgba(3,40,15,0.45)]"
                >
                  <div className="border-b border-[#DDD6C2] bg-[#EDF5EE] px-4 py-3">
                    <p className="truncate text-[13.5px] font-bold text-[#064B1F]">
                      {displayName}
                    </p>
                    <p className="mt-0.5 truncate text-[12px] text-[#3F5345]">
                      {activeProfile
                        ? `Profil actif : ${activeProfile.type}`
                        : 'Navigation sans profil actif'}
                    </p>
                  </div>

                  <div className="p-2">
                    <Link
                      to="/compte"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#16261B] transition-colors hover:bg-[#E4EFE5]"
                    >
                      <User className="h-4 w-4 text-[#0B7D1A]" aria-hidden="true" />
                      <span>Mon compte</span>
                    </Link>

                    {profiles.length > 0 ? (
                      <Link
                        to="/profils/selection"
                        onClick={() => setOpenMenu(null)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#16261B] transition-colors hover:bg-[#E4EFE5]"
                      >
                        <Users className="h-4 w-4 text-[#0B7D1A]" aria-hidden="true" />
                        <span>Mes profils ({profiles.length})</span>
                      </Link>
                    ) : null}

                    {activeProfileId !== null ? (
                      <button
                        type="button"
                        onClick={() => {
                          clearWorkingProfile();
                          setOpenMenu(null);
                          void navigate('/compte');
                        }}
                        className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold text-[#064B1F] transition-colors hover:bg-[#E4EFE5]"
                      >
                        <Sprout className="h-4 w-4 text-[#0B7D1A]" aria-hidden="true" />
                        <span>Naviguer sans profil actif</span>
                      </button>
                    ) : null}
                  </div>

                  <div className="border-t border-[#DDD6C2] p-2">
                    {logoutError ? (
                      <p
                        role="alert"
                        className="mb-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-[11.5px] text-red-700"
                      >
                        {logoutError}
                      </p>
                    ) : null}
                    <button
                      type="button"
                      disabled={isLoggingOut}
                      onClick={() => void handleLogout()}
                      className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isLoggingOut ? 'Déconnexion...' : 'Se déconnecter'}
                      </span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      {/* Fond paysager ensoleillé avec champs verdoyants + grande carte centrale */}
      <main
        className="relative flex flex-1 items-center justify-center overflow-x-clip px-3 pb-8 pt-4 sm:px-6 sm:pb-10 sm:pt-5 lg:px-8"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(16,90,145,0.08) 0%, rgba(255,255,255,0) 42%, rgba(4,61,22,0.18) 100%), url('${BG_FIELDS_URL}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
        }}
      >
        <div className="relative z-10 w-full max-w-[1360px]">
          <CornerLeavesSvg />
          <div className="rounded-[24px] border border-white/80 bg-[#FAFBF9]/95 px-4 pb-5 pt-4 shadow-[0_24px_60px_-14px_rgba(4,48,18,0.34)] backdrop-blur-[2px] sm:rounded-[28px] sm:px-7 sm:pb-6 sm:pt-5 lg:px-9">
            {children}
          </div>
        </div>
      </main>

      {/* Pied de page vert forêt ondulé avec silhouette de la Guinée */}
      <footer className="relative z-20 -mt-5 w-full overflow-hidden">
        {/* Double vague organique verte lumineuse -> vert forêt */}
        <svg
          viewBox="0 0 1440 54"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-[26px] w-full sm:h-[34px]"
        >
          <path
            d="M0 30 C160 4, 340 4, 520 26 C720 50, 960 52, 1180 24 C1290 10, 1380 8, 1440 16 L1440 54 L0 54 Z"
            fill="#4AC61F"
          />
          <path
            d="M0 36 C190 10, 380 12, 580 34 C790 56, 1020 54, 1230 28 C1320 17, 1390 15, 1440 22 L1440 54 L0 54 Z"
            fill="#043D16"
          />
        </svg>

        <div className="bg-[#043D16] px-4 pb-3.5 pt-1 text-white sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-4 lg:flex-row lg:gap-6">
            {/* Trois engagements clés */}
            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-[13.5px] font-semibold sm:text-[14.5px] lg:justify-start">
              <span className="inline-flex items-center gap-2.5">
                <TrendingUp className="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                <span>Développer l&apos;agriculture</span>
              </span>

              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-white/30 sm:block"
              />

              <span className="inline-flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                <span>Sécuriser vos activités</span>
              </span>

              <span
                aria-hidden="true"
                className="hidden h-5 w-px bg-white/30 sm:block"
              />

              <span className="inline-flex items-center gap-2.5">
                <Sprout className="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
                <span>Bâtir une Guinée agricole forte</span>
              </span>
            </div>

            {/* Silhouette tricolore de la Guinée + devise */}
            <div className="flex shrink-0 items-center gap-3">
              <GuineaTricolorMap />
              <p className="text-[13.5px] italic leading-[1.2] sm:text-[14.5px]">
                <span className="block font-medium text-white">Ensemble pour</span>
                <span className="block font-bold text-[#E5F13D]">
                  une agriculture durable
                </span>
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
