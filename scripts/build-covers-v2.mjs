/**
 * FaithWall blog covers, v2 (2026-12-06, journal 70; the faithwall-covers skill). Brand-first vector covers from
 * the shared engine (scripts/cover-engine.mjs 2.0.0, the same file on every app site) and FaithWall's own brand data
 * in scripts/covers/ (brand.json: colours, fonts, the app icon mark, palettes, templates and the styles Lamplight,
 * Dawn and The reference; kit/: the objects). The old iPhone covers (v1, scripts/build-blog-thumbnails.mjs +
 * src/data/blogCovers.json) stay as they are.
 *
 * GO-LIVE GATE: nothing is written into the site until Karol approves the FaithWall sheet. Then set "approved":
 * "YYYY-MM-DD" in src/data/blogCoversV2.json; until then only --sheet and --check run. Re-rendering old covers is a
 * separate decision, and held control-group pages keep their covers while the hold runs.
 *
 * Input:  src/data/blogCoversV2.json, one entry per post, written by hand: { slug, hook, pill } plus, if needed,
 *         ref (the verse reference, single-verse posts: lets "The reference" style set it big), objects (kit names,
 *         hero first), howTo: true, force: { style, template, palette }. The post must already be in
 *         src/data/blogPosts.json.
 * Output: public/blog-thumbnails/<slug>-cover-<hash>.jpg (1600x1067: the 3:2 frame of the engine's 1280x720 master),
 *         the resolved fields in the same entry (objects, style, template, palette, file, alt, dhash, lab, engine,
 *         date, relaxed, qa), and the post's meta.image + meta.imageAlt and its blogPosts.json thumbnail +
 *         thumbnailAlt pointed at the new file. Text edits only (never JSON.stringify on post files), and
 *         dateModified is never touched: a cover change is not a content change.
 *
 *   node scripts/build-covers-v2.mjs <slug>...                       make or redo these covers
 *   node scripts/build-covers-v2.mjs <slug> --from-v1                replace a post's old v1 iPhone cover (only if asked)
 *   node scripts/build-covers-v2.mjs --check                         validate every entry
 *   node scripts/build-covers-v2.mjs --sheet out.jpg --posts list.json [--dir folder] [--mark-off]
 *        dry run for listed posts ([{ slug, hook, pill, ref?, objects? }]), made oldest first on top of the real
 *        covers below them: a contact sheet with the phone-card view, plus out-cards.jpg (the 112 px phone cards
 *        only); --mark-off hides the corner mark (blind tests only); writes nothing in the repo
 *
 * The neighbour rule reads the grid (blogPosts.json order, nearest posts first). The iPhone style (how-to posts only,
 * at most 1 in 6) is the v1 renderer and needs the post's v1 entry in blogCovers.json. A redo avoids the old design.
 * Needs @resvg/resvg-js and sharp OUTSIDE the repo (see the engine header). Afterwards make the responsive variants:
 *   SHARP_DIR=/tmp/cover-deps node scripts/build-blog-image-variants.mjs <file name without .jpg>
 */
import { readFileSync, writeFileSync, existsSync, rmSync, mkdtempSync } from 'fs';
import { dirname, join } from 'path';
import { tmpdir } from 'os';
import { createHash } from 'crypto';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { ENGINE_VERSION, GATES, loadBrand, makeCover, dhash, checkHook, parseHook, contactSheet } from './cover-engine.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const regPath = join(root, 'src/data/blogCoversV2.json');
const v1Path = join(root, 'src/data/blogCovers.json');
const listingPath = join(root, 'src/data/blogPosts.json');
const postPath = (slug) => join(root, `src/data/posts/${slug}.json`);
const pub = (file) => join(root, 'public', file);
const SKIP = new Set(['best-free-bible-app-iphone']); // ranking measurement: never touched (as in v1)
const today = new Date().toISOString().slice(0, 10);

const OBJECT_ALT = { 'open-book': 'open Bible', 'coffee-cup': 'coffee cup', 'oil-lamp': 'oil lamp', 'olive-branch': 'olive branch' };

