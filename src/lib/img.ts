import type { ImageMetadata } from 'astro';
import map from '../data/imgmap.json';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/*.{jpg,jpeg,png,svg}', { eager: true });

/** Image par nom de fichier (ex. "bg-intro.jpg"). */
export function img(name: string): ImageMetadata {
  const f = files[`/src/assets/img/${name}`];
  if (!f) throw new Error(`Image introuvable : ${name}`);
  return f.default;
}

/** Image à partir d'une ancienne URL WordPress (/wp-content/uploads/...). */
export function wpImg(url: string): ImageMetadata {
  const name = (map as Record<string, string>)[url];
  if (!name) throw new Error(`URL WordPress sans image associée : ${url}`);
  return img(name);
}
