/**
 * Builds public/sitemap.xml from the blog post registry + pillar list.
 * Runs before `vite build` so the static asset is up to date with the latest posts.
 */
import { readFileSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { localizedRoutes, pageIdOfDefaultPath, sitemapAlternates } from './i18n-lib.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

const SITE = 'https://faithwall.app';

// Real last-edit dates per route. Bump when content materially changes —
// Google ignores `lastmod` that always equals "today".
//
// AGENTS: these are hardcoded because static pages have no dateModified field
// to read. If a queue item changes a static route's title, meta, schema, or
// copy, bump that route's lastmod here IN THE SAME COMMIT (SEO-STRATEGY §6).
// Nothing else can do it for you — the generator cannot detect the edit.
const STATIC_ROUTES = [
  { path: '/', lastmod: '2026-12-29', changefreq: 'weekly', priority: '1.0' },
  // FaithWall 3.0 went live on 2026-12-29: the home page and these six carry that day.
  { path: '/features', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.7' },
  { path: '/features/change-your-verse', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.6' },
  { path: '/features/daily-verse', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.6' },
  { path: '/features/wallpapers', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.6' },
  { path: '/features/widgets', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.6' },
  { path: '/help', lastmod: '2026-12-29', changefreq: 'monthly', priority: '0.6' },
  { path: '/random-bible-verse', lastmod: '2026-12-18', changefreq: 'monthly', priority: '0.7' },
  { path: '/bible-verse-wallpaper-maker', lastmod: '2026-12-19', changefreq: 'monthly', priority: '0.8' },
  { path: '/bible-verse-of-the-day', lastmod: '2026-12-19', changefreq: 'daily', priority: '0.7' },
  { path: '/bible-verse-of-the-day/embed', lastmod: '2026-12-19', changefreq: 'monthly', priority: '0.4' },
  { path: '/wallpapers', lastmod: '2026-12-19', changefreq: 'monthly', priority: '0.8' },
  { path: '/blog', lastmod: '2026-05-19', changefreq: 'weekly', priority: '0.9' },
  { path: '/about/karol-billik', lastmod: '2026-05-19', changefreq: 'monthly', priority: '0.5' },
  { path: '/privacy-policy', lastmod: '2026-12-28', changefreq: 'monthly', priority: '0.3' },
  { path: '/terms-of-use', lastmod: '2026-12-28', changefreq: 'monthly', priority: '0.3' },
  { path: '/eula', lastmod: '2026-12-28', changefreq: 'monthly', priority: '0.3' },
];

// The pages about the app stay out of the sitemap while they are closed to Google (src/data/appPages.json).
const appPages = JSON.parse(readFileSync(join(root, 'src/data/appPages.json'), 'utf-8'));
const isAppPage = (path) => path === '/help' || path === '/features' || path.startsWith('/features/');

const pillarsData = JSON.parse(
  readFileSync(join(root, 'src/data/pillars.json'), 'utf-8')
);

const PILLARS = [
  'daily-scripture-lock-screen',
  'prayer-life-iphone',
  'faith-based-productivity',
  'bible-study-tools-ios',
  'christian-app-comparisons',
];

const comparisons = JSON.parse(
  readFileSync(join(root, 'src/data/comparisons.json'), 'utf-8')
);

const posts = JSON.parse(
  readFileSync(join(root, 'src/data/blogPosts.json'), 'utf-8')
).filter((p) => p.isPublished !== false);

// Google image sitemap entries (full-size files only), keyed by page path.
// Source of truth is src/data/wallpaperGallery.json (written by
// scripts/build-wallpaper-gallery.mjs).
const gallery = JSON.parse(
  readFileSync(join(root, 'src/data/wallpaperGallery.json'), 'utf-8')
);
const verseWallpapers = JSON.parse(
  readFileSync(join(root, 'src/data/verseWallpapers.json'), 'utf-8')
);
const IMAGES = {
  '/bible-verse-wallpaper-maker': gallery.map((g) => `${SITE}${g.file}`),
  // /wallpapers/<slug>: the three JPGs of each verse page (src/data/verseWallpapers.json, written by
  // scripts/build-verse-wallpapers.mjs). The hub lists the black style of every verse.
  '/wallpapers': verseWallpapers.verses.map((v) => `${SITE}${v.images[0].file}`),
  ...Object.fromEntries(
    verseWallpapers.verses.map((v) => [`/wallpapers/${v.slug}`, v.images.map((i) => `${SITE}${i.file}`)])
  ),
};

// No Date-based lastmod: a URL without a known date gets no <lastmod> and a
// warning, so the file is deterministic and never claims "modified today".
const warnings = [];

function dateOnly(value) {
  const d = String(value || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
}

// hreflang in the sitemap: every URL of a page with live language twins lists all twins + x-default
// (src/data/i18n/routes.json). A page whose twins are held gets none, exactly like its HTML head.
function urlBlock(loc, lastmod, changefreq, priority, pageId = pageIdOfDefaultPath(loc)) {
  if (!lastmod) warnings.push(loc);
  const alternates = pageId ? sitemapAlternates(pageId) : '';
  const images = (IMAGES[loc] || [])
    .map((src) => `
    <image:image>
      <image:loc>${src}</image:loc>
    </image:image>`)
    .join('');
  return `  <url>
    <loc>${SITE}${loc}</loc>
${lastmod ? `    <lastmod>${lastmod}</lastmod>\n` : ''}    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${alternates}${images}
  </url>`;
}

const localized = localizedRoutes();
const LOCAL_PRIORITY = { home: '0.8', maker: '0.7', generator: '0.7', pillar: '0.6', post: '0.6' };

// /blog changes when a post is published or edited: use the newest published post date.
const newestPostDate = posts
  .map((p) => dateOnly(p.dateModified) || dateOnly(p.datePublished))
  .filter(Boolean)
  .sort()
  .pop();

const blocks = [
  ...STATIC_ROUTES.filter((r) => appPages.inGoogle || !isAppPage(r.path)).map((r) =>
    urlBlock(r.path, r.path === '/blog' ? newestPostDate : r.lastmod, r.changefreq, r.priority)
  ),
  ...verseWallpapers.verses.map((v) => urlBlock(`/wallpapers/${v.slug}`, '2026-12-19', 'monthly', '0.7')),
  ...PILLARS.map((p) => {
    const pillar = pillarsData[p] || {};
    const lastmod = dateOnly(pillar.dateModified) || dateOnly(pillar.datePublished);
    return urlBlock(`/${p}`, lastmod, 'monthly', '0.9');
  }),
  ...Object.values(comparisons).map((c) => {
    const lastmod = dateOnly(c.dateModified) || dateOnly(c.datePublished);
    return urlBlock(`/${c.slug}`, lastmod, 'monthly', '0.8');
  }),
  ...posts.map((p) => {
    const lastmod = dateOnly(p.dateModified) || dateOnly(p.datePublished);
    return urlBlock(`/blog/${p.slug}`, lastmod, 'monthly', '0.7');
  }),
  // Translated pages (live ones only), after all English URLs.
  ...localized.map((r) => urlBlock(r.path, dateOnly(r.lastmod), 'monthly', LOCAL_PRIORITY[r.type] ?? '0.6', r.id)),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"${localized.length > 0 ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>
${blocks.join('\n')}
</urlset>
`;

const out = join(root, 'public/sitemap.xml');
writeFileSync(out, xml);
for (const loc of warnings) console.warn(`WARNING: no known date for ${loc}; written without <lastmod>`);
console.log(`Sitemap written: ${out} (${STATIC_ROUTES.length} static + ${PILLARS.length} pillars + ${posts.length} posts + ${localized.length} translated)`);
