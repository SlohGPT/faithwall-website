#!/usr/bin/env node
/**
 * Builds the /wallpapers library: three iPhone wallpapers per verse (1179 x 2556 JPG + webp thumbnail) and
 * src/data/verseWallpapers.json, the data behind /wallpapers and /wallpapers/<slug>.
 *
 * Same renderer as scripts/build-wallpaper-gallery.mjs (src/lib/wallpaper.ts: style presets, text fitting, iPhone
 * lock-screen safe area, the vendored Gelasio and DM Sans fonts, JPG quality 82 mozjpeg). Unlike that script it never
 * deletes public/wallpapers/: it only writes its own files, so the 24 gallery images stay byte for byte unchanged.
 *
 * Verse TEXT is read from public/bible/kjv (never typed). The hand-written part (notes, themes, related verses) lives
 * in scripts/verse-wallpaper-notes.mjs. The script fails, writing nothing, when a reference is missing or a note is
 * outside 80-150 words.
 *
 * Usage (from the repo root):
 *   node scripts/build-verse-wallpapers.mjs --data-only   rewrite the JSON only (no image dependencies needed)
 *   node scripts/build-verse-wallpapers.mjs               also render the images; needs @napi-rs/canvas and sharp,
 *                                                         which are NOT in package.json (see build-wallpaper-gallery.mjs)
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOTES, OWNED, THEMES } from './verse-wallpaper-notes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public/wallpapers');
const DATA_ONLY = process.argv.includes('--data-only');
const TRANSLATION = 'KJV';
const WIDTH = 1179;
const HEIGHT = 2556;
const THUMB_W = 360;
const THUMB_H = Math.round((THUMB_W * HEIGHT) / WIDTH);
// og:image: page-checks (scripts/page-checks.mjs, MIN_OG_WIDTH) fails an indexable page whose og:image is under
// 1200 px wide, and the iPhone size is 1179. So the black style is also rendered once at the iPhone Pro Max size
// (1290 x 2796), used only as og:image; it is not offered as a download and not listed in the image sitemap.
const OG = { size: 'iphone-pro-max', width: 1290, height: 2796 };

// The three styles: pure black, a dark gradient, light cream paper. `tone` is the lock-screen clock colour.
const STYLES = [
  { id: 'black', label: 'Black', words: 'black background', tone: 'light' },
  { id: 'dark-gradient', label: 'Dark gradient', words: 'dark indigo gradient background', tone: 'light' },
  { id: 'cream', label: 'Cream paper', words: 'cream paper background', tone: 'dark' },
];

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const index = JSON.parse(readFileSync(path.join(ROOT, 'public/bible/index.json'), 'utf8'));
const kjvCache = new Map();
const problems = [];

/** KJV text of "Book C:V" or "Book C:V-W" (verses joined with a space). */
function kjvText(ref) {
  const m = /^((?:[1-3] )?[A-Za-z ]+?) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);
  if (!m) throw new Error(`${ref}: cannot parse`);
  const [, name, c, v1, v2] = m;
  const book = index.books.find((b) => b.name === (name === 'Psalm' ? 'Psalms' : name));
  if (!book) throw new Error(`${ref}: unknown book`);
  if (!kjvCache.has(book.file)) kjvCache.set(book.file, JSON.parse(readFileSync(path.join(ROOT, 'public/bible/kjv', `${book.file}.json`), 'utf8')));
  const chapter = kjvCache.get(book.file)[Number(c) - 1];
  const parts = [];
  for (let v = Number(v1); v <= Number(v2 || v1); v++) {
    const t = chapter?.[v - 1];
    if (!t) throw new Error(`${ref}: verse ${v} is not in the KJV data`);
    parts.push(t.trim());
  }
  return parts.join(' ');
}

const wordCount = (s) => s.trim().split(/\s+/).length;
const refs = new Set(NOTES.map((n) => n.ref));
if (refs.size !== NOTES.length) problems.push('duplicate reference in NOTES');
const themeIds = new Set(THEMES.map((t) => t.id));
const ownedLabels = new Set(OWNED.map((o) => o.label));

const gallery = JSON.parse(readFileSync(path.join(ROOT, 'src/data/wallpaperGallery.json'), 'utf8'));

const verses = [];
for (const n of NOTES) {
  try {
    const slug = slugify(n.ref);
    const text = kjvText(n.ref);
    const words = wordCount(n.note);
    if (words < 80 || words > 150) problems.push(`${n.ref}: note is ${words} words (80-150)`);
    if (!themeIds.has(n.theme)) problems.push(`${n.ref}: unknown theme ${n.theme}`);
    for (const r of n.related) if (!refs.has(r)) problems.push(`${n.ref}: related ${r} has no page`);
    for (const o of n.owned) if (!ownedLabels.has(o)) problems.push(`${n.ref}: owned ${o} is not in OWNED`);
    const images = STYLES.map((s) => {
      const base = `${slug}-kjv-${s.id}-iphone-wallpaper`;
      return {
        style: s.id,
        label: s.label,
        tone: s.tone,
        file: `/wallpapers/${base}.jpg`,
        thumb: `/wallpapers/${base}-thumb.webp`,
        width: WIDTH,
        height: HEIGHT,
        thumbWidth: THUMB_W,
        thumbHeight: THUMB_H,
        alt: `${n.ref} ${TRANSLATION} Bible verse iPhone lock screen wallpaper, ${s.words}`,
      };
    });
    const og = { file: `/wallpapers/${slug}-kjv-black-iphone-pro-max-og.jpg`, width: OG.width, height: OG.height };
    verses.push({ ref: n.ref, slug, theme: n.theme, text, note: n.note, related: n.related.map(slugify), owned: n.owned, og, images });
  } catch (e) {
    problems.push(e.message);
  }
}

