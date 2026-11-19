// URL de chaque page dans chaque langue (identiques au site WordPress actuel).
export type Lang = 'nl' | 'fr' | 'en';
export const LANGS: Lang[] = ['nl', 'fr', 'en'];
export type PageKey = 'home' | 'about' | 'atoz' | 'products' | 'contact' | 'privacy' | 'cookie';

export const ROUTES: Record<PageKey, Record<Lang, string>> = {
  home: { nl: '/', fr: '/fr/', en: '/en/' },
  about: { nl: '/over-ons/', fr: '/fr/a-propos/', en: '/en/about-us/' },
  atoz: { nl: '/van-a-tot-z/', fr: '/fr/de-a-a-z/', en: '/en/from-a-to-z/' },
  products: { nl: '/producten/', fr: '/fr/produits/', en: '/en/products/' },
  contact: { nl: '/contact/', fr: '/fr/contact/', en: '/en/contact/' },
  privacy: { nl: '/privacybeleid/', fr: '/fr/politique-de-confidentialite/', en: '/en/privacy-policy/' },
  cookie: { nl: '/cookiebeleid/', fr: '/fr/cookie-policy/', en: '/en/cookie-policy/' },
};

export const HREFLANG: Record<Lang, string> = { nl: 'nl', fr: 'fr', en: 'en' };
