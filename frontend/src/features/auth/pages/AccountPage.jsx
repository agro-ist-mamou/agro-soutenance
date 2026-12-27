import { AlertCircle, Check, ChevronRight, LogOut, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { Footer } from '@/components/navigation/Footer.jsx';
import { getProfileImage, getProfileTypeMeta } from '@/features/profiles';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { useAuth } from '../hooks/useAuth.js';

export function AccountPage() {
  const {
    user,
    language,
    logout,
    profiles,
    activeProfileId,
    isSimpleUser,
    hasMultipleProfiles,
    availableProfileTypes,
    selectActiveProfile,
  } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!user) {
    return null;
  }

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

  const hasCoordinates = user.latitude !== null && user.longitude !== null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-slate-900">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <Link
            to="/"
            className="flex items-center whitespace-nowrap shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agro-700"
          >
            <img
              src={logoUrl}
              alt="Logo AGRO"
              className="h-9 w-auto object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={isLoggingOut}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 px-4 py-2 text-sm font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-agro-700"
          >
            <LogOut className="h-4 w-4 text-slate-600" aria-hidden="true" />
            <span>{isLoggingOut ? 'Déconnexion...' : 'Déconnexion'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {logoutError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <AlertCircle
              className="h-4 w-4 mt-0.5 shrink-0"
              aria-hidden="true"
            />
            <span>{logoutError}</span>
          </div>
        ) : null}

        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-6 border-b border-slate-200">
            <div>
              <p className="text-xs font-semibold text-agro-700 mb-1">
                Compte actif
              </p>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {user.prenom} {user.nom}
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Identifiant utilisateur{' '}
                <span className="tabular-nums font-medium text-slate-800">
                  #{user.id}
                </span>
              </p>
            </div>
            <p className="text-sm text-slate-600">
              Inscrit le{' '}
              <span className="tabular-nums font-medium text-slate-800">
                {user.dateInscription}
              </span>
            </p>
          </div>

          <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5 text-sm">
            <div>
              <dt className="text-slate-500">Adresse e-mail</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {user.email ?? 'Non renseignée'}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Téléphone</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {user.telephone ?? 'Non renseigné'}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Localisation</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {user.localisation}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Rôle du compte</dt>
              <dd className="mt-1 font-medium text-slate-900">{user.role}</dd>
            </div>

            <div>
              <dt className="text-slate-500">Langue de l&apos;interface</dt>
              <dd className="mt-1 font-medium text-slate-900">
                {language === 'fr' ? 'Français (fr)' : language}
                {user.codeLangue && user.codeLangue !== 'fr'
                  ? ` — secours appliqué pour « ${user.codeLangue} »`
                  : ''}
              </dd>
            </div>

            <div>
              <dt className="text-slate-500">Coordonnées GPS</dt>
              <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                {hasCoordinates
                  ? `${user.latitude}, ${user.longitude}`
                  : 'Non renseignées'}
              </dd>
            </div>
          </dl>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#0B4D26]">
                Mes profils métier
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl leading-relaxed">
                {isSimpleUser
                  ? 'Vous naviguez actuellement en tant qu’utilisateur simple. L’ajout d’un profil métier est facultatif et vous conservez l’accès à votre compte et aux contenus accessibles.'
                  : hasMultipleProfiles
                    ? activeProfileId
                      ? 'Vous possédez plusieurs profils actifs. Vous pouvez changer de profil de travail à tout moment sans créer de nouvelle fiche.'
                      : 'Vous possédez plusieurs profils actifs. Vous pouvez en choisir un dès maintenant ou continuer à consulter votre compte général.'
                    : 'Votre unique profil actif est sélectionné automatiquement comme profil de travail.'}
              </p>
            </div>

            <div className="flex flex-wrap shrink-0 gap-2">
              {hasMultipleProfiles ? (
                <Link
                  to="/profils/selection"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#0B4D26] bg-white px-4 text-xs font-bold text-[#0B4D26] transition-colors hover:bg-[#EFF7F1]"
                >
                  Changer de profil
                </Link>
              ) : null}
              {availableProfileTypes.length > 0 ? (
                <Link
                  to="/profils/ajouter"
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#0B4D26] px-4 text-xs font-bold text-white transition-colors hover:bg-[#093E1E]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isSimpleUser
                      ? 'Choisir un profil métier'
                      : 'Ajouter un profil'}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>

          {profiles.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {profiles.map((profile) => {
                const meta = getProfileTypeMeta(profile.type);
                const isActive = profile.id === activeProfileId;
                return (
                  <article
                    key={profile.id}
                    className={`flex items-center gap-3.5 rounded-xl border p-3.5 transition-colors ${
                      isActive
                        ? 'border-[#0B4D26] bg-[#F3FAF5]'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <img
                      src={getProfileImage(profile.type)}
                      alt={meta?.label ?? profile.type}
                      className="h-14 w-16 shrink-0 rounded-lg bg-[#F0F7F2] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#0B4D26]">
                          {meta?.label ?? profile.type}
                        </h3>
                        {isActive ? (
                          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100/80 px-1.5 py-0.5 text-[10.5px] font-semibold text-[#0B4D26]">
                            <Check className="h-3 w-3" aria-hidden="true" />
                            Actif
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {profile.nomOrganisation ?? 'Sans organisation'}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                        {!isActive && hasMultipleProfiles ? (
                          <button
                            type="button"
                            onClick={() => selectActiveProfile(profile.id)}
                            className="cursor-pointer font-bold text-[#0B4D26] underline underline-offset-2 hover:text-[#008A2A]"
                          >
                            Utiliser
                          </button>
                        ) : null}
                        <Link
                          to={`/profils/${profile.id}`}
                          className="inline-flex items-center gap-0.5 font-semibold text-slate-700 hover:text-[#0B4D26]"
                        >
                          <span>Consulter / modifier</span>
                          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : null}
        </section>
      </main>

      <Footer />
    </div>
  );
}
