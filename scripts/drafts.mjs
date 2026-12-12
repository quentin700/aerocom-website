// Liste les pages de contenu en relecture (frontmatter `draft: true`) et écrit leurs URLs
// dans worker/drafts.json. Le Worker Cloudflare ne sert ces pages qu'avec le lien de preview
// (voir worker/index.js) et le sitemap les ignore (astro.config.mjs).
// Lancé automatiquement avant `astro build` (voir package.json).
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../src/content/pages', import.meta.url).pathname;
const out = new URL('../worker/drafts.json', import.meta.url).pathname;

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith('.md') ? [p] : [];
  });
}

const drafts = [];
for (const file of walk(root)) {
  const src = readFileSync(file, 'utf8');
  const fm = src.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '';
  const path = fm.match(/^path:\s*["']?([^"'\n]+)["']?\s*$/m)?.[1];
  const draft = /^draft:\s*true\s*$/m.test(fm);
  if (path && draft) drafts.push(path.trim());
}
drafts.sort();
writeFileSync(out, JSON.stringify(drafts, null, 2) + '\n');
console.log(`drafts.json : ${drafts.length} page(s) en relecture${drafts.length ? ' → ' + drafts.join(', ') : ''}`);
