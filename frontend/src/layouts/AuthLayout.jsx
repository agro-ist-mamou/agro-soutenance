import { Link } from 'react-router';
import farmerLeftBg from '@/assets/images/farmer-reference-left.jpg';
import fieldBg from '@/assets/images/field-reference-bg.jpg';
import logoUrl from '@/assets/images/logo-agro.png';
import { Footer } from '@/components/navigation/Footer.jsx';
import { UnifiedNavbar } from '@/components/navigation/UnifiedNavbar.jsx';

export function AuthLayout({ children, variant = 'login' }) {
  const isRegister = variant === 'register';

  return (
    <div className="min-h-screen flex flex-col overflow-x-clip bg-[#032510] text-slate-900">
      {/* Section plein écran du formulaire : le footer reste en dessous et ne perturbe jamais la mise en page */}
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-[#EAF7EC]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
        >
          <img
            src={fieldBg}
            alt=""
            className="h-full w-full object-cover object-center"
          />

          {/* Agriculteur souriant + ruban vert AGRO en bas à gauche (desktop / grands écrans) */}
          <img
            src={farmerLeftBg}
            alt=""
            className="hidden lg:block absolute bottom-0 left-0 h-auto w-auto max-h-[min(calc(100%-104px),730px)] min-[1600px]:max-h-[min(calc(100%-104px),830px)] max-w-[49vw] [mask-image:linear-gradient(to_right,black_88%,transparent_100%),linear-gradient(to_bottom,transparent_0%,black_5%,black_100%)] [mask-composite:intersect] [-webkit-mask-composite:source-in]"
          />

          {/* Légère brume lumineuse uniquement sur mobile/tablette pour assurer le contraste */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/5 to-[#075B31]/15 lg:hidden" />

          {/* Vague décorative de transition vers le vert forêt du footer */}
          <svg
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-7 w-full sm:h-9"
          >
            <path
              d="M0,30 C240,68 480,10 760,36 C1040,62 1260,22 1440,34 L1440,72 L0,72 Z"
              fill="#84CC16"
              opacity="0.72"
            />
            <path
              d="M0,44 C260,72 520,24 820,46 C1100,66 1300,32 1440,42 L1440,72 L0,72 Z"
              fill="#032510"
            />
          </svg>
        </div>

        {/* Barre de navigation unifiée flottante AGRO */}
        <UnifiedNavbar />

        {/* Contenu principal : espace ouvert pour l'agriculteur à gauche, carte blanche flottante à droite */}
        <main className="relative z-10 flex flex-1 items-center justify-center px-4 pb-12 pt-[96px] sm:px-6 sm:pb-14 sm:pt-[108px] lg:justify-end lg:px-10 lg:pb-12 lg:pt-[104px] xl:px-16">
          <section
            className={`w-full rounded-[24px] sm:rounded-[28px] border border-[#D8D1BD] bg-[#FBF9F2]/98 shadow-[0_24px_64px_-18px_rgba(7,59,26,0.34)] backdrop-blur-xs ${
              isRegister
                ? 'max-w-[520px] sm:max-w-[550px] lg:mr-2 xl:mr-8 px-5 py-5 sm:px-7 sm:py-5'
                : 'max-w-[460px] sm:max-w-[490px] lg:mr-4 xl:mr-10 px-5 py-6 sm:px-8 sm:py-6'
            }`}
          >
            {/* Logo AGRO centré en tête de carte */}
            <div className={isRegister ? 'mb-1.5 flex justify-center' : 'mb-2.5 flex justify-center'}>
              <Link
                to="/"
                className="inline-flex items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] focus-visible:ring-offset-2"
              >
                <img
                  src={logoUrl}
                  alt="AGRO — Accueil"
                  className={
                    isRegister
                      ? 'h-10 w-auto object-contain sm:h-11'
                      : 'h-12 w-auto object-contain sm:h-14'
                  }
                />
              </Link>
            </div>

            {children}
          </section>
        </main>
      </div>

      {/* Nouveau Footer professionnel placé sous le bloc formulaire */}
      <Footer />
    </div>
  );
}
