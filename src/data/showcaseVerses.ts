import en from './i18n/en/home.json';
import { useCopy } from '../i18n/LangContext';

/**
 * Verses shown in the homepage mockups (hero, features, How it works). They live in the language files
 * (src/data/i18n/<lang>/home.json `verses`: `$v` = book:chapter:verse, `ref` and `text` filled from the language's
 * own Bible by scripts/i18n-verses.mjs, never typed by hand). The English ones must be the KJV text of
 * randomVerses.json: scripts/check-i18n.mjs fails the build on a missing reference, another translation or another
 * wording, so a mockup can never show a verse the site does not carry.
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
 * The verse serif ("FW Verse Serif", see the @font-face rules in src/index.css) holds Latin, Latin Extended and Cyrillic
 * from Lora, so every one of those languages is set like English. Chinese and Korean letters come from a Noto Serif cut
 * to the showcase verses; digits and Latin letters inside them stay Lora's.
 */
const VERSE_SERIF = "'FW Verse Serif', 'Gelasio', Georgia, serif";
const HAN_SERIF = "'FW Verse Serif', 'FW Verse Serif SC', 'Songti SC', 'Noto Serif CJK SC', SimSun, serif";
const HANGUL_SERIF = "'FW Verse Serif', 'FW Verse Serif KR', 'AppleMyungjo', 'Noto Serif KR', Batang, serif";
// A letter outside the Latin subset (spaces and stray punctuation do not decide: one fallback glyph there does not show).
const OUTSIDE_LATIN = /(?![A-Za-z\u00A0-\u00FF\u0152\u0153])\p{L}/u;
const fontCache = new WeakMap<object, boolean>();

/** True when the page's showcase verses need only the Latin file of the verse serif (what the home page preloads). */
export function useVerseSerif(): boolean {
  const verses = useShowcaseVerses();
  let latin = fontCache.get(verses);
  if (latin === undefined) {
    latin = !verses.some((v) => OUTSIDE_LATIN.test(v.text + v.reference));
    fontCache.set(verses, latin);
  }
  return latin;
}

/** font-family of the Lock Screen verse in the mockups. */
export function useVerseFont(): string {
  const text = useShowcaseVerses()[0].text;
  if (/\p{Script=Hangul}/u.test(text)) return HANGUL_SERIF;
  return /\p{Script=Han}/u.test(text) ? HAN_SERIF : VERSE_SERIF;
}
