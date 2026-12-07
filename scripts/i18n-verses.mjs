#!/usr/bin/env node
/**
 * Bible verses of the translated pages, taken from the Bible the app ships for each language.
 *
 * A verse in a language file (src/data/i18n/<lang>/*.json) is an object with a "$v" key:
 *   { "$v": "43:3:16", "ref": "Juan 3:16", "text": "Porque de tal manera amó Dios al mundo…" }
 * "$v" is <book 1-66>:<chapter>:<verse or a-b> in KJV numbering and is the same in every language.
 * This script finds the verse in the language's own Bible (German, French and Russian number many verses
 * differently) and writes "ref" (or "reference", whichever the object uses) and "text".
 * Where the automatic numbering cannot be trusted it stops and asks for "$native": "<book>:<chapter>:<verse>",
 * the place of the verse in that Bible.
 *
 *   node scripts/i18n-verses.mjs fetch --app <FaithWall app source dir>   build the Bible cache (once)
 *   node scripts/i18n-verses.mjs show <lang> <book>:<chapter>:<verse>     print one verse (KJV numbering in, native out)
 *   node scripts/i18n-verses.mjs native <lang> <book>:<chapter>:<verse>   print one verse by its native place
 *   node scripts/i18n-verses.mjs fill [--lang <code>]                     write ref + text where missing or wrong
 *   node scripts/i18n-verses.mjs check [--lang <code>]                    exit 1 when a verse is not from its Bible
 *
 * "text" may be a part of the verse (a psalm title cut off, one clause of a long verse): check only demands
 * that every word of it stands in the Bible at that place, in that order. fill never overwrites such a text.
 * A plain typo in a Bible's data is corrected by a listed fix in src/data/i18n/bible-fixes.json, never by hand.
 *
 * The Bible texts are not in this repo. The cache (default ~/.claude/faithwall-gsc/bibles, or --cache <dir>)
 * holds one JSON per Bible: six from scrollmapper/bible_databases at a pinned commit, three read from the
 * app's bundled .db files (read-only). Which Bible a language uses: src/data/i18n/site.json.
 * Book names per language and the reference style: src/data/i18n/bible-books.json (the app's own names).
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I18N = join(ROOT, 'src/data/i18n');
const PINNED = 'ba07bc99';
const SCROLLMAPPER = { sparv: 'SpaRV', porblivre: 'PorBLivre', frejnd: 'FreJND', gersch: 'GerSch', polugdanska: 'PolUGdanska', korrv: 'KorRV' };
const APP_DB = { riveduta: 'Riveduta', russynodal: 'RusSynodal', chiuns: 'ChiUnS' };

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name, fallback = null) => {
  const i = args.indexOf(`--${name}`);
  return i > -1 ? args[i + 1] : fallback;
};
const CACHE = opt('cache', process.env.FW_BIBLE_CACHE || join(homedir(), '.claude/faithwall-gsc/bibles'));
const readJson = (p) => JSON.parse(readFileSync(p, 'utf-8'));

// ---------- text clean-up, once, when the cache is built ----------
const SPACE = /[\s   　]+/g;
function clean(id, text, verse) {
  let t = (text ?? '').replace(SPACE, ' ').trim();
  if (id === 'chiuns') return t.replace(/（[^）]*）/g, '').replace(/ /g, '');
  // Editorial marks: words added by the translators stay, their brackets and note stars go.
  t = t.replace(/[[\]*]/g, '').replace(/ {2,}/g, ' ').trim();
  if (id === 'korrv' && /^\(?없음\)?$/.test(t)) return '';
  // French typography: a narrow no-break space before ; : ! ? » and after «.
  if (id === 'frejnd') t = t.replace(/ ([;:!?»])/g, ' $1').replace(/« /g, '« ');
  // RV1909 as digitized prints the first word of each chapter in capitals (a drop cap): "EN el principio".
  if (id === 'sparv' && verse === 1) t = t.replace(/(?<!\p{L})\p{Lu}{2,}(?!\p{L})/gu, (w) => w[0] + w.slice(1).toLowerCase());
  // Riveduta as bundled marks the Hebrew or Greek verse number inline: "(H9-5) Poiché un fanciullo…".
  if (id === 'riveduta') t = t.replace(/\([HG]\d+-\d+\)\s*/g, '');
  return t;
}

