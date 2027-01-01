import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  Mail,
  MapPin,
  MessageSquare,
  MessageSquareText,
  Phone,
  Send,
  Tag,
  User,
} from 'lucide-react';
import fieldReferenceBg from '@/assets/images/field-reference-bg.jpg';
import { FieldLabel } from '@/components/forms/FieldLabel.jsx';

const MAX_MESSAGE_LENGTH = 1000;
const SUPPORT_EMAIL = 'support@agro.gn';
const SUPPORT_PHONE_DISPLAY = '+224 620 00 00 00';
const SUPPORT_PHONE_HREF = 'tel:+224620000000';

const CONTACT_ITEMS = [
  {
    id: 'email',
    label: 'E-mail de support',
    value: SUPPORT_EMAIL,
    href: `mailto:${SUPPORT_EMAIL}`,
    hint: 'Réponse sous 24 à 48 h ouvrées',
    icon: Mail,
  },
  {
    id: 'phone',
    label: 'Téléphone',
    value: SUPPORT_PHONE_DISPLAY,
    href: SUPPORT_PHONE_HREF,
    hint: 'Du lundi au vendredi, 8 h – 18 h',
    icon: Phone,
  },
  {
    id: 'location',
    label: 'Localisation',
    value: 'Mamou, Guinée',
    href: null,
    hint: 'Moyenne-Guinée',
    icon: MapPin,
  },
];

