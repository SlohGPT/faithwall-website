/**
 * English text of the Bible verse wallpaper maker (src/data/i18n/en/wallpaper-maker.json) for
 * src/pages/WallpaperMaker.tsx and src/components/WallpaperGallery.tsx.
 *
 * Every text of the maker comes from this file through useCopy(NS, en): on the English page that is this object,
 * on a translated page the same shape from src/data/i18n/<lang>/wallpaper-maker.json (loaded by Localized.tsx).
 */
// Named imports: the bundler then leaves the file's `$note` (notes for translators) out of the bundle.
import {
  meta,
  schema,
  breadcrumbs,
  hero,
  preview,
  verse,
  quickVerses,
  background,
  photo,
  size,
  download,
  next,
  quickAnswer,
  guide,
  cta,
  faq,
  gallery,
} from '../../data/i18n/en/wallpaper-maker.json';

/** A Bible verse of the text file: `$v` = book:chapter:verse, `ref` and `text` filled from the language's Bible. */
export type CopyVerse = (typeof quickVerses)[number];

/** Namespace of the maker's text file. */
export const NS = 'wallpaper-maker';

export const en = {
  meta,
  schema,
  breadcrumbs,
  hero,
  preview,
  verse,
  quickVerses,
  // Extra verses for the Random verse button of translated pages. The English page draws from its own 100 KJV
  // verses (src/data/randomVerses.json) and never reads this list, so the English bundle carries it empty.
  moreVerses: [] as CopyVerse[],
  background,
  photo,
  size,
  download,
  next,
  quickAnswer,
  guide,
  cta,
  faq,
  gallery,
};

export type MakerCopy = typeof en;

/** Puts values into the {placeholders} of a text from the language file. Unknown placeholders stay as written. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));
}
