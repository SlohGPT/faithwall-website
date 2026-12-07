import randomVerses from './randomVerses.json';
import en from './i18n/en/home.json';
import { useCopy } from '../i18n/LangContext';

/**
 * Verses shown in the homepage mockups (hero, features, How it works). They live in the language files
 * (src/data/i18n/<lang>/home.json `verses`: `$v` = book:chapter:verse, `ref` and `text` filled from the language's
 * own Bible by a script, never typed by hand). The English ones must be the KJV text of randomVerses.json: a missing
 * reference, another translation or another wording fails the build, so a mockup can never show a verse the site
 * does not carry.
 */
export interface ShowcaseVerse {
  reference: string;
  text: string;
}

interface VerseCopy {
  $v: string;
  ref: string;
  text: string;
}

const toShowcase = (verses: VerseCopy[]): ShowcaseVerse[] => verses.map((v) => ({ reference: v.ref, text: v.text }));

export const SHOWCASE_VERSES: ShowcaseVerse[] = toShowcase(en.verses);

for (const verse of SHOWCASE_VERSES) {
  const row = (randomVerses as { reference: string; text: string; translation: string }[]).find(
    (v) => v.reference === verse.reference,
  );
  if (!row) throw new Error(`showcaseVerses: ${verse.reference} is missing from randomVerses.json`);
  if (row.translation !== 'KJV') {
    throw new Error(`showcaseVerses: ${verse.reference} is ${row.translation} in randomVerses.json, expected KJV`);
  }
  if (row.text !== verse.text) {
    throw new Error(`showcaseVerses: ${verse.reference} in en/home.json is not the text of randomVerses.json`);
  }
}

// One array per language file, so a verse keeps its identity between renders (the mockups crossfade on identity).
const cache = new WeakMap<object, ShowcaseVerse[]>([[en.verses, SHOWCASE_VERSES]]);

/** The showcase verses in the language of the page (the English ones outside a translated page). */
export function useShowcaseVerses(): ShowcaseVerse[] {
  const { verses } = useCopy('home', en);
  let hit = cache.get(verses);
  if (!hit) {
    hit = toShowcase(verses);
    cache.set(verses, hit);
  }
  return hit;
}

/*
 * The verse serif ("FW Verse Serif", a Lora subset) and Gelasio hold Latin letters only (the unicode-range of their
 * @font-face rules in src/index.css). A verse with any other letter (Polish, Russian, Chinese, Korean) would mix two
 * typefaces inside one word, so a language whose showcase verses leave that range gets system serifs for all of them.
 */
const VERSE_SERIF = "'FW Verse Serif', 'Gelasio', Georgia, serif";
const SYSTEM_SERIF =
  "Georgia, 'Times New Roman', 'Songti SC', 'Noto Serif CJK SC', 'Source Han Serif SC', 'AppleMyungjo', 'Noto Serif KR', 'Noto Serif', serif";
// A letter outside the subset (spaces and stray punctuation do not decide: one fallback glyph there does not show).
const OUTSIDE_VERSE_SERIF = /(?![A-Za-z\u00A0-\u00FF\u0152\u0153])\p{L}/u;
const fontCache = new WeakMap<object, boolean>();

/** True when the page's showcase verses can be set in the verse serif (always on English pages). */
export function useVerseSerif(): boolean {
  const verses = useShowcaseVerses();
  let latin = fontCache.get(verses);
  if (latin === undefined) {
    latin = !verses.some((v) => OUTSIDE_VERSE_SERIF.test(v.text + v.reference));
    fontCache.set(verses, latin);
  }
  return latin;
}

/** font-family of the Lock Screen verse in the mockups. */
export function useVerseFont(): string {
  return useVerseSerif() ? VERSE_SERIF : SYSTEM_SERIF;
}
