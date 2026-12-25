import { AlertCircle, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import logoUrl from '@/assets/images/logo-agro.png';
import { ApiRequestError } from '@/services/api/apiClient.js';
import { useAuth } from '../hooks/useAuth.js';

export function AccountPage() {
  const { user, language, logout } = useAuth();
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

        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Prochaine étape : choix de votre profil métier
            </h2>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl leading-relaxed">
              La configuration des profils agriculteur, propriétaire d&apos;engins,
              coopérative, fournisseur ou ONG sera disponible dans le lot 2.
            </p>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-200">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between text-xs text-slate-500">
          <span>AGRO · Une agriculture prospère, un avenir meilleur</span>
          <span>IST Mamou</span>
        </div>
      </footer>
    </div>
  );
}
