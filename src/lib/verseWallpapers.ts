import data from '../data/verseWallpapers.json';

export const SITE = 'https://faithwall.app';
export type VerseWallpaper = (typeof data.verses)[number];
export type OwnedVerse = (typeof data.owned)[number];

export const verseWallpapers = data;
export const bySlug = (slug: string | undefined) => data.verses.find((v) => v.slug === slug);

/** The first n words of a verse, without trailing punctuation, plus an ellipsis when cut. */
export function firstWords(text: string, n = 8): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= n) return text.trim();
  return `${words.slice(0, n).join(' ').replace(/[,;:.\-\u2014\s]+$/, '')}\u2026`;
}

/** The maker's prefill link (parsePrefill in src/lib/wallpaper.ts): ?text=&ref=&tr=&style=&size= */
export function makerHref(text: string, ref: string, translation: string, style = 'black') {
  return `/bible-verse-wallpaper-maker?text=${encodeURIComponent(text)}&ref=${encodeURIComponent(ref)}&tr=${encodeURIComponent(translation)}&style=${style}&size=iphone`;
}
