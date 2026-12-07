#!/usr/bin/env node
/**
 * Build check of the language files (src/data/i18n). Runs first in `npm run build`: a problem stops the build,
 * so a half-translated page can never go live. Reads only the data files; no site code is imported.
 *
 * For every language with status "live" in languages.json and every English file en/<name>.json:
 *   - the file exists in the language (a published language carries every text file, held pages included),
 *   - same keys, same array lengths, every text non-empty,
 *   - values under keys that start with "$" are identical to English ($id, $v, $requires, coordinates),
 *     except "$note" (free), "$native" (a verse's place in that language's Bible, scripts/i18n-verses.mjs) and
 *     keys that start with "$hidden" (a list of ids a language hides, such as a font that lacks its script),
 *   - the same {placeholders} and the same [[link targets]] as the English text, link targets are real pages
 *     ({bibleName} and {bibleLabel} count as one: a language whose Bible has one name may keep either),
 *   - verse objects ({"$v": …}) have ref and text (their wording is checked by scripts/i18n-verses.mjs check).
 * Guide pages and translated posts (pillar-<id>.json, post-<id>.json, written per country, not key by key): the fields and section types of
 * src/pages/LocalPillar.tsx, links only as [[page-id|text]], no Markdown links into the English site.
 * English: the home page verses are the KJV text of src/data/randomVerses.json.
 * Warnings (never fail): a text of five words or more that is still exactly the English text.
 *
 *   node scripts/check-i18n.mjs            check, exit 1 on a problem
 *   node scripts/check-i18n.mjs --lang es  one language only
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const I18N = join(ROOT, 'src/data/i18n');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf-8'));
const only = process.argv.includes('--lang') ? process.argv[process.argv.indexOf('--lang') + 1] : null;

const { languages, defaultLang } = readJson(join(I18N, 'languages.json'));
const { pages } = readJson(join(I18N, 'routes.json'));
const live = languages.filter((l) => l.code !== defaultLang && l.status === 'live' && (!only || l.code === only));
const pageIds = new Set(Object.keys(pages));
const problems = [];
const warnings = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

// {bibleName} and {bibleLabel} are the long and the short name of the language's Bible. Where the two are the
// same words (Russian, Chinese, Korean) a sentence with both would say the name twice, so a translated text may
// keep either one; it must keep at least one where the English has one.
const BIBLE = new Set(['bibleName', 'bibleLabel']);
const names = (s) => [...new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))];
const placeholders = (s) => {
  const all = names(s);
  return [...all.filter((n) => !BIBLE.has(n)), ...(all.some((n) => BIBLE.has(n)) ? ['bibleName|bibleLabel'] : [])].sort().join(',');
};
const linkTargets = (s) => [...s.matchAll(/\[\[([^|\]]+)\|[^\]]+\]\]/g)].map((m) => m[1].trim());
const words = (s) => s.split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length;

function checkTargets(where, text) {
  if (/\[\[[^\]]*$|\[\[[^|\]]*\]\]/.test(text)) fail(where, 'broken [[target|text]] markup');
  for (const t of linkTargets(text)) {
    if (t.startsWith('/') || /^https?:\/\//.test(t)) continue;
    if (!pageIds.has(t)) fail(where, `link target "${t}" is not a page id of routes.json`);
  }
}

/** Same shape as English, key by key. */
function compare(where, en, tr, key = '') {
  if (key === '$note') return;
  if (key.startsWith('$hidden')) {
    if (!Array.isArray(tr) || tr.some((id) => typeof id !== 'string')) fail(where, `"${key}" must be a list of ids`);
    return;
  }
  if (key.startsWith('$')) {
    if (JSON.stringify(en) !== JSON.stringify(tr)) fail(where, `"${key}" must stay as in English (${JSON.stringify(en)})`);
    return;
  }
  if (typeof en === 'string') {
    if (typeof tr !== 'string') return fail(where, 'must be a text');
    if (en.trim() !== '' && tr.trim() === '') return fail(where, 'is empty');
    if (placeholders(en) !== placeholders(tr)) fail(where, `placeholders differ: English has {${placeholders(en)}}, this has {${placeholders(tr)}}`);
    const a = linkTargets(en).sort().join(' ');
    const b = linkTargets(tr).sort().join(' ');
    if (a !== b) fail(where, `link targets differ: English links to [${a}], this links to [${b}]`);
    checkTargets(where, tr);
    if (tr === en && words(en) >= 5) warnings.push(`${where}: still the English text`);
    return;
  }
  if (Array.isArray(en)) {
    if (!Array.isArray(tr)) return fail(where, 'must be a list');
    if (en.length !== tr.length) return fail(where, `has ${tr.length} items, English has ${en.length}`);
    en.forEach((item, i) => compare(`${where}[${i}]`, item, tr[i], key));
    return;
  }
  if (en && typeof en === 'object') {
    if (!tr || typeof tr !== 'object' || Array.isArray(tr)) return fail(where, 'must be an object');
    const isVerse = typeof en.$v === 'string';
    for (const k of Object.keys(en)) {
      if (!(k in tr)) {
        if (k !== '$note') fail(`${where}.${k}`, 'is missing');
        continue;
      }
      if (isVerse && (k === 'ref' || k === 'reference' || k === 'text')) {
        if (typeof tr[k] !== 'string' || tr[k].trim() === '') fail(`${where}.${k}`, 'is empty: run node scripts/i18n-verses.mjs fill');
        continue;
      }
      compare(`${where}.${k}`, en[k], tr[k], k);
    }
    for (const k of Object.keys(tr)) {
      if (!(k in en) && k !== '$note' && !(isVerse && k === '$native')) fail(`${where}.${k}`, 'is not in the English file');
    }
    return;
  }
  if (en !== tr) fail(where, `must stay ${JSON.stringify(en)}`);
}

