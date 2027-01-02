import {
  AlertCircle,
  CalendarDays,
  Check,
  Edit3,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { formatDateFr, todayUtcIso } from '../constants/enginConstants.js';
import { validateDisponibiliteForm } from '../validations/enginValidation.js';
import { ConfirmModal } from './ConfirmModal.jsx';

function sortPeriods(list) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) =>
    String(a.dateDebut ?? '').localeCompare(String(b.dateDebut ?? '')),
  );
}

export function EnginDisponibilitesManager({
  enginId,
  disponibilites = [],
  canManage = false,
  isRetired = false,
  onChange,
  onSessionError,
}) {
  const todayUtc = todayUtcIso();
  const sortedPeriods = sortPeriods(disponibilites);

  const [newDates, setNewDates] = useState({ dateDebut: '', dateFin: '' });
  const [newErrors, setNewErrors] = useState({});
  const [newGlobalError, setNewGlobalError] = useState(null);
  const [isAdding, setIsAdding] = useState(false);

  const [editingPeriod, setEditingPeriod] = useState(null);
  const [editDates, setEditDates] = useState({ dateDebut: '', dateFin: '' });
  const [editErrors, setEditErrors] = useState({});
  const [editGlobalError, setEditGlobalError] = useState(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const [successMessage, setSuccessMessage] = useState(null);

  async function handleAddSubmit(event) {
    event.preventDefault();
    setNewErrors({});
    setNewGlobalError(null);
    setSuccessMessage(null);

    const { payload, fieldErrors } = validateDisponibiliteForm(newDates, {
      todayUtc,
      existingPeriods: sortedPeriods,
      checkOverlapLocally: true,
    });

    if (!payload || Object.keys(fieldErrors).length > 0) {
      setNewErrors(fieldErrors);
      return;
    }

    setIsAdding(true);
    try {
      const response = await enginsApi.createDisponibilite(enginId, payload);
      const created = response?.disponibilite;
      if (created) {
        onChange?.(sortPeriods([...sortedPeriods, created]));
      }
      setNewDates({ dateDebut: '', dateFin: '' });
      setSuccessMessage('Période de disponibilité ajoutée.');
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      const parsed = parseEnginApiError(error);
      setNewErrors(parsed.fieldErrors);
      if (
        parsed.isConflict &&
        !parsed.fieldErrors.dateDebut &&
        parsed.message
      ) {
        setNewErrors({ dateDebut: parsed.message });
      } else if (
        parsed.statusCode !== 400 &&
        Object.keys(parsed.fieldErrors).length === 0
      ) {
        setNewGlobalError(parsed.message);
      }
    } finally {
      setIsAdding(false);
    }
  }

  function startEdit(period) {
    setSuccessMessage(null);
    setEditErrors({});
    setEditGlobalError(null);
    setEditingPeriod(period);
    setEditDates({
      dateDebut: period.dateDebut ?? '',
      dateFin: period.dateFin ?? '',
    });
  }

  function cancelEdit() {
    setEditingPeriod(null);
    setEditErrors({});
    setEditGlobalError(null);
  }

  async function handleEditSubmit(event) {
    event.preventDefault();
    if (!editingPeriod) return;

    setEditErrors({});
    setEditGlobalError(null);
    setSuccessMessage(null);

    const { payload, fieldErrors } = validateDisponibiliteForm(editDates, {
      todayUtc,
      original: editingPeriod,
      existingPeriods: sortedPeriods,
      checkOverlapLocally: true,
    });

    if (!payload || Object.keys(fieldErrors).length > 0) {
      setEditErrors(fieldErrors);
      return;
    }

    setIsSavingEdit(true);
    try {
      const response = await enginsApi.updateDisponibilite(
        enginId,
        editingPeriod.id,
        payload,
      );
      const updated = response?.disponibilite;
      if (updated) {
        onChange?.(
          sortPeriods(
            sortedPeriods.map((item) =>
              String(item.id) === String(editingPeriod.id) ? updated : item,
            ),
          ),
        );
      }
      setEditingPeriod(null);
      setSuccessMessage('Période de disponibilité mise à jour.');
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      const parsed = parseEnginApiError(error);
      setEditErrors(parsed.fieldErrors);
      if (
        parsed.isConflict &&
        !parsed.fieldErrors.dateDebut &&
        parsed.message
      ) {
        setEditErrors({ dateDebut: parsed.message });
      } else if (
        parsed.statusCode !== 400 &&
        Object.keys(parsed.fieldErrors).length === 0
      ) {
        setEditGlobalError(parsed.message);
      }
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    setSuccessMessage(null);
    try {
      await enginsApi.deleteDisponibilite(enginId, pendingDelete.id);
      onChange?.(
        sortedPeriods.filter(
          (item) => String(item.id) !== String(pendingDelete.id),
        ),
      );
      if (editingPeriod && String(editingPeriod.id) === String(pendingDelete.id)) {
        cancelEdit();
      }
      setPendingDelete(null);
      setSuccessMessage('Période de disponibilité supprimée.');
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      setDeleteError(parseEnginApiError(error).message);
    } finally {
      setIsDeleting(false);
    }
  }

  const inputClass =
    'mt-1 h-10 w-full rounded-xl border border-[#CED9CC] bg-white px-3 text-sm tabular-nums text-[#14231A] focus:border-[#138A4B] focus:outline-none focus:ring-2 focus:ring-[#138A4B]/20';
  const errorInputClass =
    'mt-1 h-10 w-full rounded-xl border border-red-400 bg-white px-3 text-sm tabular-nums text-[#14231A] focus:border-red-600 focus:outline-none focus:ring-2 focus:ring-red-200';

  return (
    <section
      id="section-disponibilites"
      className="rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_6px_22px_-16px_rgba(4,51,31,0.2)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EBF0EA] pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#053822]">
            <CalendarDays className="h-5 w-5 text-[#117A34]" aria-hidden="true" />
            <span>Périodes de disponibilité</span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#54645A]">
            Dates inclusives (UTC). Deux périodes ne peuvent ni se chevaucher ni se suivre sans au moins un jour d’intervalle.
          </p>
        </div>

        <span className="text-xs font-semibold tabular-nums text-[#4C5C52]">
          {sortedPeriods.length}{' '}
          {sortedPeriods.length > 1 ? 'périodes' : 'période'}
        </span>
      </div>

      {successMessage ? (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-[#B9DFBC] bg-[#E8F6E9] px-3.5 py-2.5 text-xs font-semibold text-[#053822]"
        >
          <Check className="h-4 w-4 shrink-0 text-[#117A34]" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      ) : null}

      <div className="mt-4">
        {sortedPeriods.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C7D7C5] bg-[#F6FAF5] px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#053822]">
              Aucune période de disponibilité enregistrée
            </p>
            <p className="mt-1 text-xs text-[#54645A]">
              Sans période définie, l’engin reste visible mais n’est pas encore réservable.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#EBF0EA] overflow-hidden rounded-xl border border-[#DCE5DA]">
            {sortedPeriods.map((period) => {
              const isEditingThis =
                editingPeriod && String(editingPeriod.id) === String(period.id);

              if (isEditingThis && canManage && !isRetired) {
                return (
                  <li key={period.id} className="bg-[#F4FAF3] p-4">
                    <form onSubmit={handleEditSubmit} noValidate className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-[#053822]">
                          Modifier la période #{period.id}
                        </p>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[#4C5C52] hover:text-[#053822]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Annuler</span>
                        </button>
                      </div>

                      {editGlobalError ? (
                        <div
                          role="alert"
                          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
                        >
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{editGlobalError}</span>
                        </div>
                      ) : null}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <FieldLabel htmlFor={`edit-debut-${period.id}`} required>
                            Date de début
                          </FieldLabel>
                          <input
                            id={`edit-debut-${period.id}`}
                            type="date"
                            value={editDates.dateDebut}
                            onChange={(event) =>
                              setEditDates((prev) => ({
                                ...prev,
                                dateDebut: event.target.value,
                              }))
                            }
                            aria-invalid={Boolean(editErrors.dateDebut)}
                            className={
                              editErrors.dateDebut ? errorInputClass : inputClass
                            }
                          />
                          {editErrors.dateDebut ? (
                            <p className="mt-1 text-xs font-medium text-red-700">
                              {editErrors.dateDebut}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <FieldLabel htmlFor={`edit-fin-${period.id}`} required>
                            Date de fin (incluse)
                          </FieldLabel>
                          <input
                            id={`edit-fin-${period.id}`}
                            type="date"
                            min={editDates.dateDebut || todayUtc}
                            value={editDates.dateFin}
                            onChange={(event) =>
                              setEditDates((prev) => ({
                                ...prev,
                                dateFin: event.target.value,
                              }))
                            }
                            aria-invalid={Boolean(editErrors.dateFin)}
                            className={
                              editErrors.dateFin ? errorInputClass : inputClass
                            }
                          />
                          {editErrors.dateFin ? (
                            <p className="mt-1 text-xs font-medium text-red-700">
                              {editErrors.dateFin}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <p className="text-xs text-[#54645A]">
                        En modification, les deux dates sont renvoyées ; une date de début inchangée reste acceptée même si elle est passée.
                      </p>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={isSavingEdit}
                          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#117A34] px-4 text-xs font-bold text-white hover:bg-[#0B5B28] disabled:opacity-60"
                        >
                          {isSavingEdit ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          <span>Enregistrer</span>
                        </button>
                      </div>
                    </form>
                  </li>
                );
              }

              return (
                <li
                  key={period.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5 transition-colors hover:bg-[#FAFBF9]"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0A2E1C]">
                      Du {formatDateFr(period.dateDebut)} au{' '}
                      {formatDateFr(period.dateFin)}
                    </p>
                    <p className="mt-0.5 text-xs tabular-nums text-[#5B6B61]">
                      {period.dateDebut} → {period.dateFin} (incluse)
                    </p>
                  </div>

                  {canManage && !isRetired ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(period)}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[#CED9CC] bg-white px-3 text-xs font-semibold text-[#053822] transition-colors hover:bg-[#F1F6F0]"
                      >
                        <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Modifier</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setPendingDelete(period);
                        }}
                        className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {canManage && !isRetired ? (
        <form
          onSubmit={handleAddSubmit}
          noValidate
          className="mt-5 rounded-xl border border-[#DCE5DA] bg-[#F7FAF6] p-4"
        >
          <h3 className="text-sm font-bold text-[#053822]">
            Ajouter une période
          </h3>

          {newGlobalError ? (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{newGlobalError}</span>
            </div>
          ) : null}

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div>
              <FieldLabel htmlFor="new-dispo-debut" required>
                Date de début
              </FieldLabel>
              <input
                id="new-dispo-debut"
                name="dateDebut"
                type="date"
                min={todayUtc}
                value={newDates.dateDebut}
                onChange={(event) => {
                  setNewDates((prev) => ({
                    ...prev,
                    dateDebut: event.target.value,
                  }));
                  if (newErrors.dateDebut) {
                    setNewErrors((prev) => ({ ...prev, dateDebut: undefined }));
                  }
                }}
                aria-invalid={Boolean(newErrors.dateDebut)}
                className={newErrors.dateDebut ? errorInputClass : inputClass}
              />
              {newErrors.dateDebut ? (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {newErrors.dateDebut}
                </p>
              ) : null}
            </div>

            <div>
              <FieldLabel htmlFor="new-dispo-fin" required>
                Date de fin (incluse)
              </FieldLabel>
              <input
                id="new-dispo-fin"
                name="dateFin"
                type="date"
                min={newDates.dateDebut || todayUtc}
                value={newDates.dateFin}
                onChange={(event) => {
                  setNewDates((prev) => ({
                    ...prev,
                    dateFin: event.target.value,
                  }));
                  if (newErrors.dateFin) {
                    setNewErrors((prev) => ({ ...prev, dateFin: undefined }));
                  }
                }}
                aria-invalid={Boolean(newErrors.dateFin)}
                className={newErrors.dateFin ? errorInputClass : inputClass}
              />
              {newErrors.dateFin ? (
                <p className="mt-1 text-xs font-medium text-red-700">
                  {newErrors.dateFin}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isAdding}
              className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#053822] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0B6B2E] disabled:opacity-60"
            >
              {isAdding ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Ajouter</span>
            </button>
          </div>
        </form>
      ) : null}

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Supprimer cette disponibilité ?"
        description={
          pendingDelete
            ? `La période du ${pendingDelete.dateDebut} au ${pendingDelete.dateFin} sera définitivement supprimée.`
            : ''
        }
        confirmLabel="Supprimer"
        isBusy={isDeleting}
        error={deleteError}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!isDeleting) {
            setPendingDelete(null);
            setDeleteError(null);
          }
        }}
      />
    </section>
  );
}
