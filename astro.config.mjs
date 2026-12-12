// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

// Pages de contenu en relecture (générées par scripts/drafts.mjs) : hors sitemap.
const drafts = JSON.parse(readFileSync(new URL('./worker/drafts.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: 'https://www.aerocom.be',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: 'nl',
    locales: ['nl', 'fr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'nl', locales: { nl: 'nl', fr: 'fr', en: 'en' } },
      filter: (page) => !drafts.includes(new URL(page).pathname),
    }),
  ],
});
