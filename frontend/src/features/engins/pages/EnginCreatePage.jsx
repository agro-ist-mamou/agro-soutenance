import { Info } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '@/features/auth/hooks/useAuth.js';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { EnginForm } from '../components/EnginForm.jsx';
import { EnginShell } from '../components/EnginShell.jsx';
import { hasActiveProprietaireProfile } from '../utils/enginPermissions.js';

export function EnginCreatePage() {
  const { profiles, handleSessionError } = useAuth();
  const navigate = useNavigate();
  const isProprietaire = hasActiveProprietaireProfile(profiles);

  const [fieldErrors, setFieldErrors] = useState({});
  const [globalError, setGlobalError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit({ payload }) {
    setFieldErrors({});
    setGlobalError(null);
    setIsSubmitting(true);

    try {
      const response = await enginsApi.createEngin(payload);
      const created = response?.engin;
      if (created?.id !== undefined) {
        await navigate(`/engins/${created.id}?section=photos&created=1`, {
          replace: true,
        });
        return;
      }
      await navigate('/engins/mes', { replace: true });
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

  return (
    <EnginShell
      heroVariant="compact"
      backTo="/engins/mes"
      backLabel="Mes engins"
      breadcrumbs={[
        { label: 'Catalogue', to: '/engins' },
        { label: 'Mes engins', to: '/engins/mes' },
        { label: 'Publier un engin' },
      ]}
      title="Publier un engin"
      subtitle="Renseignez votre équipement agricole en 4 étapes simples. Vous pourrez ensuite ajouter vos photos et disponibilités."
    >
      <div className="space-y-5">
        {!isProprietaire ? (
          <div className="flex flex-col gap-3 rounded-2xl border border-[#EDD083] bg-[#FDF4DC] p-5 text-[#5A3B00] sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold">
                  Profil Propriétaire requis
                </p>
                <p className="mt-0.5 text-xs leading-relaxed">
                  Pour enregistrer un nouvel engin sur AGRO, vous devez disposer d’un profil métier <strong>PROPRIETAIRE</strong> actif.
                </p>
              </div>
            </div>
            <Link
              to="/profils/ajouter"
              className="inline-flex h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#053822] px-5 text-xs font-bold text-white hover:bg-[#0B6B2E]"
            >
              Ajouter un profil
            </Link>
          </div>
        ) : null}

        <section className="rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_8px_28px_-18px_rgba(4,51,31,0.22)] sm:p-7">
          <EnginForm
            mode="create"
            fieldErrors={fieldErrors}
            globalError={globalError}
            isSubmitting={isSubmitting}
            submitLabel="Publier l’engin"
            cancelLabel="Annuler"
            onCancel={() => void navigate('/engins/mes')}
            onSubmit={(result) => void handleSubmit(result)}
          />
        </section>
      </div>
    </EnginShell>
  );
}
