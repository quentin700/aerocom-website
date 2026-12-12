// Pages de contenu (plan de contenu SEO) : un fichier Markdown par page et par langue
// dans src/content/pages/<lang>/<slug>.md. Le frontmatter décrit la page, le corps
// Markdown est le contenu éditorial. Voir README « Pages de contenu ».
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const cta = z.object({
  text: z.string(),
  href: z.string(),
  style: z.enum(['white', 'red']).default('white'),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      lang: z.enum(['nl', 'fr', 'en']),
      // Modèle de page : pilier (guide de fond) ou produit (famille de composants).
      template: z.enum(['pillar', 'product']),
      // Clé commune aux traductions d'une même page (sert aux liens hreflang et au sélecteur de langue).
      key: z.string(),
      // URL publique, avec barre oblique finale (ex. /fr/teletube/).
      path: z.string().regex(/^\/.*\/$/),
      // true : page en relecture, non indexée, hors sitemap, visible uniquement avec le lien de preview.
      draft: z.boolean().default(false),
      // Mot-clé parent du plan de contenu (information interne).
      keyword: z.string().optional(),
      title: z.string(), // H1
      metaTitle: z.string(),
      metaDescription: z.string(),
      lead: z.string(), // chapeau sous le H1
      hero: z
        .object({
          image: z.string().default('bg-producten.jpg'), // fichier dans src/assets/img
          ctas: z.array(cta).default([]),
        })
        .default({}),
      // Image produit (modèle produit) : fichier dans src/assets/img.
      productImage: z.string().optional(),
      faq: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
      cta: z
        .object({
          title: z.string(),
          text: z.string().optional(),
          button: z.string(),
          href: z.string(),
        })
        .optional(),
      updated: z.coerce.date(),
    }),
});

export const collections = { pages };
