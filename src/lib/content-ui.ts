import type { Lang } from './routes';

// Libellés d'interface des pages de contenu (modèles pilier et produit).
export const CONTENT_UI: Record<Lang, Record<string, string>> = {
  nl: {
    breadcrumb: 'Kruimelpad',
    toc: 'Inhoud',
    faq: 'Veelgestelde vragen',
    updated: 'Bijgewerkt op',
    draftLabel: 'Voorbeeldversie.',
    draftText: 'Deze pagina is in nalezing bij Aerocom en nog niet gepubliceerd.',
    home: 'Home',
    products: 'Producten',
  },
  fr: {
    breadcrumb: "Fil d'Ariane",
    toc: 'Sommaire',
    faq: 'Questions fréquentes',
    updated: 'Mis à jour le',
    draftLabel: 'Version de relecture.',
    draftText: "Cette page est en relecture chez Aerocom et n'est pas encore publiée.",
    home: 'Accueil',
    products: 'Produits',
  },
  en: {
    breadcrumb: 'Breadcrumb',
    toc: 'Contents',
    faq: 'Frequently asked questions',
    updated: 'Updated on',
    draftLabel: 'Preview version.',
    draftText: 'This page is being reviewed by Aerocom and is not published yet.',
    home: 'Home',
    products: 'Products',
  },
};
