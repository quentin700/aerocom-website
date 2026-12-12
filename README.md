# aerocom.be — site Astro

Reconstruction du site WordPress d'Aerocom Belgium en site statique [Astro](https://astro.build),
hébergé sur Cloudflare (Workers, fichiers statiques).

Le clone WordPress d'origine est conservé sur la branche `wordpress-clone`.

## Commandes

```bash
npm install        # installer les dépendances
npm run dev        # site local sur http://localhost:4321
npm run build      # générer le site dans dist/
```

Chaque `git push` sur `main` déclenche un déploiement automatique sur Cloudflare
(build : `npm run build`, déploiement : `npx wrangler deploy`).

## Où modifier quoi

| Quoi | Où |
|---|---|
| Textes des pages (NL / FR / EN) | `src/data/content.json` (repris tels quels de WordPress) |
| URLs de chaque page par langue | `src/lib/routes.ts` |
| Mise en page de chaque page | `src/components/pages/*.astro` |
| Menu, pied de page, formulaires | `src/components/` |
| Bandeau cookies + Google Tag Manager | `src/components/CookieBanner.astro`, `src/layouts/Base.astro` |
| Couleurs, typographie, boutons | `src/styles/global.css` |
| Images | `src/assets/img/` (optimisées automatiquement en WebP au build) |

Les URLs sont identiques à celles du site WordPress : aucune redirection nécessaire pour les 21 pages.

## Pages de contenu (plan de contenu SEO)

Les pages du plan de contenu (guides, pages produit…) sont des fichiers Markdown dans
`src/content/pages/<langue>/<slug>.md` : le frontmatter décrit la page (URL, titre, métadonnées,
FAQ, appel à l'action), le corps est le contenu. Une page par langue ; les traductions d'une même
page partagent la même `key` (liens hreflang et sélecteur de langue automatiques).

| Quoi | Où |
|---|---|
| Schéma du frontmatter | `src/content.config.ts` |
| Modèle « Page pilier / guide » | `src/components/templates/Pillar.astro` |
| Modèle « Page produit » | `src/components/templates/Product.astro` |
| Mise en page et styles communs (hero, sommaire, article, FAQ, CTA) | `src/components/templates/ContentShell.astro` |
| Route (une URL par fichier Markdown) | `src/pages/[...path].astro` |
| Photos utilisées dans le corps des pages | `public/img/content/` |
| Libellés d'interface (Sommaire, FAQ…) | `src/lib/content-ui.ts` |

### Relecture avant publication (preview)

Une page avec `draft: true` dans son frontmatter est construite mais :
- n'est pas dans le sitemap et porte `noindex, nofollow` ;
- n'est servie par le Worker qu'avec le lien de preview `https://www.aerocom.be/<page>/?preview=<PREVIEW_KEY>`
  (la clé est dans `wrangler.jsonc`, variable `PREVIEW_KEY` ; elle dépose un cookie valable 30 jours) ;
- répond 404 à tout autre visiteur.

La liste des pages en relecture est générée au build dans `worker/drafts.json` (`npm run drafts`).
Pour publier une page : passer `draft: false`, commit, push.

## Formulaires

Les deux formulaires envoient vers `/api/contact` (fichier `worker/index.js`), qui vérifie l'anti-spam
puis envoie l'email via Microsoft Graph depuis la boîte partagée `info@aerocom.be` vers `info@aerocom.be`
(application Entra « aerocom.be Website - Forms », droit Mail.Send limité à info@ via RBAC).

Secrets à enregistrer dans Cloudflare (Worker → Settings → Variables and Secrets, type « Secret ») :
- `MS_CLIENT_SECRET` : secret client de l'application Microsoft (expire après 24 mois : penser à le renouveler)
- `TURNSTILE_SECRET` : clé secrète du widget Turnstile

La clé publique Turnstile se met dans `src/lib/config.ts`.

## Reste à faire avant la mise en ligne

- Valider les contenus avec Aerocom (titres, mentions, bandeau cookies).
- Mettre à jour la politique cookies (texte actuel généré par Complianz pour WordPress).
- Pointer `www.aerocom.be` et `aerocom.be` vers ce Worker dans Cloudflare.
