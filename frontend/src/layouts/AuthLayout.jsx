import farmerReferenceLeftUrl from '@/assets/images/farmer-reference-left.jpg';
import fieldReferenceBgUrl from '@/assets/images/field-reference-bg.jpg';
import logoUrl from '@/assets/images/logo-agro.png';
import { Navbar } from '@/components/navigation/Navbar.jsx';

export function AuthLayout({ children, variant = 'register' }) {
  const isLogin = variant === 'login';

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Zone supérieure unifiée (en-tête flottant sur le ciel + scène principale) */}
      <div className="relative flex-1 flex flex-col overflow-hidden bg-[#9AD84B] pt-[82px]">
        {/* Arrière-plan champ vert + ciel/nuages extrait de la maquette de référence */}
        <img
          src={fieldReferenceBgUrl}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-top pointer-events-none"
        />

        <Navbar />

        {/* Scène principale fidèle à la maquette */}
        <main className="relative z-10 flex-1 flex items-center lg:min-h-[600px]">
          {/* Visuel gauche d'origine : agriculteur, vagues vertes, logo blanc AGRO et slogan */}
          <div
            aria-hidden="true"
            className="hidden lg:flex items-end justify-start absolute top-0 bottom-2 left-0 max-w-[56%] xl:max-w-[58%] pointer-events-none select-none"
          >
            <img
              src={farmerReferenceLeftUrl}
              alt="Agriculteur souriant consultant AGRO sur son smartphone dans un champ"
              className="h-full w-auto max-w-full object-contain object-left-bottom block"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to right, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 5%)',
                WebkitMaskComposite: 'source-in',
                maskImage:
                  'linear-gradient(to right, rgba(0,0,0,1) 91%, rgba(0,0,0,0) 100%), linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 5%)',
                maskComposite: 'intersect',
              }}
            />
          </div>

          {/* Conteneur central : positionnement et taille exacte de la carte selon la maquette */}
          <div
            className={`relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-7 flex justify-center lg:justify-end ${
              isLogin
                ? 'pt-6 pb-16 lg:pt-[36px] lg:pb-[52px]'
                : 'pt-3 pb-14 lg:pt-[12px] lg:pb-[28px]'
            }`}
          >
            <section
              className={`w-full bg-white rounded-[28px] shadow-[0_14px_40px_rgba(0,0,0,0.16)] flex flex-col justify-center ${
                isLogin
                  ? 'max-w-[520px] xl:max-w-[568px] lg:min-h-[568px] px-6 py-6 sm:px-10 sm:py-7'
                  : 'max-w-[540px] xl:max-w-[596px] lg:min-h-[632px] px-6 py-4 sm:px-10 sm:py-4'
              }`}
            >
              <div
                className={`flex justify-center ${isLogin ? 'mb-2.5' : 'mb-1'}`}
              >
                <img
                  src={logoUrl}
                  alt="AGRO"
                  className={
                    isLogin
                      ? 'h-[80px] sm:h-[90px] w-auto object-contain'
                      : 'h-[70px] sm:h-[78px] w-auto object-contain'
                  }
                />
              </div>
              {children}
            </section>
          </div>

          {/* Transition courbe double vert/lime -> blanc fidèle à la maquette */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 72"
            preserveAspectRatio="none"
            className="absolute bottom-0 left-0 w-full h-11 sm:h-[54px] pointer-events-none z-20"
          >
            {/* Ruban vert moyen */}
            <path
              d="M0,48 C280,50 560,26 770,38 C955,48 1070,66 1215,36 C1305,18 1375,18 1440,30 L1440,72 L0,72 Z"
              fill="#2AA81B"
            />
            {/* Ruban vert lime vif */}
            <path
              d="M0,52 C300,54 580,30 785,44 C965,56 1085,70 1230,38 C1315,20 1380,22 1440,34 L1440,72 L0,72 Z"
              fill="#84EE1A"
            />
            {/* Masse blanche du pied de page */}
            <path
              d="M0,56 C320,58 600,36 800,50 C975,62 1100,72 1245,42 C1325,24 1385,26 1440,38 L1440,72 L0,72 Z"
              fill="#FFFFFF"
            />
          </svg>
        </main>
      </div>

      {/* Pied de page fidèle à la maquette */}
      <footer className="relative z-20 bg-white">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8 pt-0.5 pb-3 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-5 sm:gap-6">
            <img
              src={logoUrl}
              alt="AGRO"
              className="h-10 sm:h-[46px] w-auto object-contain"
            />
            <span
              aria-hidden="true"
              className="hidden sm:inline-block h-8 w-[1.5px] bg-[#0B6B19]/65"
            />
            <span className="text-[15px] sm:text-[16.5px] font-bold text-[#0E541E]">
              Une agriculture prospère, un avenir meilleur
            </span>
          </div>

          <div
            className="flex items-center gap-3.5"
            aria-label="Réseaux sociaux AGRO"
          >
            <span
              aria-hidden="true"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#085A18] text-white inline-flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-current">
                <path d="M13.6 21v-7.6h2.55l.38-2.95H13.6V8.57c0-.86.24-1.44 1.48-1.44h1.58V4.48c-.27-.04-1.2-.12-2.29-.12-2.27 0-3.82 1.38-3.82 3.92v2.17H8v2.95h2.55V21h3.05Z" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#085A18] text-white inline-flex items-center justify-center"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6">
                <rect
                  x="2"
                  y="5"
                  width="20"
                  height="14"
                  rx="3.8"
                  fill="#FFFFFF"
                />
                <polygon points="9.8,8.8 16.2,12 9.8,15.2" fill="#085A18" />
              </svg>
            </span>
            <span
              aria-hidden="true"
              className="h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-[#085A18] text-white inline-flex items-center justify-center text-[19px] font-extrabold tracking-tight"
            >
              in
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
