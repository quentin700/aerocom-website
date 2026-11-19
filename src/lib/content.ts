import data from '../data/content.json';
import type { Lang } from './routes';

type Block = { type: string; html?: string; text?: string; href?: string; title?: string; src?: string; imgs?: [string, string][]; tag?: string; bg?: string[] };

/** Contenu d'une page dans une langue (repris tel quel du site WordPress). */
export function pageContent(page: string, lang: Lang): Record<string, any> {
  return (data as any)[page][lang];
}
export function layoutContent(lang: Lang): Record<string, any> {
  return (data as any).layout[lang];
}
export type { Block };
