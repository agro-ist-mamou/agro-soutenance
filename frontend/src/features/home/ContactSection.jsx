import { useState } from 'react';
import { Link } from 'react-router';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  GraduationCap,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';

const SUBJECT_OPTIONS = [
  { value: 'general', label: 'Question générale sur AGRO' },
  { value: 'location', label: "Location d'engins agricoles" },
  { value: 'troc-intrants', label: 'Troc ou intrants agricoles' },
  { value: 'partenariat', label: 'Partenariat (Coopérative / ONG)' },
  { value: 'support', label: 'Signaler un problème technique' },
];

const MAX_MESSAGE_LENGTH = 1000;

function validateContactForm(values) {
  const errors = {};
  const nom = values.nom.trim();
  const coordonnees = values.coordonnees.trim();
  const message = values.message.trim();

  if (nom.length < 2) {
    errors.nom = 'Indiquez votre nom complet (au moins 2 caractères).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phonePattern = /^[+\d][\d\s()-]{6,}$/;
  if (!coordonnees) {
    errors.coordonnees = 'Renseignez une adresse e-mail ou un numéro de téléphone.';
  } else if (!emailPattern.test(coordonnees) && !phonePattern.test(coordonnees)) {
    errors.coordonnees = 'Saisissez une adresse e-mail ou un numéro de téléphone valide.';
  }

  if (message.length < 10) {
    errors.message = 'Votre message doit contenir au moins 10 caractères.';
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Votre message ne doit pas dépasser ${MAX_MESSAGE_LENGTH} caractères.`;
  }

  return errors;
}

export function ContactSection({ id = 'contact' }) {
  const [values, setValues] = useState({
    nom: '',
    coordonnees: '',
    objet: SUBJECT_OPTIONS[0].value,
    message: '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [preparedMessage, setPreparedMessage] = useState(null);
  const [copied, setCopied] = useState(false);

  const selectedSubjectLabel =
    SUBJECT_OPTIONS.find((option) => option.value === values.objet)?.label ??
    SUBJECT_OPTIONS[0].label;

  function computeVisibleErrors(nextValues, nextTouched) {
    const allErrors = validateContactForm(nextValues);
    const visible = {};
    for (const key of Object.keys(allErrors)) {
      if (nextTouched[key]) {
        visible[key] = allErrors[key];
      }
    }
    return visible;
  }

  function handleChange(field, nextValue) {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    if (preparedMessage) {
      setPreparedMessage(null);
      setCopied(false);
    }
    if (touched[field] || errors[field]) {
      setErrors(computeVisibleErrors(nextValues, touched));
    }
  }

  function handleBlur(field) {
    const nextTouched = { ...touched, [field]: true };
    setTouched(nextTouched);
    setErrors(computeVisibleErrors(values, nextTouched));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const allTouched = { nom: true, coordonnees: true, message: true };
    setTouched(allTouched);

    const validationErrors = validateContactForm(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setPreparedMessage(null);
      return;
    }

    setErrors({});
    setCopied(false);
    setPreparedMessage(
      [
        `Objet : ${selectedSubjectLabel}`,
        `De : ${values.nom.trim()} (${values.coordonnees.trim()})`,
        '',
        values.message.trim(),
      ].join('\n'),
    );
  }

  async function handleCopy() {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function handleReset() {
    setValues({
      nom: '',
      coordonnees: '',
      objet: SUBJECT_OPTIONS[0].value,
      message: '',
    });
    setTouched({});
    setErrors({});
    setPreparedMessage(null);
    setCopied(false);
  }

  return (
    <section
      id={id}
      aria-labelledby="contact-title"
      className="bg-[#E4EFE5] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Colonne gauche : coordonnées officielles vérifiées du projet */}
          <div className="lg:col-span-5">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4D22]">
              <span
                aria-hidden="true"
                className="h-1 w-6 rounded-full bg-[#EAB308]"
              />
              <span>Contact et accompagnement</span>
            </p>
            <h2
              id="contact-title"
              className="mt-3 text-[clamp(1.75rem,3vw,2.45rem)] font-extrabold leading-[1.15] tracking-tight text-[#0B4D22]"
            >
              Échanger avec l&apos;équipe AGRO
            </h2>
            <p className="mt-4 text-[15.5px] leading-[1.7] text-[#35463A]">
              Une question sur la plateforme, une idée de partenariat avec une
              coopérative ou une ONG, ou un retour sur le projet ? Retrouvez nos
              informations officielles ci-dessous ou préparez votre message.
            </p>

            <dl className="mt-9 divide-y divide-[#C6D8C7] border-y border-[#C6D8C7]">
              <div className="flex items-start gap-4 py-5">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-agro-700"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[14px] font-semibold text-slate-900">
                    Établissement & localisation
                  </dt>
                  <dd className="mt-1 text-[14.5px] leading-relaxed text-slate-600">
                    Institut Supérieur de Technologie (IST) de Mamou
                    <span className="block">Mamou, Guinée</span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-4 py-5">
                <GraduationCap
                  className="mt-0.5 h-5 w-5 shrink-0 text-agro-700"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[14px] font-semibold text-slate-900">
                    Équipe projet
                  </dt>
                  <dd className="mt-1 text-[14.5px] leading-relaxed text-slate-600">
                    Projet Licence Génie Informatique — conçu par une équipe de
                    cinq étudiants.
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-4 py-5">
                <ExternalLink
                  className="mt-0.5 h-5 w-5 shrink-0 text-agro-700"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <dt className="text-[14px] font-semibold text-slate-900">
                    Dépôt GitHub du groupe
                  </dt>
                  <dd className="mt-1 text-[14.5px] leading-relaxed text-slate-600">
                    <a
                      href="https://github.com/agro-ist-mamou/agro-soutenance"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-agro-700 underline decoration-[#15803D]/40 underline-offset-4 transition-colors hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
                    >
                      github.com/
                      <wbr />
                      agro-ist-mamou/
                      <wbr />
                      <span className="whitespace-nowrap">agro-soutenance</span>
                    </a>
                    <span className="mt-1 block text-[13px] text-slate-500">
                      Pour consulter l&apos;avancement ou ouvrir un ticket
                      technique.
                    </span>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-4 py-5">
                <ShieldCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-agro-700"
                  aria-hidden="true"
                />
                <div>
                  <dt className="text-[14px] font-semibold text-slate-900">
                    Accès membre déjà disponible
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-[14px] font-semibold">
                    <Link
                      to="/register"
                      className="text-agro-700 underline decoration-[#15803D]/40 underline-offset-4 hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
                    >
                      Créer un compte
                    </Link>
                    <Link
                      to="/login"
                      className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-[#0B4D22] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
                    >
                      Se connecter
                    </Link>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Colonne droite : formulaire de contact validé côté client */}
          <div className="lg:col-span-7">
            <div className="rounded-[24px] border border-[#C6D8C7] bg-[#FBF9F2] p-6 shadow-[0_14px_34px_-20px_rgba(7,59,26,0.25)] sm:p-8 lg:p-9">
              <h3 className="text-[20px] font-bold tracking-tight text-[#0B4D22]">
                Préparer un message
              </h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-slate-600">
                Décrivez votre demande ci-dessous. L&apos;envoi direct vers la
                messagerie serveur sera activé dans un prochain lot.
              </p>

              {preparedMessage ? (
                <div
                  role="status"
                  className="mt-6 rounded-2xl border border-[#86EFAC] bg-white p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15.5px] font-semibold text-[#0B4D22]">
                        Message prêt à être transmis
                      </p>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-slate-600">
                        L&apos;envoi automatique par serveur n&apos;est pas encore
                        raccordé. Copiez votre message ci-dessous pour le
                        partager avec l&apos;équipe projet.
                      </p>
                    </div>
                  </div>

                  <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-[#E2EAE4] bg-[#F6F8F7] p-4 font-sans text-[13.5px] leading-relaxed text-slate-800">
                    {preparedMessage}
                  </pre>

                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#15803D] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#166534] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Message copié</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" aria-hidden="true" />
                          <span>Copier le message</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setPreparedMessage(null);
                        setCopied(false);
                      }}
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#C9D8CD] bg-white px-5 text-[14px] font-semibold text-[#0B4D22] transition-colors hover:bg-[#F0FDF4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
                    >
                      Modifier
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="ml-auto cursor-pointer text-[13.5px] font-semibold text-slate-600 underline decoration-slate-300 underline-offset-4 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] rounded-sm"
                    >
                      Nouveau message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="mt-6 space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-nom"
                        className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
                      >
                        Nom complet
                      </label>
                      <input
                        id="contact-nom"
                        name="nom"
                        type="text"
                        autoComplete="name"
                        maxLength={120}
                        value={values.nom}
                        onChange={(event) =>
                          handleChange('nom', event.target.value)
                        }
                        onBlur={() => handleBlur('nom')}
                        placeholder="Ex. : Mamadou Diallo"
                        aria-invalid={Boolean(errors.nom)}
                        aria-describedby={
                          errors.nom ? 'contact-nom-error' : undefined
                        }
                        className={`h-11 w-full rounded-xl border bg-[#FFFDF8] px-3.5 text-[14.5px] text-[#16261B] placeholder:text-[#6B7A6F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E23]/20 ${
                          errors.nom
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-[#0D6E23]'
                        }`}
                      />
                      {errors.nom ? (
                        <p
                          id="contact-nom-error"
                          role="alert"
                          className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                        >
                          <AlertCircle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.nom}</span>
                        </p>
                      ) : null}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-coordonnees"
                        className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
                      >
                        E-mail ou téléphone
                      </label>
                      <input
                        id="contact-coordonnees"
                        name="coordonnees"
                        type="text"
                        autoComplete="email"
                        maxLength={150}
                        value={values.coordonnees}
                        onChange={(event) =>
                          handleChange('coordonnees', event.target.value)
                        }
                        onBlur={() => handleBlur('coordonnees')}
                        placeholder="Ex. : nom@domaine.com ou +224 ..."
                        aria-invalid={Boolean(errors.coordonnees)}
                        aria-describedby={
                          errors.coordonnees
                            ? 'contact-coordonnees-error'
                            : undefined
                        }
                        className={`h-11 w-full rounded-xl border bg-[#FFFDF8] px-3.5 text-[14.5px] text-[#16261B] placeholder:text-[#6B7A6F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E23]/20 ${
                          errors.coordonnees
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-[#0D6E23]'
                        }`}
                      />
                      {errors.coordonnees ? (
                        <p
                          id="contact-coordonnees-error"
                          role="alert"
                          className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                        >
                          <AlertCircle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.coordonnees}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-objet"
                      className="mb-1.5 block text-[13.5px] font-semibold text-slate-800"
                    >
                      Objet de votre demande
                    </label>
                    <select
                      id="contact-objet"
                      name="objet"
                      value={values.objet}
                      onChange={(event) =>
                        handleChange('objet', event.target.value)
                      }
                      className="h-11 w-full rounded-xl border border-[#C6D8C7] bg-[#FFFDF8] px-3.5 text-[14.5px] text-[#16261B] transition-colors hover:border-[#8DB190] focus:border-[#0D6E23] focus:outline-none focus:ring-2 focus:ring-[#0D6E23]/20"
                    >
                      {SUBJECT_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="text-[13.5px] font-semibold text-slate-800"
                      >
                        Message
                      </label>
                      <span className="text-[12px] tabular-nums text-slate-500">
                        {values.message.length} / {MAX_MESSAGE_LENGTH}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      maxLength={MAX_MESSAGE_LENGTH}
                      value={values.message}
                      onChange={(event) =>
                        handleChange('message', event.target.value)
                      }
                      onBlur={() => handleBlur('message')}
                      placeholder="Expliquez brièvement votre besoin, votre région ou votre proposition..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      className={`w-full resize-y rounded-xl border bg-[#FFFDF8] px-3.5 py-3 text-[14.5px] leading-relaxed text-[#16261B] placeholder:text-[#6B7A6F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E23]/20 ${
                        errors.message
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-[#0D6E23]'
                      }`}
                    />
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.message}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className="text-[12.5px] text-slate-500">
                      Aucune donnée n&apos;est transmise sans votre action.
                    </p>
                    <button
                      type="submit"
                      className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0D6E23] px-6 text-[15px] font-semibold text-[#FBF9F2] transition-all duration-150 hover:bg-[#0B4D22] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F2] whitespace-nowrap"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Préparer le message</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
