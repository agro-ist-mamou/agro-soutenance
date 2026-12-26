const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function stripOuterSpaces(value) {
  return value.trim();
}

export function buildPhoneWithDialCode(dialCode, rawPhone) {
  const cleaned = stripOuterSpaces(rawPhone);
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
  // Lot 1 : le français est l'unique langue active ; toute autre valeur bascule sur 'fr'
  if (codeLangue === 'fr') {
    return 'fr';
  }
  return 'fr';
}

export function validateForgotPasswordForm(input) {
  const fieldErrors = {};
  const email = stripOuterSpaces(input.email ?? '').toLowerCase();

  if (email.length === 0) {
    fieldErrors.email = "L'adresse e-mail est obligatoire.";
  } else if (email.length > 150 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email =
      'Veuillez saisir une adresse e-mail valide (150 caractères maximum).';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { fieldErrors };
  }

  return {
    payload: { email },
    fieldErrors,
  };
}

export function validateResetPasswordForm(input) {
  const fieldErrors = {};
  const token = stripOuterSpaces(input.token ?? '');
  // Règle impérative : ne jamais appliquer trim() au mot de passe
  const nouveauMotDePasse = input.nouveauMotDePasse ?? '';
  const confirmationMotDePasse = input.confirmationMotDePasse ?? '';

  if (token.length === 0) {
    fieldErrors.token =
      'Le code ou jeton de réinitialisation est obligatoire.';
  } else if (token.length < 16 || token.length > 256) {
    fieldErrors.token =
      'Le format du jeton de réinitialisation semble invalide.';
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
    payload: { token, nouveauMotDePasse },
    fieldErrors,
  };
}
