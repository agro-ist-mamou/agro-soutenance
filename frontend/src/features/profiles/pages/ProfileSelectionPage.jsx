import { Check, ChevronRight, Info, Sprout } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { ProfilesShell } from '../components/ProfilesShell.jsx';
import { ProfileTypeCard } from '../components/ProfileTypeCard.jsx';
import {
  getProfileImage,
  getProfileTypeMeta,
} from '../constants/profileTypes.js';

export function ProfileSelectionPage() {
  const {
    profiles,
    activeProfileId,
    availableProfileTypes,
    selectActiveProfile,
    clearWorkingProfile,
  } = useAuth();
  const navigate = useNavigate();

  function handleUseProfile(profileId) {
    const ok = selectActiveProfile(profileId);
    if (ok) {
      void navigate('/compte');
    }
  }

  function handleContinueWithoutProfile() {
    clearWorkingProfile();
    void navigate('/compte');
  }

  return (
    <ProfilesShell
      stepLabel={activeProfileId ? 'Profil actif' : 'Choix du profil'}
      stepPercent={activeProfileId ? 100 : 50}
      backTo="/compte"
      backLabel="Mon compte"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mb-3 flex items-center justify-center gap-3">
          <span className="h-px w-12 bg-white/50" aria-hidden="true" />
          <Sprout className="h-5 w-5 text-[#8CE63C]" aria-hidden="true" />
          <span className="h-px w-12 bg-white/50" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(2,61,37,0.75)] sm:text-4xl">
          Choisissez votre profil de travail
        </h1>
        <p className="mt-2 text-sm font-medium text-[#EFF7EE] drop-shadow-[0_1px_8px_rgba(2,61,37,0.75)] sm:text-base">
          Sélectionnez l&apos;un de vos profils actifs sans créer de nouvelle
          fiche, ou accédez directement à votre compte général.
        </p>
      </div>

      {profiles.length === 0 ? (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-[#DCE8DF] bg-white p-6 text-center shadow-sm sm:p-8">
          <p className="text-sm font-semibold text-[#0B4D26]">
            Vous utilisez actuellement AGRO en tant qu&apos;utilisateur simple
          </p>
          <p className="mt-2 text-sm text-slate-600">
            Aucun profil métier n&apos;est encore enregistré sur votre compte.
            Vous pouvez continuer à consulter votre compte librement ou activer
            l&apos;un des cinq profils prédéfinis.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/profils/ajouter"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#0B4D26] px-6 text-sm font-bold text-white hover:bg-[#093E1E]"
            >
              <span>Choisir un profil métier</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/compte"
              className="inline-flex h-11 items-center justify-center rounded-full border border-[#DCE8DF] bg-white px-5 text-sm font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
            >
              Accéder à mon compte
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {profiles.map((profile) => {
            const meta = getProfileTypeMeta(profile.type);
            const isActive = profile.id === activeProfileId;
            return (
              <article
                key={profile.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_10px_28px_-14px_rgba(11,77,38,0.24)] transition-all ${
                  isActive
                    ? 'border-[#0B4D26] ring-2 ring-[#0B4D26]/20'
                    : 'border-[#DCE8DF] hover:border-[#8BC19B]'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F0F7F2]">
                  <img
                    src={getProfileImage(profile.type)}
                    alt={meta?.label ?? profile.type}
                    className="h-full w-full object-cover object-[50%_20%] transition-transform duration-300 group-hover:scale-105"
                  />
                  {isActive ? (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1FA22E] px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      Actif
                    </span>
                  ) : null}
                </div>
                <div className="flex min-w-0 flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-base font-extrabold text-[#0B4D26]">
                      {meta?.label ?? profile.type}
                    </h2>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {meta?.description}
                  </p>
                  <p className="mt-1.5 text-[11.5px] font-medium text-slate-500">
                    {profile.nomOrganisation
                      ? `Organisation : ${profile.nomOrganisation}`
                      : 'Sans organisation'}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => handleUseProfile(profile.id)}
                      className={`inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A] ${
                        isActive
                          ? 'bg-[#0B4D26] text-white'
                          : 'bg-[#0B4D26] text-white hover:bg-[#093E1E]'
                      }`}
                    >
                      {isActive ? 'Profil actif sélectionné' : 'Utiliser ce profil'}
                    </button>
                    <Link
                      to={`/profils/${profile.id}`}
                      className="text-xs font-semibold text-[#0B4D26] underline underline-offset-2 hover:text-[#008A2A]"
                    >
                      Détails
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Accès permanent au compte général sans profil actif */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#DCE8DF] bg-[#EAF5ED]/90 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-[#0D2E1B]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0B4D26]" aria-hidden="true" />
          <span>
            Le changement ou la désactivation du profil actif s&apos;effectue sans
            déconnexion ni suppression de vos fiches existantes. Vous pouvez
            revenir à la navigation générale à tout moment.
          </span>
        </div>
        <div className="flex flex-wrap shrink-0 items-center gap-2">
          {activeProfileId !== null ? (
            <button
              type="button"
              onClick={handleContinueWithoutProfile}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#0B4D26] bg-white px-4 text-xs font-bold text-[#0B4D26] transition-colors hover:bg-[#EFF7F1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008A2A]"
            >
              Naviguer sans profil actif
            </button>
          ) : null}
          <Link
            to="/compte"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-[#C6D8C7] bg-[#FBF9F2] px-4 text-xs font-semibold text-[#0B4D26] hover:bg-[#EFF7F1]"
          >
            Accéder à mon compte général
          </Link>
        </div>
      </div>

      {/* Section ajout d'un profil supplémentaire (types absents de user.profils) */}
      {availableProfileTypes.length > 0 && profiles.length > 0 ? (
        <section className="mt-10 border-t border-[#DCE8DF] pt-8">
          <h2 className="text-lg font-extrabold text-[#0B4D26]">
            Ajouter un profil supplémentaire
          </h2>
          <p className="mt-1 text-xs text-slate-600">
            Seuls les types prédéfinis absents de vos profils actifs sont
            proposés.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {availableProfileTypes.map((meta) => (
              <ProfileTypeCard
                key={meta.id}
                meta={meta}
                actionLabel="Ajouter ce profil"
                onSelect={(typeId) => {
                  void navigate(`/profils/ajouter?type=${typeId}`);
                }}
              />
            ))}
          </div>
        </section>
      ) : null}
    </ProfilesShell>
  );
}