function validateContactForm(values) {
  const errors = {};
  const nom = values.nom.trim();
  const email = values.email.trim();
  const sujet = values.sujet.trim();
  const message = values.message.trim();

  if (nom.length < 2) {
    errors.nom = 'Indiquez votre nom complet (au moins 2 caractères).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    errors.email = 'Renseignez votre adresse e-mail.';
  } else if (!emailPattern.test(email)) {
    errors.email = 'Saisissez une adresse e-mail valide.';
  }

  if (sujet.length < 3) {
    errors.sujet = 'Indiquez le sujet de votre message (au moins 3 caractères).';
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
    email: '',
    sujet: '',
    message: '',
  });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [preparedMessage, setPreparedMessage] = useState(null);
  const [copied, setCopied] = useState(false);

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
    const allTouched = { nom: true, email: true, sujet: true, message: true };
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
        `Sujet : ${values.sujet.trim()}`,
        `De : ${values.nom.trim()} <${values.email.trim()}>`,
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
    setValues({ nom: '', email: '', sujet: '', message: '' });
    setTouched({});
    setErrors({});
    setPreparedMessage(null);
    setCopied(false);
  }

  const inputBaseClass =
    'h-12 w-full rounded-xl border bg-[#FFFDF8] px-4 text-[14.5px] text-[#16261B] placeholder:text-[#6B7A6F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#138A4B]/20';

  return (
    <section
      id={id}
      aria-labelledby="contact-title"
      className="relative overflow-hidden bg-agro-sage py-20 lg:py-24"
    >
      {/* Arrière-plan naturel lumineux de champs verdoyants avec voile lisible */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src={fieldReferenceBg}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-center opacity-68"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(235,244,233,0.92) 0%, rgba(234,244,232,0.82) 40%, rgba(228,239,229,0.40) 76%, rgba(228,239,229,0.22) 100%)',
          }}
        />
        {/* Transition douce vers le haut du pied de page (#E4EFE5) */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[#E4EFE5] to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-330 px-5 sm:px-8 lg:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Colonne gauche : coordonnées essentielles de la plateforme */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-[#064B2E] to-[#138A4B] px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(6,75,46,0.5)]">
              <Send className="h-3.5 w-3.5 text-[#8CE63C]" aria-hidden="true" />
              <span>Contact</span>
            </span>

            <h2
              id="contact-title"
              className="mt-4 text-[clamp(1.9rem,3.3vw,2.65rem)] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#064B2E]"
            >
              Échanger avec AGRO
            </h2>

            <span
              aria-hidden="true"
              className="mt-3 block h-[3.5px] w-14 rounded-full bg-[#75C943]"
            />

            <p className="mt-4 max-w-[44ch] text-[15.5px] leading-[1.68] text-[#35463A]">
              Une question sur nos services, une demande de partenariat ou un
              besoin d&apos;assistance ? Contactez-nous directement via le
              formulaire ou nos coordonnées ci-dessous.
            </p>

            <ul className="mt-8 space-y-4">
              {CONTACT_ITEMS.map((item) => {
                const Icon = item.icon;
                const inner = (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-3 left-2 w-1 rounded-full bg-linear-to-b from-[#064B2E] via-[#138A4B] to-[#65C43A]"
                    />
                    <span className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_10px_22px_-8px_rgba(6,75,46,0.6)] ring-2 ring-[#E6C84A]/65">
                      <Icon className="h-5.5 w-5.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-semibold text-[#45534B]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 wrap-break-word text-[15.5px] font-extrabold text-[#064B2E]">
                        {item.value}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-[#4B5F51]">
                        {item.hint}
                      </p>
                    </div>
                    {item.href ? (
                      <span
                        aria-hidden="true"
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#D7F0CE] text-[#064B2E] transition-colors group-hover:bg-[#138A4B] group-hover:text-white"
                      >
                        <ChevronRight className="h-4 w-4" strokeWidth={2.5} />
                      </span>
                    ) : null}
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-[#D4E4D1] bg-[#FCFCF7]/96 py-4 pl-6 pr-4 shadow-[0_14px_30px_-18px_rgba(2,61,37,0.3)] backdrop-blur-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-[#75C943] hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B]"
                      >
                        {inner}
                      </a>
                    ) : (
                      <div className="group relative flex items-center gap-4 overflow-hidden rounded-[22px] border border-[#D4E4D1] bg-[#FCFCF7]/96 py-4 pl-6 pr-4 shadow-[0_14px_30px_-18px_rgba(2,61,37,0.3)] backdrop-blur-xs">
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Colonne droite : formulaire de contact moderne */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-[#FCFCF7]/97 p-6 shadow-[0_24px_56px_-22px_rgba(2,61,37,0.3)] backdrop-blur-xs sm:p-8 lg:p-10">
              {/* Vague décorative subtile en bas à gauche de la carte */}
              <svg
                viewBox="0 0 260 56"
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 h-11 w-48 sm:h-12 sm:w-56"
                preserveAspectRatio="none"
              >
                <path d="M0 14 C75 28 150 48 260 56 L0 56 Z" fill="#E6C84A" />
                <path d="M0 28 C68 38 135 50 225 56 L0 56 Z" fill="#064B2E" />
              </svg>

              <div className="relative z-10 flex items-center gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#064B2E] to-[#138A4B] text-white shadow-[0_8px_18px_-8px_rgba(6,75,46,0.55)] ring-2 ring-[#E6C84A]/55">
                  <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[21px] font-extrabold tracking-tight text-[#064B2E]">
                    Envoyer un message
                  </h3>
                  <p className="mt-0.5 text-[14px] leading-relaxed text-[#45534B]">
                    Remplissez les champs ci-dessous et notre équipe reviendra
                    vers vous.
                  </p>
                </div>
              </div>

              {preparedMessage ? (
                <div
                  role="status"
                  className="relative z-10 mt-6 rounded-2xl border border-[#86EFAC] bg-white p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15.5px] font-semibold text-agro-900">
                        Message prêt à être envoyé
                      </p>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-[#435648]">
                        L&apos;envoi direct depuis le site n&apos;est pas encore
                        activé. Vous pouvez copier votre message ci-dessous pour
                        nous l&apos;adresser par e-mail à{' '}
                        <a
                          href={`mailto:${SUPPORT_EMAIL}`}
                          className="font-semibold text-agro-700 underline underline-offset-2"
                        >
                          {SUPPORT_EMAIL}
                        </a>
                        .
                      </p>
                    </div>
                  </div>

                  <pre className="mt-4 max-h-56 overflow-auto whitespace-pre-wrap wrap-break-word rounded-xl border border-[#E2EAE4] bg-[#F6F8F7] p-4 font-sans text-[13.5px] leading-relaxed text-slate-800">
                    {preparedMessage}
                  </pre>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-agro-700 px-5 text-[14px] font-semibold text-white transition-colors hover:bg-agro-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2"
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
                      className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full border border-[#C6D8C7] bg-white px-5 text-[14px] font-semibold text-agro-900 transition-colors hover:bg-[#EAF4EB] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23] focus-visible:ring-offset-2"
                    >
                      Modifier
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      className="ml-auto cursor-pointer rounded-sm text-[13.5px] font-semibold text-[#435648] underline decoration-[#C6D8C7] underline-offset-4 hover:text-agro-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D6E23]"
                    >
                      Nouveau message
                    </button>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  noValidate
                  className="relative z-10 mt-7 space-y-5"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <FieldLabel
                        htmlFor="contact-nom"
                        required
                        icon={User}
                        className="mb-1.5"
                        labelClassName="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#064B2E]"
                      >
                        Nom
                      </FieldLabel>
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
                        placeholder="Votre nom complet"
                        aria-invalid={Boolean(errors.nom)}
                        aria-describedby={
                          errors.nom ? 'contact-nom-error' : undefined
                        }
                        className={`${inputBaseClass} ${
                          errors.nom
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-agro-700'
                        }`}
                      />
                      {errors.nom ? (
                        <p
                          id="contact-nom-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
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
                      <FieldLabel
                        htmlFor="contact-email"
                        required
                        icon={Mail}
                        className="mb-1.5"
                        labelClassName="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#064B2E]"
                      >
                        Email
                      </FieldLabel>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={150}
                        value={values.email}
                        onChange={(event) =>
                          handleChange('email', event.target.value)
                        }
                        onBlur={() => handleBlur('email')}
                        placeholder="votre.email@domaine.com"
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={
                          errors.email ? 'contact-email-error' : undefined
                        }
                        className={`${inputBaseClass} ${
                          errors.email
                            ? 'border-red-500 focus:border-red-600'
                            : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-agro-700'
                        }`}
                      />
                      {errors.email ? (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                        >
                          <AlertCircle
                            className="h-3.5 w-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{errors.email}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <FieldLabel
                      htmlFor="contact-sujet"
                      required
                      icon={Tag}
                      className="mb-1.5"
                      labelClassName="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#064B2E]"
                    >
                      Sujet
                    </FieldLabel>
                    <input
                      id="contact-sujet"
                      name="sujet"
                      type="text"
                      maxLength={160}
                      value={values.sujet}
                      onChange={(event) =>
                        handleChange('sujet', event.target.value)
                      }
                      onBlur={() => handleBlur('sujet')}
                      placeholder="Ex. : Demande de renseignements, partenariat..."
                      aria-invalid={Boolean(errors.sujet)}
                      aria-describedby={
                        errors.sujet ? 'contact-sujet-error' : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.sujet
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-agro-700'
                      }`}
                    />
                    {errors.sujet ? (
                      <p
                        id="contact-sujet-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.sujet}</span>
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <FieldLabel
                      htmlFor="contact-message"
                      required
                      icon={MessageSquare}
                      className="mb-1.5"
                      labelClassName="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-[#064B2E]"
                      rightSlot={
                        <span className="text-[12px] tabular-nums text-[#536659]">
                          {values.message.length} / {MAX_MESSAGE_LENGTH}
                        </span>
                      }
                    >
                      Message
                    </FieldLabel>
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
                      placeholder="Écrivez votre message ici..."
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? 'contact-message-error' : undefined
                      }
                      className={`w-full resize-y rounded-xl border bg-[#FFFDF8] px-4 py-3 text-[14.5px] leading-relaxed text-[#16261B] placeholder:text-[#6B7A6F] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0D6E23]/20 ${
                        errors.message
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-[#C6D8C7] hover:border-[#8DB190] focus:border-agro-700'
                      }`}
                    />
                    {errors.message ? (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-red-600"
                      >
                        <AlertCircle
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errors.message}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-4 pb-2 pt-1">
                    <button
                      type="submit"
                      className="inline-flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-linear-to-r from-[#064B2E] to-[#138A4B] px-7 text-[15px] font-bold text-[#F7F8F1] shadow-[0_12px_24px_-10px_rgba(6,75,46,0.6)] transition-all duration-150 hover:-translate-y-0.5 hover:from-[#023D25] hover:to-[#0F7640] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#138A4B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCFCF7] whitespace-nowrap"
                    >
                      <Send className="h-4 w-4 text-[#8CE63C]" aria-hidden="true" />
                      <span>Envoyer le message</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
