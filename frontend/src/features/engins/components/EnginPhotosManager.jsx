import {
  AlertCircle,
  Check,
  Image as ImageIcon,
  Loader2,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { enginsApi, parseEnginApiError } from '../api/enginsApi.js';
import { ENGIN_LIMITS, formatFileSize } from '../constants/enginConstants.js';
import { validatePhotoFile } from '../validations/enginValidation.js';
import { ConfirmModal } from './ConfirmModal.jsx';
import { EnginMediaFrame } from './EnginMediaFrame.jsx';

export function EnginPhotosManager({
  enginId,
  typeEngin,
  photos = [],
  canManage = false,
  isRetired = false,
  onChange,
  onSessionError,
}) {
  const safePhotos = Array.isArray(photos) ? photos : [];
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const [busyPhotoId, setBusyPhotoId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const [actionError, setActionError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const limitReached = safePhotos.length >= ENGIN_LIMITS.MAX_PHOTOS;
  const fillPercent = Math.min(
    100,
    Math.round((safePhotos.length / ENGIN_LIMITS.MAX_PHOTOS) * 100),
  );

  function clearSelection() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  function applySelectedFile(file) {
    setUploadError(null);
    setActionError(null);
    setSuccessMessage(null);

    if (!file) {
      clearSelection();
      return;
    }

    const validationError = validatePhotoFile(file, {
      existingCount: safePhotos.length,
    });
    if (validationError) {
      clearSelection();
      setUploadError(validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileChange(event) {
    applySelectedFile(event.target.files?.[0] ?? null);
  }

  function handleDrop(event) {
    event.preventDefault();
    setIsDragging(false);
    if (limitReached || isUploading) return;
    const droppedFile = event.dataTransfer?.files?.[0] ?? null;
    if (droppedFile) {
      applySelectedFile(droppedFile);
    }
  }

  async function handleUploadSubmit(event) {
    event.preventDefault();
    setUploadError(null);
    setActionError(null);
    setSuccessMessage(null);

    const validationError = validatePhotoFile(selectedFile, {
      existingCount: safePhotos.length,
    });
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    setIsUploading(true);
    try {
      const response = await enginsApi.uploadPhoto(enginId, selectedFile);
      const created = response?.photo;
      if (created) {
        const nextPhotos = created.estPrincipale
          ? [
              ...safePhotos.map((item) => ({ ...item, estPrincipale: false })),
              created,
            ]
          : [...safePhotos, created];
        onChange?.(nextPhotos);
      }
      clearSelection();
      setSuccessMessage('Photo ajoutée avec succès.');
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      const parsed = parseEnginApiError(error);
      setUploadError(parsed.fieldErrors.photo ?? parsed.message);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleSetMain(photo) {
    setActionError(null);
    setSuccessMessage(null);
    setBusyPhotoId(photo.id);
    try {
      const response = await enginsApi.setMainPhoto(enginId, photo.id);
      const updatedId = response?.photo?.id ?? photo.id;
      onChange?.(
        safePhotos.map((item) => ({
          ...item,
          estPrincipale: String(item.id) === String(updatedId),
        })),
      );
      setSuccessMessage('Photo principale mise à jour.');
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      setActionError(parseEnginApiError(error).message);
    } finally {
      setBusyPhotoId(null);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setIsDeleting(true);
    setDeleteError(null);
    setActionError(null);
    setSuccessMessage(null);
    try {
      await enginsApi.deletePhoto(enginId, pendingDelete.id);
      const remaining = safePhotos.filter(
        (item) => String(item.id) !== String(pendingDelete.id),
      );

      if (pendingDelete.estPrincipale && remaining.length > 0) {
        const oldestIndex = remaining.reduce((bestIdx, item, idx, arr) => {
          return Number(item.id) < Number(arr[bestIdx].id) ? idx : bestIdx;
        }, 0);
        onChange?.(
          remaining.map((item, idx) => ({
            ...item,
            estPrincipale: idx === oldestIndex,
          })),
        );
      } else {
        onChange?.(remaining);
      }

      setPendingDelete(null);
      setSuccessMessage(
        pendingDelete.estPrincipale && remaining.length > 0
          ? 'Photo supprimée. La plus ancienne photo restante est devenue la photo principale.'
          : 'Photo supprimée.',
      );
    } catch (error) {
      if (onSessionError?.(error)) {
        return;
      }
      setDeleteError(parseEnginApiError(error).message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <section
      id="section-photos"
      className="rounded-2xl border border-[#DCE5DA] bg-white p-5 shadow-[0_6px_22px_-16px_rgba(4,51,31,0.2)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EBF0EA] pb-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold text-[#053822]">
            <ImageIcon className="h-5 w-5 text-[#117A34]" aria-hidden="true" />
            <span>Gestion des photos</span>
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#54645A]">
            Formats JPEG, PNG ou WebP · 2 Mo max par photo · jusqu’à 5 photos par engin. Au moins une photo est requise pour apparaître dans le catalogue.
          </p>
        </div>

        <div className="min-w-28 text-right">
          <p className="text-xs font-bold tabular-nums text-[#053822]">
            {safePhotos.length} / {ENGIN_LIMITS.MAX_PHOTOS} photos
          </p>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5ECE4]">
            <div
              className="h-full rounded-full bg-[#117A34] transition-all duration-300"
              style={{ width: `${fillPercent}%` }}
            />
          </div>
        </div>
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

      {actionError ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{actionError}</span>
        </div>
      ) : null}

      {canManage && !isRetired ? (
        <form
          onSubmit={handleUploadSubmit}
          onDragOver={(event) => {
            event.preventDefault();
            if (!limitReached && !isUploading) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-4 rounded-xl border-2 border-dashed p-4 transition-colors ${
            isDragging
              ? 'border-[#117A34] bg-[#EDF7EE]'
              : 'border-[#CDDACA] bg-[#F7FAF6]'
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-bold text-[#053822]">
                Ajouter une photo
              </p>
              <p className="text-xs text-[#54645A]">
                Glissez-déposez une image ici ou utilisez le sélecteur français ci-dessous.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <input
                  ref={fileInputRef}
                  id="engin-photo-input"
                  name="photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={limitReached || isUploading}
                  onChange={handleFileChange}
                  className="sr-only"
                />
                <label
                  htmlFor="engin-photo-input"
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border border-[#CED9CC] bg-white px-4 text-xs font-bold text-[#053822] transition-colors ${
                    limitReached || isUploading
                      ? 'cursor-not-allowed opacity-50'
                      : 'cursor-pointer hover:border-[#117A34] hover:bg-[#EEF7F0]'
                  }`}
                >
                  <Upload className="h-3.5 w-3.5 text-[#117A34]" aria-hidden="true" />
                  <span>Choisir une image</span>
                </label>
                <span className="min-w-0 truncate text-xs text-[#4C5C52]">
                  {selectedFile
                    ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                    : 'Aucun fichier sélectionné'}
                </span>
              </div>

              {limitReached ? (
                <p className="text-xs font-medium text-[#8A5A00]">
                  Limite de {ENGIN_LIMITS.MAX_PHOTOS} photos atteinte. Supprimez une photo pour en ajouter une nouvelle.
                </p>
              ) : null}
              {uploadError ? (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {uploadError}
                </p>
              ) : null}
            </div>

            {previewUrl ? (
              <div className="flex shrink-0 flex-col items-center gap-2.5 sm:items-end">
                <img
                  src={previewUrl}
                  alt="Aperçu avant envoi"
                  className="h-24 w-36 rounded-xl border border-[#CED9CC] object-cover shadow-xs"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearSelection}
                    disabled={isUploading}
                    className="cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#4C5C52] hover:bg-white hover:text-[#053822]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isUploading || limitReached}
                    className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl bg-[#117A34] px-4 text-xs font-bold text-white hover:bg-[#0B5B28] disabled:opacity-60"
                  >
                    {isUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>Envoyer</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </form>
      ) : null}

      <div className="mt-5">
        {safePhotos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C7D7C5] bg-[#F6FAF5] px-4 py-8 text-center">
            <p className="text-sm font-semibold text-[#053822]">
              Aucune photo enregistrée pour cet engin
            </p>
            <p className="mt-1 text-xs text-[#54645A]">
              {canManage && !isRetired
                ? 'Ajoutez une première image : elle sera automatiquement définie comme photo principale.'
                : 'Le propriétaire n’a pas encore ajouté de photo.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {safePhotos.map((photo) => {
              const isBusy = String(busyPhotoId) === String(photo.id);
              return (
                <article
                  key={photo.id}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    photo.estPrincipale
                      ? 'border-[#117A34] ring-1 ring-[#117A34]/25'
                      : 'border-[#DCE5DA]'
                  }`}
                >
                  <EnginMediaFrame
                    src={photo.url}
                    alt={`Photo #${photo.id}`}
                    typeEngin={typeEngin}
                    className="aspect-4/3 w-full"
                    showFallbackHint
                    fallbackLabel="Aperçu indisponible"
                  />

                  <div className="space-y-2.5 p-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      {photo.estPrincipale ? (
                        <span className="inline-flex items-center gap-1 font-bold text-[#0B5B28]">
                          <Star
                            className="h-3.5 w-3.5 fill-[#117A34] text-[#117A34]"
                            aria-hidden="true"
                          />
                          <span>Photo principale</span>
                        </span>
                      ) : (
                        <span className="font-medium text-[#5B6B61]">
                          Photo secondaire
                        </span>
                      )}
                      <span className="tabular-nums text-[#6B7A71]">
                        #{photo.id}
                      </span>
                    </div>

                    {canManage && !isRetired ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EBF0EA] pt-2.5">
                        {!photo.estPrincipale ? (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleSetMain(photo)}
                            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#EAF5EA] px-3 text-xs font-bold text-[#053822] transition-colors hover:bg-[#117A34] hover:text-white disabled:opacity-50"
                          >
                            {isBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                            ) : (
                              <Star className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>Principale</span>
                          </button>
                        ) : (
                          <span className="text-xs italic text-[#54645A]">
                            Affichée en premier
                          </span>
                        )}

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => {
                            setDeleteError(null);
                            setPendingDelete(photo);
                          }}
                          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Supprimer</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(pendingDelete)}
        title="Supprimer cette photo ?"
        description={
          pendingDelete?.estPrincipale && safePhotos.length > 1
            ? 'Cette photo est actuellement principale. En la supprimant, la plus ancienne photo restante deviendra automatiquement la photo principale.'
            : 'Cette photo sera définitivement supprimée de la fiche de l’engin.'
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
