import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { EnginForm } from '../components/EnginForm.jsx';
import { EnginShell } from '../components/EnginShell.jsx';
import { getEnginTypeLabel } from '../constants/enginConstants.js';
import {
  isEnginOwner,
  isEnginRetired,
} from '../utils/enginPermissions.js';

export function EnginEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, handleSessionError } = useAuth();

  const [engin, setEngin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [noChangeNotice, setNoChangeNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function run() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const response = await enginsApi.getEnginById(id);
        if (!active) return;
        setEngin(response?.engin ?? null);
      } catch (error) {
        if (!active) return;
        if (handleSessionError(error)) {
          await navigate('/login', { replace: true });
          return;
        }
        setLoadError(parseEnginApiError(error).message);
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void run();
    return () => {
      active = false;
    };
  }, [id, handleSessionError, navigate]);

  async function handleSubmit({ payload, isEmptyPatch }) {
    setFieldErrors({});
    setGlobalError(null);
    setNoChangeNotice(null);

    if (isEmptyPatch || Object.keys(payload).length === 0) {
      setNoChangeNotice('Aucune modification détectée à enregistrer.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await enginsApi.updateEngin(id, payload);
      const updatedId = response?.engin?.id ?? id;
      await navigate(`/engins/${updatedId}`, { replace: true });
    } catch (error) {
      if (handleSessionError(error)) {
        await navigate('/login', { replace: true });
        return;
      }
      const parsed = parseEnginApiError(error);
      setFieldErrors(parsed.fieldErrors);
      if (
        parsed.statusCode !== 400 ||
        Object.keys(parsed.fieldErrors).length === 0
      ) {
        setGlobalError(parsed.message);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const owner = isEnginOwner(engin, user);
  const retired = isEnginRetired(engin);
  const title = engin
    ? `Modifier — ${engin.modele?.trim() || getEnginTypeLabel(engin.typeEngin)}`
    : 'Modifier l’engin';

  return (
    <EnginShell
      heroVariant="compact"
      backTo={`/engins/${id}`}
      backLabel="Retour à la fiche"
      breadcrumbs={[
        { label: 'Mes engins', to: '/engins/mes' },
        { label: `Engin #${id}`, to: `/engins/${id}` },
        { label: 'Modifier' },
      ]}
      title={title}
      subtitle="Mettez à jour uniquement les champs nécessaires. Les champs facultatifs vidés seront effacés."
    >
      <div>
        {isLoading ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#DCE5DA] bg-white py-20 text-center">
            <Loader2
              className="h-7 w-7 animate-spin text-[#117A34]"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#053822]">
              Chargement de l’engin...
            </p>
          </div>
        ) : loadError || !engin ? (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center"
          >
            <span className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-[#053822]">
              Impossible de charger cet engin
            </h2>
            <p className="mt-2 text-sm text-[#4C5C52]">{loadError}</p>
            <Link
              to="/engins/mes"
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Retour à mes engins
            </Link>
          </div>
        ) : !owner ? (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-[#EDD083] bg-[#FDF4DC] p-8 text-center text-[#5A3B00]"
          >
            <h2 className="text-base font-bold">
              Modification non autorisée
            </h2>
            <p className="mt-2 text-sm">
              Seul le propriétaire de cet engin peut modifier sa fiche.
            </p>
            <Link
              to={`/engins/${engin.id}`}
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Consulter la fiche
            </Link>
          </div>
        ) : retired ? (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-[#CBD3CE] bg-[#ECEFED] p-8 text-center text-[#3E4842]"
          >
            <h2 className="text-base font-bold">
              Engin retiré — modification impossible
            </h2>
            <p className="mt-2 text-sm">
              Conformément au contrat Lot 4, un engin au statut <strong>RETIRE</strong> est définitivement verrouillé en lecture seule.
            </p>
            <Link
              to={`/engins/${engin.id}`}
              className="mt-5 inline-flex h-10 items-center rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Consulter la fiche
            </Link>
          </div>
        ) : (
          <section className="rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_8px_28px_-18px_rgba(4,51,31,0.22)] sm:p-7">
            {noChangeNotice ? (
              <div
                role="status"
                className="mb-5 flex items-center gap-2 rounded-xl border border-[#B9DFBC] bg-[#E8F6E9] px-4 py-3 text-sm font-semibold text-[#053822]"
              >
                <Check className="h-4 w-4 shrink-0 text-[#117A34]" aria-hidden="true" />
                <span>{noChangeNotice}</span>
              </div>
            ) : null}

            <EnginForm
              mode="edit"
              initialEngin={engin}
              fieldErrors={fieldErrors}
              globalError={globalError}
              isSubmitting={isSubmitting}
              submitLabel="Enregistrer les modifications"
              cancelLabel="Annuler"
              onCancel={() => void navigate(`/engins/${engin.id}`)}
              onSubmit={(result) => void handleSubmit(result)}
            />
          </section>
        )}
      </div>
    </EnginShell>
  );
}
