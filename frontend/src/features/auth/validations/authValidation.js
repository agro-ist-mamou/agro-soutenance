const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_PATTERN = /^\d{6}$/;

export function stripOuterSpaces(value) {
  return value.trim();
}

export function normalizeRecoveryIdentifier(rawValue) {
  const trimmed = stripOuterSpaces(rawValue ?? '');
  if (!trimmed) {
    return '';
  }
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  return trimmed.replace(/\s+/g, '');
}

export function isValidRecoveryIdentifier(value) {
  if (!value || value.length > 150) {
    return false;
  }
  if (value.includes('@')) {
    return EMAIL_PATTERN.test(value);
  }
  // Validation locale basique d'un numéro de téléphone (chiffres, + ou 00 en tête, 8 à 15 chiffres)
  if (!/^(?:\+|00)?\d+$/.test(value)) {
    return false;
  }
  const digitsCount = value.replace(/\D/g, '').length;
  return digitsCount >= 8 && digitsCount <= 15;
}

export function buildPhoneWithDialCode(dialCode, rawPhone) {
  const cleaned = stripOuterSpaces(rawPhone ?? '');
  if (!cleaned) {
    return undefined;
  }
  const compact = cleaned.replace(/\s+/g, '');
  if (compact.startsWith('+') || compact.startsWith('00')) {
    return compact;
  }
  return `${dialCode}${compact}`;
}

export function validateRegisterForm(input) {
  const fieldErrors = {};

  const nom = stripOuterSpaces(input.nom);
  const prenom = stripOuterSpaces(input.prenom);
  const emailRaw = stripOuterSpaces(input.email).toLowerCase();
  const phoneRaw = stripOuterSpaces(input.telephone);
  const localisation = stripOuterSpaces(input.localisation);
  // Règle impérative du contrat : ne jamais appliquer trim() au mot de passe
  const motDePasse = input.motDePasse;

  if (nom.length < 1 || nom.length > 100) {
    fieldErrors.nom =
      nom.length === 0
        ? 'Le nom est obligatoire.'
        : 'Le nom ne doit pas dépasser 100 caractères.';
  }

  if (prenom.length < 1 || prenom.length > 100) {
    fieldErrors.prenom =
      prenom.length === 0
        ? 'Le prénom est obligatoire.'
        : 'Le prénom ne doit pas dépasser 100 caractères.';
  }

  if (emailRaw.length > 0) {
    if (emailRaw.length > 150 || !EMAIL_PATTERN.test(emailRaw)) {
      fieldErrors.email =
        'Veuillez saisir une adresse e-mail valide (150 caractères maximum).';
    }
  }

  const telephone = buildPhoneWithDialCode(input.dialCode, phoneRaw);
  if (telephone !== undefined) {
    const digitsCount = telephone.replace(/\D/g, '').length;
    if (digitsCount < 8 || digitsCount > 15) {
      fieldErrors.telephone =
        'Veuillez saisir un numéro de téléphone valide.';
    }
  }

  if (emailRaw.length === 0 && telephone === undefined) {
    fieldErrors.identifiant =
      'Renseignez au moins une adresse e-mail ou un numéro de téléphone.';
  }

  if (motDePasse.length < 8 || motDePasse.length > 128) {
    fieldErrors.motDePasse =
      'Le mot de passe doit contenir entre 8 et 128 caractères.';
  }

  if (localisation.length < 1 || localisation.length > 200) {
    fieldErrors.localisation =
      localisation.length === 0
        ? 'La localisation est obligatoire.'
        : 'La localisation ne doit pas dépasser 200 caractères.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const payload = {
    nom,
    prenom,
    motDePasse,
    localisation,
    codeLangue: resolveSupportedLanguage(input.codeLangue),
  };

  if (emailRaw.length > 0) {
    payload.email = emailRaw;
  }
  if (telephone !== undefined) {
    payload.telephone = telephone;
  }

  return { payload, fieldErrors };
}

export function validateLoginForm(input) {
  const fieldErrors = {};

  const identifiant = stripOuterSpaces(input.identifiant);
  // Règle impérative du contrat : ne jamais appliquer trim() au mot de passe
  const motDePasse = input.motDePasse;

  if (identifiant.length < 1 || identifiant.length > 150) {
    fieldErrors.identifiant =
      identifiant.length === 0
        ? "L'adresse e-mail ou le numéro de téléphone est obligatoire."
        : "L'identifiant ne doit pas dépasser 150 caractères.";
  }

  if (motDePasse.length < 1 || motDePasse.length > 128) {
    fieldErrors.motDePasse =
      motDePasse.length === 0
        ? 'Le mot de passe est obligatoire.'
        : 'Le mot de passe ne doit pas dépasser 128 caractères.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    payload: { identifiant, motDePasse },
    fieldErrors,
  };
}

export function mapServerFieldErrors(errors) {
  const mapped = {};
  for (const error of errors) {
    if (!mapped[error.champ]) {
      mapped[error.champ] = error.message;
    }
  }
  return mapped;
}

export function resolveSupportedLanguage(codeLangue) {
  // Le français est l'unique langue active ; toute autre valeur bascule sur 'fr'
  if (codeLangue === 'fr') {
    return 'fr';
  }
  return 'fr';
}

export function validateForgotPasswordForm(input) {
  const fieldErrors = {};
  const identifiant = normalizeRecoveryIdentifier(input?.identifiant);

  if (identifiant.length === 0) {
    fieldErrors.identifiant =
      "L'adresse e-mail ou le numéro de téléphone est obligatoire.";
  } else if (!isValidRecoveryIdentifier(identifiant)) {
    fieldErrors.identifiant =
      'Veuillez saisir une adresse e-mail ou un numéro de téléphone valide.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    payload: { identifiant },
    fieldErrors,
  };
}