async function fetchAll() {
  mkdirSync(CACHE, { recursive: true });
  for (const [id, name] of Object.entries(SCROLLMAPPER)) {
    const url = `https://raw.githubusercontent.com/scrollmapper/bible_databases/${PINNED}/formats/json/${name}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    const raw = await res.json();
    const books = raw.books.map((b) => ({
      name: b.name,
      chapters: b.chapters.map((c) => {
        const out = [];
        for (const v of c.verses) out[v.verse - 1] = clean(id, v.text, v.verse);
        return Array.from(out, (x) => x ?? '');
      }),
    }));
    writeFileSync(join(CACHE, `${id}.json`), JSON.stringify({ id, source: `scrollmapper/bible_databases@${PINNED} ${name}`, books }));
    console.log(`${id}: ${books.length} books (scrollmapper ${name})`);
  }
  const app = opt('app');
  if (!app) return console.log('No --app <dir>: skipped the three Bibles bundled in the app (riveduta, russynodal, chiuns).');
  for (const [id, name] of Object.entries(APP_DB)) {
    const db = `file:${join(app, `${name}.db`)}?mode=ro&immutable=1`;
    const rows = JSON.parse(execFileSync('sqlite3', ['-readonly', '-json', db, `select book_id b, chapter c, verse v, text t from ${name}_verses order by book_id, chapter, verse`], { maxBuffer: 1 << 28 }).toString());
    const names = JSON.parse(execFileSync('sqlite3', ['-readonly', '-json', db, `select id, name from ${name}_books order by id`]).toString());
    const books = names.map((n) => ({ name: n.name, chapters: [] }));
    for (const r of rows) {
      const chapters = books[r.b - 1].chapters;
      while (chapters.length < r.c) chapters.push([]);
      const verses = chapters[r.c - 1];
      while (verses.length < r.v - 1) verses.push('');
      verses[r.v - 1] = clean(id, r.t, r.v);
    }
    writeFileSync(join(CACHE, `${id}.json`), JSON.stringify({ id, source: `FaithWall app bundle ${name}.db`, books }));
    console.log(`${id}: ${books.length} books (app ${name}.db)`);
  }
}

// ---------- numbering ----------
const KJV = readJson(join(ROOT, 'public/bible/index.json')).books.map((b) => b.verses);
const bibles = new Map();
function bible(id) {
  if (!bibles.has(id)) {
    const file = join(CACHE, `${id}.json`);
    if (!existsSync(file)) throw new Error(`No Bible cache for "${id}" in ${CACHE}. Run: node scripts/i18n-verses.mjs fetch --app <app dir>`);
    bibles.set(id, readJson(file));
  }
  return bibles.get(id);
}

/**
 * KJV psalm → Synodal psalm (Greek numbering): the native psalm, how many KJV verses come before this one in
 * it, and how many KJV verses the native psalm holds in all (a larger native count is the title verses).
 */
function synodalPsalm(c, v) {
  const K = (n) => KJV[18][n - 1];
  if (c <= 8 || c >= 148) return { c2: c, before: 0, total: K(c) };
  if (c === 9) return { c2: 9, before: 0, total: K(9) + K(10) };
  if (c === 10) return { c2: 9, before: K(9), total: K(9) + K(10) };
  if (c === 114) return { c2: 113, before: 0, total: K(114) + K(115) };
  if (c === 115) return { c2: 113, before: K(114), total: K(114) + K(115) };
  if (c === 116) return v <= 9 ? { c2: 114, before: 0, total: 9 } : { c2: 115, before: -9, total: K(116) - 9 };
  if (c === 147) return v <= 11 ? { c2: 146, before: 0, total: 11 } : { c2: 147, before: -11, total: K(147) - 11 };
  return { c2: c - 1, before: 0, total: K(c) };
}

/**
 * Place of a KJV verse in a Bible: { c, v } or null when it cannot be told safely.
 * Safe cases: the chapter has as many verses as in KJV (same numbering), or it is a psalm with one or two
 * verses more (the title is counted as verse 1, or 1 and 2, so every verse moves by that much).
 */
function nativePlace(id, b, c, v) {
  const book = bible(id).books[b - 1];
  const kjvCount = KJV[b - 1]?.[c - 1];
  if (!book || !kjvCount || v > kjvCount) return null;
  if (id === 'russynodal' && b === 19) {
    const { c2, before, total } = synodalPsalm(c, v);
    const extra = (book.chapters[c2 - 1]?.length ?? 0) - total;
    return extra >= 0 && extra <= 2 ? { c: c2, v: v + before + extra } : null;
  }
  const extra = (book.chapters[c - 1]?.length ?? 0) - kjvCount;
  if (extra === 0) return { c, v };
  if (b === 19 && (extra === 1 || extra === 2)) return { c, v: v + extra };
  return null;
}

function parseRef(ref) {
  const m = /^(\d+):(\d+):(\d+)(?:-(\d+))?$/.exec(String(ref).trim());
  if (!m) throw new Error(`Bad verse reference "${ref}" (want <book 1-66>:<chapter>:<verse> or <verse>-<verse>)`);
  return { b: +m[1], c: +m[2], v: +m[3], to: m[4] ? +m[4] : +m[3] };
}

const books = readJson(join(I18N, 'bible-books.json')).languages;
const site = readJson(join(I18N, 'site.json')).languages;

// Listed corrections of slips in a Bible's digitized text (src/data/i18n/bible-fixes.json). A fix whose wrong
// words are no longer in the verse stops the script: the source was corrected and the fix must go.
const FIXES = existsSync(join(I18N, 'bible-fixes.json')) ? readJson(join(I18N, 'bible-fixes.json')).fixes : [];
function fixed(id, b, c, v, text) {
  for (const f of FIXES.filter((x) => x.bible === id && x.at === `${b}:${c}:${v}`)) {
    if (!text.includes(f.from)) throw new Error(`bible-fixes.json: "${f.from}" is not in ${id} ${f.at}; delete the fix`);
    text = text.split(f.from).join(f.to); // every occurrence in that verse
  }
  return text;
}

/** The verse in the language's Bible: { ref, text } or { error }. `native` overrides the automatic numbering. */
function lookup(lang, vRef, native) {
  const id = site[lang]?.bible?.id;
  const names = books[lang];
  if (!id || !names) return { error: `no Bible or book names for language "${lang}"` };
  const k = parseRef(vRef);
  let place;
  if (native) {
    const n = parseRef(native);
    place = { b: n.b, c: n.c, v: n.v, to: n.to };
  } else {
    const first = nativePlace(id, k.b, k.c, k.v);
    const last = nativePlace(id, k.b, k.c, k.to);
    if (!first || !last || first.c !== last.c) {
      return { error: `${vRef}: this chapter is numbered differently in ${id}; add "$native": "<book>:<chapter>:<verse>"` };
    }
    place = { b: k.b, c: first.c, v: first.v, to: last.v };
  }
  const chapter = bible(id).books[place.b - 1]?.chapters[place.c - 1];
  const raw = chapter?.slice(place.v - 1, place.to);
  if (!raw || raw.length !== place.to - place.v + 1 || raw.some((t) => !t)) {
    return { error: `${vRef}: no text at ${place.b}:${place.c}:${place.v} in ${id}` };
  }
  const verses = raw.map((t, i) => fixed(id, place.b, place.c, place.v + i, t));
  const name = place.b === 19 && names.psalm ? names.psalm : names.books[place.b - 1];
  const sep = names.refSep ?? ':';
  const ref = `${name} ${place.c}${sep}${place.v}${place.to > place.v ? `-${place.to}` : ''}`;
  return { ref, text: verses.join(id === 'chiuns' ? '' : ' '), place };
}

/** Same words in the same order: case, spacing and the dots and commas at the two ends do not count. */
const loose = (s) => s.normalize('NFC').toLowerCase().replace(SPACE, ' ').replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, '');
const isQuoteOf = (text, source) => loose(text) !== '' && loose(source).includes(loose(text));

function verseObjects(node, found = []) {
  if (Array.isArray(node)) node.forEach((x) => verseObjects(x, found));
  else if (node && typeof node === 'object') {
    if (typeof node.$v === 'string') found.push(node);
    for (const v of Object.values(node)) verseObjects(v, found);
  }
  return found;
}

function run(write) {
  const only = opt('lang');
  let bad = 0;
  let changed = 0;
  let total = 0;
  for (const lang of Object.keys(site).filter((l) => l !== 'en' && (!only || l === only))) {
    const dir = join(I18N, lang);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      const path = join(dir, file);
      const data = readJson(path);
      let dirty = false;
      for (const obj of verseObjects(data)) {
        total++;
        const hit = lookup(lang, obj.$v, obj.$native);
        if (hit.error) {
          bad++;
          console.log(`✗ ${lang}/${file}  ${hit.error}`);
          continue;
        }
        const refKey = 'reference' in obj ? 'reference' : 'ref';
        const textOk = typeof obj.text === 'string' && isQuoteOf(obj.text, hit.text);
        if (obj[refKey] === hit.ref && textOk) continue;
        if (!write) {
          bad++;
          console.log(`✗ ${lang}/${file}  ${obj.$v}: ${!textOk ? 'text is not from' : 'ref differs from'} ${hit.ref} — run: node scripts/i18n-verses.mjs fill`);
          continue;
        }
        obj[refKey] = hit.ref;
        if (!textOk) obj.text = hit.text;
        dirty = true;
        changed++;
      }
      if (dirty) writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
    }
  }
  console.log(`${write ? 'fill' : 'check'}: ${total} verses, ${write ? `${changed} written, ` : ''}${bad} need attention`);
  process.exit(bad ? 1 : 0);
}

if (cmd === 'fetch') await fetchAll();
else if (cmd === 'show' || cmd === 'native') {
  const hit = cmd === 'show' ? lookup(args[1], args[2]) : lookup(args[1], args[2], args[2]);
  console.log(hit.error ? `✗ ${hit.error}` : `${hit.ref}  [${hit.place.b}:${hit.place.c}:${hit.place.v}]\n${hit.text}`);
  process.exit(hit.error ? 1 : 0);
} else if (cmd === 'fill') run(true);
else if (cmd === 'check') run(false);
else {
  console.error('usage: i18n-verses.mjs fetch --app <dir> | show <lang> <b:c:v> | native <lang> <b:c:v> | fill [--lang x] | check [--lang x]   (--cache <dir>)');
  process.exit(64);
}
