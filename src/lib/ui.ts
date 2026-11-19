import type { Lang } from './routes';

// Petits textes techniques ajoutés par le nouveau site (pas présents tels quels sur WordPress).
export const UI: Record<Lang, Record<string, string>> = {
  nl: {
    skip: 'Naar de inhoud',
    formPending: 'Het formulier is tijdelijk niet beschikbaar. Mail ons op info@aerocom.be.',
    mapLoad: 'Kaart laden (Google Maps)',
    prev: 'Vorige',
    next: 'Volgende',
    manageConsent: 'Beheer toestemming',
  },
  fr: {
    skip: 'Aller au contenu',
    formPending: 'Le formulaire est temporairement indisponible. Écrivez-nous à info@aerocom.be.',
    mapLoad: 'Charger la carte (Google Maps)',
    prev: 'Précédent',
    next: 'Suivant',
    manageConsent: 'Gérer le consentement',
  },
  en: {
    skip: 'Skip to content',
    formPending: 'The form is temporarily unavailable. Email us at info@aerocom.be.',
    mapLoad: 'Load map (Google Maps)',
    prev: 'Previous',
    next: 'Next',
    manageConsent: 'Manage consent',
  },
};