export function validateVerifyOtpForm(input) {
  const fieldErrors = {};
  const identifiant = normalizeRecoveryIdentifier(input?.identifiant);
  const code = stripOuterSpaces(input?.code ?? '');

  if (identifiant.length === 0) {
    fieldErrors.identifiant =
      "L'adresse e-mail ou le numéro de téléphone est obligatoire.";
  } else if (!isValidRecoveryIdentifier(identifiant)) {
    fieldErrors.identifiant =
      'Veuillez saisir une adresse e-mail ou un numéro de téléphone valide.';
  }

  if (code.length === 0) {
    fieldErrors.code = 'Le code de vérification est obligatoire.';
  } else if (!OTP_PATTERN.test(code)) {
    fieldErrors.code =
      'Le code de vérification doit contenir exactement 6 chiffres.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    payload: { identifiant, code },
    fieldErrors,
  };
}

export function validateResetPasswordForm(input) {
  const fieldErrors = {};
  const identifiant = normalizeRecoveryIdentifier(input?.identifiant);
  const code = stripOuterSpaces(input?.code ?? '');
  // Règle impérative du contrat : ne jamais appliquer trim() au mot de passe
  const nouveauMotDePasse = input?.nouveauMotDePasse ?? '';
  const confirmationMotDePasse = input?.confirmationMotDePasse ?? '';

  if (identifiant.length === 0) {
    fieldErrors.identifiant =
      "L'adresse e-mail ou le numéro de téléphone est obligatoire.";
  } else if (!isValidRecoveryIdentifier(identifiant)) {
    fieldErrors.identifiant =
      'Veuillez saisir une adresse e-mail ou un numéro de téléphone valide.';
  }

  if (code.length === 0) {
    fieldErrors.code = 'Le code de vérification est obligatoire.';
  } else if (!OTP_PATTERN.test(code)) {
    fieldErrors.code =
      'Le code de vérification doit contenir exactement 6 chiffres.';
  }

  if (nouveauMotDePasse.length < 8 || nouveauMotDePasse.length > 128) {
    fieldErrors.nouveauMotDePasse =
      'Le nouveau mot de passe doit contenir entre 8 et 128 caractères.';
  }

  if (confirmationMotDePasse.length === 0) {
    fieldErrors.confirmationMotDePasse =
      'Veuillez confirmer le nouveau mot de passe.';
  } else if (confirmationMotDePasse !== nouveauMotDePasse) {
    fieldErrors.confirmationMotDePasse =
      'Les deux mots de passe ne correspondent pas.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    payload: { identifiant, code, nouveauMotDePasse },
    fieldErrors,
  };
}

function parseOptionalCoordinate(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : Number.NaN;
  }
  const normalized = String(value ?? '').trim().replace(',', '.');
  if (!normalized) {
    return Number.NaN;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function validateGoogleCompleteForm(input) {
  const fieldErrors = {};

  const prenom = stripOuterSpaces(input?.prenom ?? '');
  const nom = stripOuterSpaces(input?.nom ?? '');
  const localisation = stripOuterSpaces(input?.localisation ?? '');
  const phoneRaw = stripOuterSpaces(input?.telephone ?? '');
  const latRaw = stripOuterSpaces(String(input?.latitude ?? ''));
  const lngRaw = stripOuterSpaces(String(input?.longitude ?? ''));

  if (prenom.length < 1 || prenom.length > 100) {
    fieldErrors.prenom =
      prenom.length === 0
        ? 'Le prénom est obligatoire.'
        : 'Le prénom ne doit pas dépasser 100 caractères.';
  }

  if (nom.length < 1 || nom.length > 100) {
    fieldErrors.nom =
      nom.length === 0
        ? 'Le nom est obligatoire.'
        : 'Le nom ne doit pas dépasser 100 caractères.';
  }

  if (localisation.length < 1 || localisation.length > 200) {
    fieldErrors.localisation =
      localisation.length === 0
        ? 'La localisation est obligatoire.'
        : 'La localisation ne doit pas dépasser 200 caractères.';
  }

  const telephone = buildPhoneWithDialCode(input?.dialCode ?? '+224', phoneRaw);
  if (telephone !== undefined) {
    const digitsCount = telephone.replace(/\D/g, '').length;
    if (digitsCount < 8 || digitsCount > 15) {
      fieldErrors.telephone =
        'Veuillez saisir un numéro de téléphone valide.';
    }
  }

  let latitude;
  let longitude;
  const hasLat = latRaw.length > 0;
  const hasLng = lngRaw.length > 0;
  if (hasLat !== hasLng) {
    const msg =
      'La latitude et la longitude doivent être renseignées ensemble.';
    fieldErrors.latitude = msg;
    fieldErrors.longitude = msg;
  } else if (hasLat && hasLng) {
    const parsedLat = parseOptionalCoordinate(latRaw);
    const parsedLng = parseOptionalCoordinate(lngRaw);
    if (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90) {
      fieldErrors.latitude = 'La latitude doit être un nombre entre -90 et 90.';
    } else {
      latitude = parsedLat;
    }
    if (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180) {
      fieldErrors.longitude =
        'La longitude doit être un nombre entre -180 et 180.';
    } else {
      longitude = parsedLng;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  const payload = {
    prenom,
    nom,
    localisation,
    codeLangue: resolveSupportedLanguage(input?.codeLangue),
  };
  if (telephone !== undefined) {
    payload.telephone = telephone;
  }
  if (latitude !== undefined && longitude !== undefined) {
    payload.latitude = latitude;
    payload.longitude = longitude;
  }

  return { payload, fieldErrors };
}
