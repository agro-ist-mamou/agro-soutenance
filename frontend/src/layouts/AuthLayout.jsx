import { Link } from 'react-router';
import authAgricultureBg from '@/assets/images/auth-agriculture-bg.jpg';
import logoUrl from '@/assets/images/logo-agro.png';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';

export function AuthLayout({ children, variant = 'login' }) {
  const isRegister = variant === 'register';

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#062c16] text-slate-900">
      {/* Photographie haute résolution nette d'agriculture moderne (sans flou) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <img
          src={authAgricultureBg}
          alt=""
          className="h-full w-full -scale-x-100 object-cover object-[50%_58%]"
        />
        {/* Voile léger pour équilibrer le contraste sans altérer la netteté de la photo */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(4, 34, 16, 0.44) 0%, rgba(4, 34, 16, 0.18) 48%, rgba(4, 34, 16, 0.34) 100%)',
          }}
        />
      </div>

      {/* Barre de navigation unifiée flottante AGRO */}
      <UnifiedNavbar />

      {/* Contenu principal plein écran sans pied de page */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-8 pt-[92px] sm:px-6 sm:pb-10 sm:pt-[102px] lg:justify-between lg:px-12 lg:pb-8 lg:pt-[96px] xl:px-20">
        {/* Accroche discrète côté gauche sur grand écran (zone dégagée au-dessus du tracteur) */}
        <div className="hidden max-w-[440px] lg:block lg:self-start lg:mt-12">
          <div className="flex items-stretch gap-4">
            <span
              aria-hidden="true"
              className="w-[4px] shrink-0 rounded-full bg-[#84CC16]"
            />
            <p className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.02em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.45)]">
              L&apos;agriculture moderne, connectée et durable.
            </p>
          </div>
          <p className="mt-4 max-w-[38ch] pl-5 text-[15.5px] font-medium leading-relaxed text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.45)]">
            Accédez à vos services agricoles, suivez vos activités et collaborez
            avec les acteurs du secteur.
          </p>
        </div>

        {/* Carte de formulaire bien contrastée sur fond plein */}
        <section
          className={`w-full rounded-[24px] border border-[#D8D1BD] bg-[#FBF9F2] shadow-[0_26px_64px_-20px_rgba(0,0,0,0.48)] sm:rounded-[26px] ${
            isRegister
              ? 'max-w-[500px] sm:max-w-[530px] px-5 py-5 sm:px-7 sm:py-5'
              : 'max-w-[440px] sm:max-w-[470px] px-5 py-6 sm:px-8 sm:py-7'
          }`}
        >
          {/* Logo AGRO centré en tête de carte */}
          <div
            className={
              isRegister ? 'mb-1.5 flex justify-center' : 'mb-2.5 flex justify-center'
            }
          >
            <Link
              to="/"
              className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
            >
              <img
                src={logoUrl}
                alt="AGRO — Accueil"
                className={
                  isRegister
                    ? 'h-9 w-auto object-contain sm:h-10'
                    : 'h-11 w-auto object-contain sm:h-12'
                }
              />
            </Link>
          </div>

          {children}
        </section>
      </main>
    </div>
  );
}