const owned = [];
for (const o of OWNED) {
  try {
    const text = kjvText(o.verse);
    const post = JSON.parse(readFileSync(path.join(ROOT, 'src/data', 'posts', `${o.blog}.json`), 'utf8'));
    const title = post.title ?? post.meta?.title;
    if (!title) throw new Error(`${o.label}: post ${o.blog} has no title`);
    let thumb, thumbWidth, thumbHeight, alt;
    if (o.gallery) {
      const g = gallery.find((x) => x.slug === o.gallery);
      if (!g) throw new Error(`${o.label}: gallery image ${o.gallery} not found`);
      ({ thumb, thumbWidth, thumbHeight, alt } = g);
    } else {
      thumb = `/wallpapers/${slugify(o.verse)}-kjv-${o.style}-iphone-wallpaper-thumb.webp`;
      thumbWidth = THUMB_W;
      thumbHeight = THUMB_H;
      alt = `${o.verse} ${TRANSLATION} Bible verse iPhone lock screen wallpaper, navy and gold background`;
    }
    owned.push({ label: o.label, verse: o.verse, blog: o.blog, blogTitle: title, theme: o.theme, text, thumb, thumbWidth, thumbHeight, alt, style: o.style ?? null });
  } catch (e) {
    problems.push(e.message);
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const data = {
  _note:
    'Written by scripts/build-verse-wallpapers.mjs. Verse text is read from public/bible/kjv, never typed; notes and related verses come from scripts/verse-wallpaper-notes.mjs.',
  translation: TRANSLATION,
  width: WIDTH,
  height: HEIGHT,
  styles: STYLES,
  themes: THEMES,
  verses,
  owned,
};

if (!DATA_ONLY) {
  const { createCanvas, GlobalFonts } = await import('@napi-rs/canvas');
  const sharp = (await import('sharp')).default;
  const { SIZE_PRESETS, STYLE_PRESETS, drawWallpaper, referenceLine } = await import('../src/lib/wallpaper.ts');
  GlobalFonts.registerFromPath(path.join(ROOT, 'scripts/fonts/Gelasio-Regular.ttf'), 'Gelasio');
  GlobalFonts.registerFromPath(path.join(ROOT, 'scripts/fonts/Gelasio-Italic.ttf'), 'Gelasio');
  GlobalFonts.registerFromPath(path.join(ROOT, 'scripts/fonts/DMSans-Medium.ttf'), 'DM Sans');
  GlobalFonts.registerFromPath(path.join(ROOT, 'scripts/fonts/DMSans-Bold.ttf'), 'DM Sans');
  const size = SIZE_PRESETS.find((s) => s.id === 'iphone');
  const ogSize = SIZE_PRESETS.find((s) => s.id === OG.size);
  if (size.width !== WIDTH || size.height !== HEIGHT) throw new Error('iphone preset size changed');
  if (ogSize.width !== OG.width || ogSize.height !== OG.height) throw new Error('iphone-pro-max preset size changed');
  mkdirSync(OUT_DIR, { recursive: true });
  let total = 0;

  async function render(ref, text, styleId, jpgFile, thumbFile, sz = size) {
    const base = STYLE_PRESETS.find((s) => s.id === styleId);
    if (!base) throw new Error(`no style ${styleId}`);
    const style = { ...base, family: base.family.startsWith('Georgia') ? 'Gelasio' : '"DM Sans"' };
    const canvas = createCanvas(sz.width, sz.height);
    const fit = drawWallpaper(canvas.getContext('2d'), { text, reference: referenceLine(ref, TRANSLATION), size: sz, style, position: 'middle' });
    if (fit.overflow) throw new Error(`text overflow for ${ref}`);
    const png = canvas.toBuffer('image/png');
    if (thumbFile) {
      const thumbBuf = await sharp(png).resize({ width: THUMB_W }).webp({ quality: 78 }).toBuffer();
      const meta = await sharp(thumbBuf).metadata();
      if (meta.width !== THUMB_W || meta.height !== THUMB_H) throw new Error(`thumb is ${meta.width}x${meta.height}`);
      writeFileSync(path.join(OUT_DIR, thumbFile), thumbBuf);
      total += thumbBuf.length;
    }
    if (jpgFile) {
      const jpg = await sharp(png).jpeg({ quality: 82, progressive: true, mozjpeg: true }).toBuffer();
      writeFileSync(path.join(OUT_DIR, jpgFile), jpg);
      total += jpg.length;
      console.log(`${jpgFile}  ${(jpg.length / 1024).toFixed(0)} KB  font ${fit.fontSize}px  ${fit.lines.length} lines`);
    }
  }

  for (const v of verses) {
    for (const img of v.images) await render(v.ref, v.text, img.style, path.basename(img.file), path.basename(img.thumb));
    await render(v.ref, v.text, 'black', path.basename(v.og.file), null, ogSize);
  }
  for (const o of owned) {
    if (!o.style) continue; // reuses an existing gallery thumbnail
    await render(o.verse, o.text, o.style, null, path.basename(o.thumb));
  }
  console.log(`\nnew image files: ${(total / 1024 / 1024).toFixed(2)} MB (JPG + thumbnails)`);
}

writeFileSync(path.join(ROOT, 'src/data/verseWallpapers.json'), JSON.stringify(data, null, 2) + '\n');
console.log(`verseWallpapers.json: ${verses.length} verse pages, ${owned.length} blog-owned cards`);