// Guide pages: section types and their text fields (src/types/blog.ts, the types the pillars use).
const SECTION_FIELDS = {
  heading: { text: ['text'], other: ['level'] },
  paragraph: { text: ['text'] },
  callout: { text: ['content'], optional: ['title', 'icon'] },
  tip: { text: ['content'] },
  highlight: { text: ['content'] },
  important: { text: ['content'] },
  steps: { list: 'items' },
  list: { list: 'items' },
  verse: { text: ['reference', 'text'], other: ['$v'], optional: ['$native'] },
  cta: { text: ['title', 'description', 'buttonText'], other: ['buttonUrl'] },
};

function checkPillar(where, data) {
  for (const k of ['title', 'intro', 'metaTitle', 'metaDescription']) {
    if (typeof data[k] !== 'string' || data[k].trim() === '') fail(`${where}.${k}`, 'is missing or empty');
  }
  if ('howToName' in data && typeof data.howToName !== 'string') fail(`${where}.howToName`, 'must be a text');
  if (!Array.isArray(data.sections) || data.sections.length === 0) return fail(`${where}.sections`, 'is missing or empty');
  const texts = [data.title, data.intro, data.metaTitle, data.metaDescription];
  data.sections.forEach((sec, i) => {
    const at = `${where}.sections[${i}]`;
    const spec = SECTION_FIELDS[sec?.type];
    if (!spec) return fail(at, `unknown section type "${sec?.type}"`);
    for (const k of spec.text ?? []) {
      if (typeof sec[k] !== 'string' || sec[k].trim() === '') fail(`${at}.${k}`, 'is missing or empty');
      else texts.push(sec[k]);
    }
    for (const k of spec.other ?? []) if (!(k in sec)) fail(`${at}.${k}`, 'is missing');
    if (spec.list) {
      if (!Array.isArray(sec[spec.list]) || sec[spec.list].length === 0) fail(`${at}.${spec.list}`, 'is missing or empty');
      else texts.push(...sec[spec.list].filter((x) => typeof x === 'string'));
    }
    if (sec.type === 'heading' && sec.level !== 2 && sec.level !== 3) fail(`${at}.level`, 'must be 2 or 3');
    if (sec.type === 'cta' && !/apps\.apple\.com\/.*id\d+/.test(sec.buttonUrl ?? '')) fail(`${at}.buttonUrl`, 'must be the App Store link');
    const known = new Set(['type', ...(spec.text ?? []), ...(spec.other ?? []), ...(spec.optional ?? []), ...(spec.list ? [spec.list] : [])]);
    for (const k of Object.keys(sec)) if (!known.has(k)) fail(`${at}.${k}`, `is not a field of a "${sec.type}" section`);
  });
  for (const t of texts) {
    if (typeof t !== 'string') continue;
    checkTargets(where, t);
    if (/\]\(\s*(\/|https?:\/\/faithwall\.app)/.test(t)) fail(where, `Markdown link into the English site in "${t.slice(0, 60)}…": use [[page-id|text]]`);
  }
  if (data.sections.filter((s) => s.type === 'cta').length !== 1) fail(`${where}.sections`, 'needs exactly one "cta" section (the closing install card)');
}