const args = process.argv.slice(2);
const VALUE_FLAGS = ['--sheet', '--posts', '--dir'];
const markOff = args.includes('--mark-off');
const opt = (n) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : null;
};
const slugs = args.filter((a, i) => !a.startsWith('--') && !VALUE_FLAGS.includes(args[i - 1]));
const die = (msg) => {
  console.error(msg);
  process.exit(1);
};

const site = loadBrand(join(root, 'scripts/covers'));
const reg = existsSync(regPath) ? JSON.parse(readFileSync(regPath, 'utf-8')) : { site: 'faithwall', engine: ENGINE_VERSION, covers: [] };
const v1 = JSON.parse(readFileSync(v1Path, 'utf-8'));
let listingSrc = readFileSync(listingPath, 'utf-8');
let listing = JSON.parse(listingSrc);

/** Alt text: what the cover shows, in words (FaithWall's three vector styles). */
function altFor(design, objects, hook, ref) {
  const words = `the words "${parseHook(hook).plain}"`;
  const name = OBJECT_ALT[objects[0]] || String(objects[0] || 'window').replace(/-/g, ' ');
  const a = `${/^[aeiou]/i.test(name) ? 'an' : 'a'} ${name}`;
  const engine = site.styleById[design.style]?.engine;
  if (engine === 'type-only') return ref ? `${ref} set large in a glowing arched window, with ${words}` : `A glowing arched window with ${words}`;
  if (engine === 'flat-scene') return `Flat illustration of ${a} on a hill at dawn, a house with a lit window behind, with ${words}`;
  return `Warm duotone illustration of ${a} in a glowing arched window, with ${words}`;
}
/** The cover a listed post shows: its v2 entry when the post points at it, else its v1 iPhone cover. */
function record(p) {
  const e = reg.covers.find((c) => c.slug === p.slug && c.file && c.file === p.thumbnail);
  if (e) return { slug: p.slug, style: e.style, template: e.template, palette: e.palette, objects: e.objects, dhash: e.dhash, lab: e.lab };
  return { slug: p.slug, style: 'iphone', template: 'v1', palette: 'v1', thumb: p.thumbnail };
}
/** Grid neighbours, nearest first (for a new post at the top: simply the posts below it). */
function historyFor(slug) {
  const i = listing.findIndex((p) => p.slug === slug);
  const order = [];
  if (i < 0) order.push(...listing);
  else for (let d = 1; d < listing.length; d++) for (const j of [i - d, i + d]) if (listing[j]) order.push(listing[j]);
  return order.map(record);
}
async function withHashes(history) {
  for (const h of history.slice(0, GATES.dhashWindow)) if (!h.dhash && h.thumb && existsSync(pub(h.thumb))) h.dhash = await dhash(readFileSync(pub(h.thumb)));
  return history;
}
/** Covers of the sister sites (COVER_PEERS = their registry paths, colon-separated) for the uniqueness gate. */
function peers() {
  return (process.env.COVER_PEERS || '').split(':').filter(Boolean).flatMap((f) => {
    try {
      const j = JSON.parse(readFileSync(f, 'utf-8'));
      return (j.covers || []).filter((c) => c.dhash && c.lab).map((c) => ({ site: j.site || f, slug: c.slug, dhash: c.dhash, lab: c.lab }));
    } catch {
      return [];
    }
  });
}
// The iPhone style is the v1 renderer (headless Chrome); it can only draw posts that have a v1 entry.
const external = {
  iphone: async (post) => {
    if (!v1.covers.some((c) => c.slug === post.slug)) return null;
    const dir = mkdtempSync(join(tmpdir(), 'fw-iphone-'));
    try {
      execFileSync(process.execPath, [join(root, 'scripts/build-blog-thumbnails.mjs'), '--out', dir, post.slug], { cwd: root, stdio: 'pipe' });
      const f = join(dir, `${post.slug}.jpg`);
      return existsSync(f) ? { buf: readFileSync(f) } : null;
    } catch {
      return null;
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
};
const postFor = (p, e) => ({ slug: p.slug, title: p.title, keywords: p.keywords, cluster: p.cluster, hook: e.hook, pill: e.pill, ref: e.ref, objects: e.objects, howTo: e.howTo, ...(e.force || {}) });
/** What the log says about the drawn object (a type-only style draws none). */
const heroText = (d) => (site.styleById[d.style]?.engine === 'type-only' ? 'no object' : `hero ${d.objects?.[0]}`);
const triedText = (res) =>
  (res.tried || []).map((t) => `  ${t.design.style}/${t.design.template}/${t.design.palette}${t.plate ? ' +plate' : ''}: ${t.skipped ? `skipped, ${t.skipped}` : t.fails.map((f) => f.msg).join('; ') || 'passed'}`).join('\n') ||
  (res.fails || []).map((f) => `  ${f.msg}`).join('\n');

/**
 * Point the post and its listing entry at the new cover (field-scoped text edits). The old jpg stays: its URL may be
 * a 308 target in vercel.json, in Google Images or in shared links, so it must keep answering.
 */
function pointPostAt(slug, file, alt) {
  const pp = postPath(slug);
  let src = readFileSync(pp, 'utf-8');
  const old = JSON.parse(src).meta?.image;
  src = src
    .replace(/\n\s*"imageAlt": "[^"\n]*",?/, '')
    .replace(/\n\s*"imageAttribution": \{[^}]*\},?/, '')
    .replace(/^(\s*)"image": "[^"\n]*",/m, (_, ind) => `${ind}"image": ${JSON.stringify(file)},\n${ind}"imageAlt": ${JSON.stringify(alt)},`);
  const parsed = JSON.parse(src);
  if (parsed.meta?.image !== file || parsed.meta?.imageAlt !== alt) die(`${slug}: could not point meta.image at the new cover (check the post file by hand)`);
  const at = listingSrc.indexOf(`"slug": ${JSON.stringify(slug)}`);
  const end = listingSrc.indexOf('\n  }', at); // end of this entry only
  const seg = listingSrc
    .slice(at, end)
    .replace(/\n\s*"thumbnailAlt": "[^"\n]*",?/, '')
    .replace(/(\s*)"thumbnail": "[^"\n]*",/, (_, ws) => `${ws}"thumbnail": ${JSON.stringify(file)},${ws}"thumbnailAlt": ${JSON.stringify(alt)},`);
  const next = listingSrc.slice(0, at) + seg + listingSrc.slice(end);
  const entry = JSON.parse(next).find((p) => p.slug === slug);
  if (at < 0 || entry?.thumbnail !== file || entry?.thumbnailAlt !== alt) die(`${slug}: could not point the blogPosts.json thumbnail at the new cover`);
  writeFileSync(pp, src);
  listingSrc = next;
  listing = JSON.parse(listingSrc);
  if (old && old !== file) console.log(`  old cover kept: ${old} (its URL keeps answering)`);
}
function save() {
  reg.engine = ENGINE_VERSION;
  writeFileSync(regPath, JSON.stringify(reg, null, 2) + '\n');
  JSON.parse(listingSrc);
  writeFileSync(listingPath, listingSrc);
}

async function make(slug) {
  if (!reg.approved) die('v2 covers are not approved yet: Karol approves the FaithWall sheet first, then set "approved": "YYYY-MM-DD" in src/data/blogCoversV2.json. Until then use --sheet.');
  const e = reg.covers.find((c) => c.slug === slug);
  if (!e) die(`${slug}: add { "slug", "hook", "pill" } to src/data/blogCoversV2.json first`);
  const p = listing.find((x) => x.slug === slug);
  if (!p) die(`${slug}: not in src/data/blogPosts.json (register the post first)`);
  if (SKIP.has(slug)) die(`${slug} is in SKIP (ranking measurement): never touched`);
  if (String(p.thumbnail || '').endsWith('-bible-verse-iphone-wallpaper.jpg') && !args.includes('--from-v1')) die(`${slug} shows its v1 iPhone cover, and old covers stay. Pass --from-v1 only if Karol asked to replace it.`);
  const old = e.file ? [{ slug: `${slug} (old cover)`, style: e.style, template: e.template, palette: e.palette, objects: e.objects, dhash: e.dhash }] : [];
  const history = await withHashes([...old, ...historyFor(slug)]);
  const res = await makeCover(site, postFor(p, e), { history, peers: peers(), external });
  if (!res.ok) die(`${slug}: no cover passed the gates\n${triedText(res)}`);
  if (process.env.COVER_DEBUG) console.log(triedText(res));
  if (res.external) {
    // The iPhone style: let the v1 script write the cover and point the post at it, then record it here.
    execFileSync(process.execPath, [join(root, 'scripts/build-blog-thumbnails.mjs'), slug], { cwd: root, stdio: 'inherit' });
    listingSrc = readFileSync(listingPath, 'utf-8');
    listing = JSON.parse(listingSrc);
    const fresh = listing.find((x) => x.slug === slug);
    Object.assign(e, { objects: res.design.objects, style: 'iphone', template: 'iphone', palette: 'iphone', file: fresh.thumbnail, alt: fresh.thumbnailAlt, dhash: await dhash(readFileSync(pub(fresh.thumbnail))), lab: res.lab, engine: ENGINE_VERSION, date: today, relaxed: res.relaxed });
    save();
    console.log(`${slug}  iphone (v1 renderer)  ${fresh.thumbnail}`);
    return fresh.thumbnail;
  }
  const buf = res.outputs[0].buf;
  const file = `/blog-thumbnails/${slug}-cover-${createHash('sha256').update(buf).digest('hex').slice(0, 8)}.jpg`;
  const alt = altFor(res.design, res.design.objects, e.hook, e.ref);
  writeFileSync(pub(file), buf);
  pointPostAt(slug, file, alt);
  const m = res.qa.m;
  Object.assign(e, { objects: res.design.objects, style: res.design.style, template: res.design.template, palette: res.design.palette, file, alt, dhash: res.dhash, lab: res.lab, engine: ENGINE_VERSION, date: today, relaxed: res.relaxed, qa: { hookPx: m.hookPx, kb: m.kb, dhashMin: m.dhashMin, plate: !!res.plate } });
  save();
  console.log(`${slug}  ${res.design.style}/${res.design.template}/${res.design.palette}  ${heroText(res.design)}  hook ${m.hookPx}px  ${m.kb} KB  dHash min ${m.dhashMin}${res.plate ? '  +plate' : ''}${res.relaxed.length ? `  relaxed: ${res.relaxed.join('; ')}` : ''}\n  -> ${file}`);
  return file;
}

function check() {
  const problems = [], notes = [];
  for (const e of reg.covers) {
    const p = listing.find((x) => x.slug === e.slug);
    if (!p) {
      problems.push(`${e.slug}: not in blogPosts.json`);
      continue;
    }
    checkHook(e.hook, { title: p.title, pill: e.pill, banned: site.banned }).errors.forEach((msg) => problems.push(`${e.slug}: ${msg}`));
    if (!e.file) {
      problems.push(`${e.slug}: no cover yet (node scripts/build-covers-v2.mjs ${e.slug})`);
      continue;
    }
    if (!existsSync(pub(e.file))) problems.push(`${e.slug}: ${e.file} is missing`);
    if (!site.styleById[e.style]) problems.push(`${e.slug}: style ${e.style} is not in scripts/covers/brand.json`);
    if (p.thumbnail !== e.file) problems.push(`${e.slug}: blogPosts.json thumbnail is ${p.thumbnail}, not ${e.file}`);
    if (!String(p.thumbnailAlt || '').trim()) problems.push(`${e.slug}: empty thumbnailAlt`);
    const post = JSON.parse(readFileSync(postPath(e.slug), 'utf-8'));
    if (post.meta?.image !== e.file) problems.push(`${e.slug}: meta.image is ${post.meta?.image}, not ${e.file}`);
    if (!String(post.meta?.imageAlt || '').trim()) problems.push(`${e.slug}: empty meta.imageAlt`);
  }
  const grid = listing.map(record);
  for (let i = 1; i < grid.length; i++) if (grid[i].style !== 'iphone' && grid[i].style === grid[i - 1].style) notes.push(`grid neighbours ${grid[i - 1].slug} and ${grid[i].slug} share the style ${grid[i].style}`);
  notes.forEach((n) => console.log(`note  ${n}`));
  problems.forEach((x) => console.log(`FAIL  ${x}`));
  console.log(`${reg.covers.length} v2 cover entries, ${problems.length} problem(s)`);
  process.exit(problems.length ? 1 : 0);
}

async function sheet(out) {
  if (!opt('--posts')) die('--sheet needs --posts <list.json> ([{ slug, hook, pill, objects? }])');
  const list = JSON.parse(readFileSync(opt('--posts'), 'utf-8'));
  const want = new Set(list.map((x) => x.slug));
  const posts = listing.filter((p) => want.has(p.slug)); // newest first: the grid order
  const missing = list.filter((x) => !posts.some((p) => p.slug === x.slug)).map((x) => x.slug);
  if (missing.length) die(`not in blogPosts.json: ${missing.join(', ')}`);
  const base = listing.filter((p) => !want.has(p.slug)).map(record);
  const made = [];
  for (const p of [...posts].reverse()) {
    const e = list.find((x) => x.slug === p.slug);
    const t0 = Date.now();
    const history = await withHashes([...made.map((x) => x.rec), ...base]);
    const res = await makeCover(site, postFor(p, e), { history, peers: peers(), external, markOff });
    if (!res.ok) {
      console.log(`${p.slug}: NO COVER\n${triedText(res)}`);
      continue;
    }
    const m = res.qa.m || {};
    made.unshift({ p, res, rec: { slug: p.slug, style: res.design.style, template: res.design.template, palette: res.design.palette, objects: res.design.objects, dhash: res.dhash, lab: res.lab } });
    console.log(`${p.slug}: ${res.design.style}/${res.design.template}/${res.design.palette}  ${heroText(res.design)}  hook ${m.hookPx}px  ${m.kb} KB  dHash min ${m.dhashMin}${res.plate ? '  +plate' : ''}${res.relaxed?.length ? `  relaxed: ${res.relaxed.join('; ')}` : ''}  (${res.tried.length + (res.external ? 1 : 0)} tried, ${Date.now() - t0} ms)`);
    if (process.env.COVER_DEBUG) console.log(triedText(res));
    if (opt('--dir')) writeFileSync(join(opt('--dir'), `${p.slug}.jpg`), res.outputs[0].buf);
  }
  const items = made.map((x, i) => ({ buf: x.res.outputs[0].buf, label: `${i + 1}. ${x.res.design.style} · ${x.res.design.template} · ${x.res.design.palette}`, sub: x.p.title, title: x.p.title }));
  await contactSheet(site, items, { out, title: `FaithWall v2 covers (engine ${ENGINE_VERSION}): ${made.length} recent posts, newest first${markOff ? ', marks hidden' : ''}`, cards: true });
  const cardsOut = out.replace(/(\.jpe?g)?$/i, '-cards.jpg');
  await contactSheet(site, items, { out: cardsOut, title: `FaithWall v2 covers as 112 x 75 pt phone cards`, cards: true, grid: false });
  console.log(`sheet: ${out}\ncards: ${cardsOut}`);
}

if (opt('--sheet')) await sheet(opt('--sheet'));
else if (args.includes('--check')) check();
else if (slugs.length) {
  const files = [];
  for (const s of slugs) files.push(await make(s));
  const names = files.filter((f) => f && !f.endsWith('-bible-verse-iphone-wallpaper.jpg')).map((f) => f.replace(/^\/blog-thumbnails\//, '').replace(/\.jpg$/, ''));
  if (names.length) console.log(`\nNext, the responsive variants:\n  SHARP_DIR=/tmp/cover-deps node scripts/build-blog-image-variants.mjs ${names.join(' ')}`);
} else die('usage: node scripts/build-covers-v2.mjs <slug>... [--from-v1] | --check | --sheet out.jpg --posts list.json [--dir folder]');
