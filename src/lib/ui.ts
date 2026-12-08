import type { Lang } from './routes';

// Petits textes techniques ajoutés par le nouveau site (pas présents tels quels sur WordPress).
export const UI: Record<Lang, Record<string, string>> = {
  nl: {
    skip: 'Ga naar de inhoud',
    mapLoad: 'Kaart laden (Google Maps)',
    prev: 'Vorige',
    next: 'Volgende',
    manageConsent: 'Beheer toestemming',
    formSuccess: 'Het formulier is succesvol verzonden.',
    formError: 'Er is iets misgegaan. Probeer opnieuw of mail ons op info@aerocom.be.',
    formRequired: 'Vul alle verplichte velden in met een geldig e-mailadres.',
    formSending: 'Bezig met verzenden…',
  },
  fr: {
    skip: 'Aller au contenu',
    mapLoad: 'Charger la carte (Google Maps)',
    prev: 'Précédent',
    next: 'Suivant',
    manageConsent: 'Gérer le consentement',
    formSuccess: 'Le formulaire a été envoyé avec succès.',
    formError: 'Une erreur est survenue. Réessayez ou écrivez-nous à info@aerocom.be.',
    formRequired: 'Veuillez remplir tous les champs obligatoires avec une adresse e-mail valide.',
    formSending: 'Envoi en cours…',
  },
  en: {
    skip: 'Skip to content',
    mapLoad: 'Load map (Google Maps)',
    prev: 'Previous',
    next: 'Next',
    manageConsent: 'Manage consent',
    formSuccess: 'The form was sent successfully.',
    formError: 'Something went wrong. Please try again or email us at info@aerocom.be.',
    formRequired: 'Please fill in all required fields with a valid email address.',
    formSending: 'Sending…',
  },
};