const enDir = join(I18N, defaultLang);
const enFiles = existsSync(enDir) ? readdirSync(enDir).filter((f) => f.endsWith('.json')).sort() : [];
let files = 0;

for (const lang of live) {
  const dir = join(I18N, lang.code);
  for (const file of enFiles) {
    const path = join(dir, file);
    if (!existsSync(path)) {
      fail(`${lang.code}/${file}`, 'file is missing');
      continue;
    }
    files++;
    let tr;
    try {
      tr = readJson(path);
    } catch (e) {
      fail(`${lang.code}/${file}`, `not valid JSON (${e.message})`);
      continue;
    }
    compare(`${lang.code}/${file.replace(/\.json$/, '')}`, readJson(join(enDir, file)), tr);
  }
  for (const [id, page] of Object.entries(pages)) {
    // Guides and translated posts share one file format; the file name starts with the page type.
    if ((page.type !== 'pillar' && page.type !== 'post') || !page.paths[lang.code]) continue;
    const name = `${page.type}-${id}`;
    const path = join(dir, `${name}.json`);
    if (!existsSync(path)) {
      fail(`${lang.code}/${name}.json`, 'file is missing (the page has a path in routes.json)');
      continue;
    }
    files++;
    try {
      checkPillar(`${lang.code}/${name}`, readJson(path));
    } catch (e) {
      fail(`${lang.code}/${name}.json`, `not valid JSON (${e.message})`);
    }
    if (page.type === 'post') {
      if (!page.guide || pages[page.guide]?.type !== 'pillar') fail(`routes.json ${id}`, 'a post needs `guide`: the id of the guide it belongs to');
      else if (!page.paths[lang.code].startsWith(`${lang.path}/blog/`)) fail(`routes.json ${id}.paths.${lang.code}`, `a translated post lives under ${lang.path}/blog/`);
      if (!(id in (readJson(join(dir, 'ui.json')).links ?? {}))) fail(`${lang.code}/ui.links.${id}`, 'is missing: the short name the guide and the other posts link this post with');
    }
  }
}

// English: the home page mockups show verses the site carries, word for word (KJV).
const enHome = join(enDir, 'home.json');
if (existsSync(enHome)) {
  const carried = readJson(join(ROOT, 'src/data/randomVerses.json'));
  for (const verse of readJson(enHome).verses ?? []) {
    const row = carried.find((v) => v.reference === verse.ref);
    if (!row) fail('en/home.verses', `${verse.ref} is missing from src/data/randomVerses.json`);
    else if (row.translation !== 'KJV') fail('en/home.verses', `${verse.ref} is ${row.translation} in randomVerses.json, expected KJV`);
    else if (row.text !== verse.text) fail('en/home.verses', `${verse.ref} is not the text of randomVerses.json`);
  }
}

for (const w of warnings.slice(0, 40)) console.log(`WARN ${w}`);
if (warnings.length > 40) console.log(`WARN … and ${warnings.length - 40} more texts still in English`);
if (problems.length) {
  for (const p of problems.slice(0, 200)) console.log(`✗ ${p}`);
  if (problems.length > 200) console.log(`✗ … and ${problems.length - 200} more`);
  console.log(`check-i18n: ${problems.length} problem(s) in ${live.length} language(s). The build stops here.`);
  process.exit(1);
}
console.log(`✓ check-i18n: ${live.length} language(s), ${files} file(s), ${warnings.length} warning(s)`);
