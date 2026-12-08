# Languages: hand-over (FaithWall is the canonical builder)

Written 2026-12-07 by the FaithWall language-layer session (journal entry 74). For the SEO hub and for the
sessions that port this layer to NoteWall and QuranWall. Public repo: no Search Console, Bing or App Store
numbers here, and sha256 values are shortened to 12 characters.

## 0. Hand-over in short (2026-12-08, the builder session stops here)

- **Live:** nine languages, 80 language pages: the home page, the Bible verse wallpaper maker and five guides
  in each; the New Year verses post in eight (no Italian); the Christmas verses post in nine. 144 pages in all.
  Every language page shows Apple's own App Store badge of its language. Details: section 1.
- **Held:** the nine twins of the random Bible verse generator, built and reviewed, behind the drop watch on
  `/random-bible-verse`. To switch them on: delete one line in `routes.json` (section 7). The hub decides after
  the watch closes (2026-12-15 at the latest).
- **Stop rule (hub decision 2026-12-07, Karol's order):** no more translated posts and no new language pages.
  A language gets more only when the hub's monthly read shows it brings buyers: 20 US-equivalent clicks in 28
  days, or 5 installs on its campaign tokens. Nothing that is live is removed, ever. Full decision: hub
  `reports/who-pays/2026-12.md`.
- **The switch (2026-12-08):** `src/data/i18n/languages.json`, `translations.maxPerDayAllLanguages`. 0 = closed:
  the governor then prints `allowed=0` for every language, so no run may build a translated page or post. It
  is 0 now. To open, the hub sets the number back (it was 9) when its monthly read shows a language passed
  the gate. `maxPerDayPerLanguage` stays 1.
- **Prompt lines added:** section 6 (all tagged `[LANG-2026-12-07]` in the six FaithWall task prompts). The
  autopilot builds a translated post only from a queue item ("translation batch"). No such item is queued, and
  only the refresh's LANGUAGES step (the hub's guide `languages-refresh-step.md`) would queue one, so the gate
  above belongs in that guide. Nothing in the prompts starts a translation by itself.
- **Stays English on purpose:** list in section 2, "Fully localized".

## 1. What is live

- English stays at the root. Nine languages live under `/<lang>/…`: `es`, `pt` (Brazil), `fr`, `de`, `it`, `ru`,
  `zh-hans`, `pl`, `ko`.
- Wave 1 pages in each language: home page, Bible verse wallpaper maker, five guide pages (pillars).
- **Held:** the random Bible verse generator in the nine languages. It is built, translated and reviewed, but
  not routed, not in the sitemap and not linked, because of the drop watch on the English `/random-bible-verse`
  (section 7).
- **Wave 2, first translated post (2026-12-07, commit `cae48f4`):** the New Year verses post
  (`/blog/new-year-bible-verses-lock-screen`) in eight languages under `/<lang>/blog/…`: es, pt, fr, de, ru,
  zh-hans, pl, ko. No Italian version: the Italian brief shows no New Year phrase. The site now builds 135 pages.
  How to add the next post: section 2, "A translated post". What is next: section 9, point 3.
- **Second translated post (2026-12-08, commit `b99a975`):** the Christmas verses post
  (`/blog/christmas-bible-verse-lock-screen-iphone`) in all nine languages, Italian's first post. 12 verses per
  language from its own Bible. The site now builds 144 pages. It is the last translated post for now (section 0).
- **Fully localized (2026-12-07, commit `c831688`):** every language page shows Apple's own localized App Store
  badge; German button words fixed. Section 2, "Fully localized".
- Live since 2026-12-07 21:13 CET, merge commit `bda2d62`. Checked on the live site: 127 pages, hreflang two-way
  on all 70 pages that have twins, sitemap 127 URLs with 770 alternates, `/random-bible-verse` unchanged.
- Build: 127 pages plus the 404 page (64 before). `npm run build` takes 8 to 12 seconds on the Mac (4.5 s
  before); the Vercel deployment took 22 seconds, the same half minute as before. All pages are static files.

## 2. How the layer works

Everything a site decides is data in `src/data/i18n/`. No engine and no component holds a language list.

| File | What it holds |
|---|---|
| `languages.json` | The site's languages: `code` (folder name and token suffix), `path` (URL prefix), `hreflang`, `htmlLang`, `ogLocale`, `name`, `wordSplit` (`space` or `segmenter`), `status` (`live` or `held`), and the daily caps for translated posts. |
| `routes.json` | Page id → URL per language, page `type` (`home`, `maker`, `generator`, `pillar`), campaign token `ct`, `held` (whole page held in every translated language), `heldLangs`, `lastmod`, `lastmodByLang`. |
| `site.json` | Per language: App Store storefront (`store.url`, `store.name`), the Bible the app ships (`bible.id`, `label`, `name`, `credit`) and how the language writes numbers (`number.group`, `decimal`, `groupFrom`: "1.000+" and "4,6" in German, "1000+" in Spanish, Polish and Russian). |
| `ppid.json` | Optional custom product page id per language or per page. Empty today. Never invent a value: it comes from the ASO session. |
| `bible-books.json` | Book names per language, for verse references. |
| `bible-fixes.json` | Listed corrections of plain typos in a Bible's data (`bible`, `at`, `from`, `to`, `why`). The verse script applies them when it reads a verse (every occurrence in that verse) and stops when a fix no longer matches. 44 today (open point 9.13). |
| `price-words.json` | Word lists of the no-price rule per language. |
| `untranslated-allow.json` | Sentences the page checks may find in English on a translated page (brand lines). |
| `en/<name>.json` | English text of the templates: `ui`, `article`, `home`, `wallpaper-maker`, `random-verse`, `random-verses`. |
| `<lang>/<name>.json` | The same files in a language, plus `pillar-<page id>.json` per guide page. |

Text file rules (checked by `scripts/check-i18n.mjs`, which runs first in `npm run build`):
- Same keys and list lengths as the English file. Every string is text. Keys that start with `$` are not text and
  stay as in English, except `$note` (free), `$native` (a verse's place in that language's Bible) and keys that
  start with `$hidden` (a per-language list of ids to hide, for example a lettering font without CJK glyphs).
- `{placeholders}` and `[[link targets]]` equal the English ones. `{bibleName}` and `{bibleLabel}` count as one.
- Inline markup: `[[page-id|text]]` (a link to that page in the same language; plain text while the page is held),
  `[[/path|text]]`, `[[https://…|text]]`, `**bold**`, `*italic*`.
- Verse objects `{ "$v": "book:chapter:verse", "ref", "text" }` (KJV numbering, book 1-66). `ref` and `text` are
  written by `scripts/i18n-verses.mjs fill` from the Bible the app ships; nobody types a verse.
- Guide pages are written per country (own section list), so they are checked by shape, not key by key.

Runtime (`src/i18n/`): `langs.ts` and `routes.ts` read the data files; `LangContext.tsx` gives a page its
language, its text (`useCopy`), its twins and its App Store link; `bundles.ts` loads one small chunk per language
and file; `Rich.tsx` renders the inline markup; `format.ts` fills placeholders. `src/pages/Localized.tsx` is the
route of every translated page. English components read the English files directly, so the English bundle does
not carry other languages.

Build:
- `scripts/prerender.mjs` renders every live translated route, sets `<html lang>`, `og:locale` and the Smart App
  Banner token per language, and writes the hreflang set (every live twin plus `x-default` = English) into the
  head of every page that has a live twin. A page with no live twin gets nothing. A listed route that renders
  the 404 page fails the build.
- `scripts/generate-sitemap.mjs` lists the translated URLs with the same alternates as `xhtml:link`.
- English pages that have live twins also show the language links in the footer (`LanguageSwitcher.tsx`). That
  is what makes the translated pages reachable from the English site for the link graph.

**A translated post** (page type `post`, since `cae48f4`). It reuses the guide template, so no new CSS:

1. `routes.json`: an entry with the English post's slug as id, `"type": "post"`, `"guide": "<pillar id>"` (the
   guide the post belongs to), `"ct": "web-blog-body"`, `lastmod`, and `paths` with the English URL plus one path
   per language under `/<lang>/blog/`. Leave a language out when its brief shows no demand for the topic.
2. `src/data/i18n/<code>/post-<id>.json`: the guide file format (`title`, `intro`, `metaTitle`,
   `metaDescription`, `howToName` when it has steps, `sections`). First section: a `callout` with the quick
   answer (60 words at most; `dedupe-check` reads it). Verses only as verse sections with `$v`, then
   `node scripts/i18n-verses.mjs fill`. Links to other pages as `[[page-id|text]]`. No price words (`lint-i18n`
   reads `post-*.json` too).
3. `ui.json` in all ten languages: `links.<id>` = the short name used in link lists and breadcrumbs.
4. What the template does by itself: breadcrumb home > guide > post (visible and in the schema), the guide's
   name as the kicker, no header figure, tokens `web-blog-mid-<code>` and `web-blog-end-<code>`, the sticky bar
   `web-blog-sticky-<code>`; the language's guide lists the post under "More from FaithWall"; a post page lists
   the guides and only the posts of its own guide. The English post gets the hreflang lines and the footer
   language row, nothing else (write an `annotations.csv` row for it).
5. `check-i18n` fails a post with no `guide`, a path outside `/<lang>/blog/`, a missing file or a missing
   `ui.links` name.
6. Every text gets a second read by a fresh reader who does not see the English source. Check each product
   claim against `facts.json`, `site.json` or the app code before it goes in, not after. Check claims about the
   verses too ("the shortest of the twelve"): they can be true in one Bible and false in another.
7. A new post must not reuse the outline, the steps list or sentences of an earlier post of the same language.
   `dedupe-check` compares the translated posts of one language with each other (copied run of 49 words,
   shared text 0.15, outline 0.63) and fails the build. Give the post its own outline and link to the guide for
   the setup steps. The Christmas post failed 32 times before it had its own.
8. One translated post per language per UTC day (`node scripts/index-governor.mjs --languages` must say
   allowed 1). `page-checks` fails a `lastmod` in the future, so a post dated tomorrow is merged after 01:00 CET.

**Fully localized** (since `c831688`). A language page must show nothing English that a reader would take for
untranslated text. The hub's standard and audit script are in its shared notes
(`fully-localized-standard-2026-12-07.md`, `nw-english-leftovers-audit.py`).

- App Store badge: Apple's own localized artwork per language, `public/badges/app-store/<code>.svg`, byte for
  byte as Apple's badge service serves it (`tools.applemediaservices.com/api/badges/download-on-the-app-store/white/<locale>`,
  locales es-es, pt-br, fr-fr, de-de, it-it, ru-ru, zh-cn, pl-pl, ko-kr). Never redraw or edit a badge.
  `site.json` lists each as `store.badge` with the file's viewBox (`width`, `height`); `AppStoreButton.tsx` and
  `StickyInstallBar.tsx` scale by height and take the width from the viewBox. Widths at height 40: es, pt, de,
  it, ru, pl 119.66 (as English); fr 126.52; zh-hans 108.85; ko 129.70. Only the white badge is in the repo:
  language pages use no black one (open point 31).
- Stays English on purpose: the names FaithWall, karchi., TikTok, Instagram, Android, iPhone, iOS, App Store;
  each language's own name in the footer language row; Apple app names in the home page mockup (Mail; "Health"
  in German); words that are the language's own (Widget; French Guides, Contact, Photos, Notes, Messages, Style,
  Important; Italian Home; German Text, Gold; Polish Psalm); the legal pages (not translated); `og:image`; the
  English date inside the lock-screen figure (open point 21).
- The sticky install bar holds the badge beside one short line. A wider badge leaves less room: keep
  `stickyBar.line` short (the Korean line lost one character for this) and look at it on a 375 px screen.

App Store links: on a translated page the link goes to that language's storefront with the page's campaign token
plus the language code. No new base tokens. New tokens that now exist, for each language code
(`es`, `pt`, `fr`, `de`, `it`, `ru`, `zh-hans`, `pl`, `ko`):

`web-home-hero-<code>`, `web-site-<code>`, `web-pillar-<code>`, `web-maker-<code>`, `web-random-<code>` (held
with the generator), `web-smart-banner-<code>`, and, once posts are translated, `web-blog-body-<code>`,
`web-blog-mid-<code>`, `web-blog-end-<code>`, `web-blog-sticky-<code>`, `web-cmp-<code>`.
The longest is 24 characters (limit 30). `scripts/lint-facts.mjs --dist` fails any other token, a token without
the suffix on a translated page, and a suffix on an English page. The desktop QR hand-off keeps `web-handoff`
in every language (open point 9.4).

## 3. Engines: versions and sha256

Shared engines: copy byte for byte and check the sha256 (first 12 characters here; the SEO hub keeps the full
values). `scripts/seo-lang.mjs` must sit next to the engines that import it.

| Engine | File | Version | sha256 (first 12) | What changed |
|---|---|---|---|---|
| Language helpers | `scripts/seo-lang.mjs` | 1.0.0 | `50a497113189` | New. Reads `languages.json`, finds the language of a path, splits words (`Intl.Segmenter` for zh, ja, th), folds, stems and knows the stopwords of each language. |
| Index governor | `scripts/index-governor.mjs` | 1.1.0 | `76b94ecd6495` | The main verdict counts English posts only. Each other language gets its own tier and number. `--now` without `--gsc-dir` is a preview and writes nothing (the 1.0.1 fix). |
| Duplicate check | `scripts/dedupe-check.mjs` | 1.1.0 | `d62ff3d04bfc` | A post is compared only with posts of its own language, never with its hreflang twins. |
| Page checks | `scripts/page-checks.mjs` | 1.1.0 | `f4f58ef959ea` | New checks: `html-lang`, `hreflang` (complete, two-way, `x-default` = English), `untranslated` (English left on a translated page). |
| Keyword research | `scripts/keyword-research.mjs` | 1.3.0 | `996ed0e0a7ee` | Clusters only inside one language. Markets and seeds take `lang`. New flag `--lang <code>`. |
| No-price rule for translations | `scripts/lint-i18n.mjs` | 1.0.1 | `3c2b2cdbdde1` | New. Reads `price-words.json`. The site's facts lint calls it. 1.0.1 (`cae48f4`) also reads `post-*.json`. |
| Link graph | `scripts/link-graph.mjs` | 1.1.0 | `9772194f53db` | Not changed. |

- Tests: `npm run test:engines` (140 tests). The keyword engine also has `node scripts/keyword-research.mjs check --self-test` (108 cases).
- New flags: governor `--languages`, `--languages-file`; duplicate check `--languages-file`; page checks
  `--languages-file`, `--untranslated-allow`; keyword engine `--lang`.
- With no `languages.json` every engine behaves as its last English-only version (checked on the last main
  build: same output apart from the version strings and the new empty language fields).
- Details per engine: `docs/seo-engines/README.md`, section Languages.

Site scripts (not shared engines, port by adapting): `scripts/prerender.mjs`, `scripts/generate-sitemap.mjs`,
`scripts/i18n-lib.mjs` (holds the site address), `scripts/check-i18n.mjs` (knows this site's guide page format),
`scripts/i18n-verses.mjs` (reads this app's Bibles) and `scripts/lint-facts.mjs` (FaithWall rules; the language
part is the token check, the app node per language home page and the call to `lint-i18n`).

## 4. Rules a translated page must pass

1. `node scripts/check-i18n.mjs` (part of the build): files complete and well-formed.
2. `node scripts/i18n-verses.mjs check`: every verse is word for word the app's Bible.
3. `node scripts/lint-facts.mjs --i18n` (also inside `--all` and `--diff`): the no-price rule in every language.
   A "free" or price word may appear in a translated string only where the English string has one; guide pages
   may carry one only in a sentence about another app. "Free to download" therefore exists only at the download
   points the English text has (buttons, cards, hero, final CTA).
4. `node scripts/lint-facts.mjs --dist`: tokens, one app schema node per language home page (`inLanguage`, the
   language's store link, the iOS minimum).
5. `npm run gates`: duplicate check and page checks, per language (hreflang pairs complete and two-way, `lang`
   matches, no English left in a translated body).
6. A second, independent read of each language's tool pages and home page (a fresh agent that translates the
   text back without seeing the English) before the first publish and after any large rewrite. This read is
   also what holds the product facts in a translation: the English fact patterns of `lint-facts.mjs` cannot read
   other languages and skip `src/data/i18n/<lang>/` (they hit French "rotation" by accident before).

Moving English template text into `src/data/i18n/en/*.json` makes old sentences look new to `lint-facts --diff`.
A soft rule now keeps a sentence as a WARN when the whole sentence is already in the base tree ("moved text");
a new sentence still fails.

## 5. Port steps for NoteWall and QuranWall

**Standing rule (Karol, 2026-12-07): nothing that exists in a language is ever removed.** His words: "Don't
remove any translations from now on from any apps. Keep everything like it is." It holds for the sites too.
Once a translated page or a language is live, no task and no port deletes it, unroutes it or switches the
language off. A weak page is fixed, or held back from the index (`noindex`) while it is fixed. A licence or
credit gap is fixed by adding the credit. A port only adds.

1. Copy the shared engines byte for byte and check the sha256 values of section 3.
2. Copy `src/i18n/`, `src/pages/Localized.tsx`, `src/components/LanguageSwitcher.tsx`, `scripts/i18n-lib.mjs`
   and adapt the site address. (NoteWall is Next.js: keep the data contract and the checks, rebuild the routing
   with its own static routes; the engines only read `dist`-like HTML and the data files.)
3. Write the site's own `languages.json`, `routes.json`, `site.json` (storefront per language from the public
   App Store lookup; for QuranWall the text edition per language and its credit line) and `price-words.json`
   (`brand`, `otherApps`). Leave `ppid.json` empty.
4. Move template text into `en/<name>.json` one page at a time. After each move, build with every language held
   and compare the English pages with the last build byte for byte. Three things change English bytes without
   anyone noticing: a new element around English markup shifts React `useId` values; JSX text split around a
   placeholder adds `<!-- -->` markers (use the `parts()` helper); and a new CSS class anywhere changes the inlined
   CSS of every page (use classes the English pages already have, or an inline style).
5. Extend the site's facts lint: campaign token plus language suffix, one app node per language home page, call
   `lintI18n`.
6. Translate per country from the brief in the FaithWall session notes (facts first, then search wording from
   Google autocomplete per country and the App Store listing in that language), then run the independent read.
7. Publish with a held switch for anything under a watch or a control group, write the annotation row, check
   hreflang two-way on the live pages.

## 6. Prompt changes the scheduled tasks need

**Done on 2026-12-07 (journal 74, part 2, unit 2):** every point below is in the six FaithWall prompt files (three
tasks, two copies each) as insert-only lines tagged `[LANG-2026-12-07]`, together with the hub's LANGUAGES step.
Undo = delete the tagged lines. The cloud routine's prompt is unchanged. A sister site needs the same lines in its
own prompts when its layer is live; take the text from journal 74 and change the folder and site names.

- **Autopilot (08:00) and merge gate (10:00):** the build now starts with `check-i18n`; a failure there is a
  language file problem, not a code fault. Add to the gate list: `node scripts/i18n-verses.mjs check` (needs the
  Bible cache in `~/.claude/faithwall-gsc/bibles`; skip with a note when the cache is missing) and note that
  `npm run lint:facts` now includes the language rule.
- **Index governor call:** pass the language data so translated twins use their own budget
  (`node scripts/index-governor.mjs --languages`: one more line per language,
  `governor: lang=<code> tier=<tier> allowed=<n>`). A translated twin never counts against new English posts.
  Without the flag a language is judged from the cache only and gets `young`/0 when anything is missing.
- **Facts block in both autopilot skills:** add that translated pages exist, that a change to an English
  template text file (`src/data/i18n/en/*.json`) must be mirrored in nine language files in the same branch, and
  that verse text in a translated file is never typed.
- **Monday refresh (09:00):** read Search Console per language folder (`/es/` …) as its own group; never mix
  translated pages into the English control-group read-out.
- **Never remove (standing rule, Karol 2026-12-07):** add to the autopilot, the merge gate and the refresh that
  no run deletes, unroutes or switches off a translated page or a language that is live. A weak translated page
  is fixed or set to `noindex`; a licence or credit gap is fixed by adding the credit. The text they read in the
  repo already says so (`SEO-STRATEGY.md`, the Languages block).
- **Hold rule:** `/random-bible-verse` twins stay held until the drop watch closes as recovered (section 7).
- **IndexNow:** after a language launch run `npm run indexnow -- --all` once.

## 7. Held behind the drop watch

The watch on the English `/random-bible-verse` (state file `~/.claude/seo-drop-watch/state.json`, re-check
2026-12-09, deadline 2026-12-15) forbids any change to that page, its head included. So:

- `routes.json`: the page `random-verse` has `"held": "drop-watch"`. Its nine twins are not built, not in the
  sitemap, not linked (links to it render as plain text), and the English page has no hreflang and no language
  links. Verified in the build: the English page is byte for byte the page of the last main build.
- **To release** (only after the watch closes as recovered): delete the `held` line of `random-verse` in
  `routes.json`, set its `lastmod` to that day, build, run the checks of section 4, compare the English pages
  again, add an annotation row, run IndexNow for the ten URLs. The header comment in `src/pages/WallpaperMaker.tsx`
  that keeps the unused CSS class `.shrink` alive can be deleted in the same change.
- If the watch escalates, the rollback of `1ab1f84` goes through the FaithWall queue first; the twins stay held.
- While the watch runs, any change to a shared component or to CSS classes changes the watched page (the site
  CSS is inlined in every page). Compare before every merge.

## 8. Decisions made in this build

- Slugs: ASCII only. Latin-script languages get localized slugs built from the phrase people search (section
  10), Russian is transliterated, Chinese and Korean keep the English slugs.
- Numbers follow the language (`site.json` → `number`), written by one small helper without `Intl`, so the
  server and every browser print the same text. English pages keep their own formatting untouched.
- The translated generator draws from the same 100 verses in 10 themes as the English "By topic" list, in the
  Bible the app ships for that language. It has no whole-Bible and no chapter mode.
- Bible per language: the app's own (BibleModels.swift). Spanish is labelled RV1909, never RVR. The Portuguese
  Bíblia Livre carries its Creative Commons credit line on the page.
- Translated guide pages are written from the product facts, not from the English guide text, which still has
  older lines (open point 9.7).

## 9. Open points

1. **Release the nine generator twins** after the drop watch closes as recovered. Steps in section 7.
2. **The translated generator has no whole-Bible and no chapter mode.** It needs each language's Bible as a
   site data file (the English page loads the KJV that way). Decide after the first read-out per language.
3. **Two posts are translated (New Year verses in eight languages, Christmas verses in nine). No more for now.**
   Hub decision 2026-12-07 (Karol's order): no more translated posts and no new language pages until a language
   passes the hub's monthly read: 20 US-equivalent clicks in 28 days, or 5 installs on its campaign tokens
   (hub `reports/who-pays/2026-12.md`). Nothing live is removed. When a language passes: the recipe is section
   2, the governor gives it one translated post per day, and the order from the briefs is encouraging verses
   first, then the posts that language's Search Console folder shows first; compare pages (`vs-*`) last; legal
   pages are not translated. The autopilot builds a translated post only from a queued translation batch.
4. **The desktop QR hand-off keeps `web-handoff` in every language.** A token per language there needs a
   decision first: the QR image is built from the base token.
5. **Chinese and Korean slugs are English.** Revisit when those two folders have search data. A slug change
   after launch needs a 308 and new hreflang pairs.
6. **The rating line on a translated page shows the US App Store rating** and says so ("4,6 im US App Store").
   A rating per storefront needs `check-facts` per storefront first.
7. **The English guide pages still hold older lines** that break today's product facts ("daily-rotating
   widget", Focus modes that switch the wallpaper, "prayer widget", "60 seconds"). English bodies were not
   touched here (control-group hold). The translated guides were written from the facts. For the p78 sweep.
8. **Engine limits are calibrated on English.** The duplicate check's four limits and the page checks'
   `untranslated` test (it only knows English as the foreign language) will need a look after the first translated
   posts, mostly for Chinese and Korean. Today they only WARN on new or changed posts.
9. **Link graph: one WARN per language home page** ("no BreadcrumbList (non-home)"), because engine 1.1.0 does
   not know `/es` is a home page. Left as it is: the engine is shared by sha256. A 1.2.0 can read `languages.json`.
10. **Keyword engine markets.** The engine's daily autocomplete cap is hard (15 requests). Nine new markets at
    one request each would cut the US market from 15 to 6 a day. Not done. For this launch the wording came
    from the hub's one-off read per country (section 10). If Karol wants daily reads per country, raise the cap
    in the engine first (a new engine version for all sites), then add markets with `lang` to the site's config.
11. **`ppid.json` is empty.** Product page ids come only from the ASO session's register (ASO repo, journal 10).
    Never link to a page id that is not in that register.
12. **`status: "held"` in `languages.json` is for a language that is not live yet** (the build, the sitemap,
    hreflang and the engines then ignore it). Under the standing rule of section 5 it is never used on a live
    language. If a live language reads badly in Search Console, fix its pages or set single pages to `noindex`.
13. **Slips in the app's Bible data** (for the app's owner: the app's own data still has them).
    - Corrected on the site through `bible-fixes.json` (44 listed corrections, each with its reason; a plain typo
      only, never wording): Portuguese 1 Chronicles 16:34, Proverbs 3:6, Psalm 34:18, John 14:27, 2 Cor 5:17,
      Psalm 32:8, Isaiah 43:2, Hebrews 11:6; Italian Psalm 34:18, Psalm 30:5, Lamentations 3:22; Korean Psalm
      121:7, Joshua 1:5; Chinese, in the 24 verses the site shows: the traditional 著 for 着 (10 verses), a
      box-drawing line where the text has a dash (5), corner quotation marks of the traditional edition (12).
      The three Chinese points are the typography of the whole digitized Bible, not slips of single verses: the
      app shows them in every such verse.
    - Not corrected, check a printed copy first: Korean Deuteronomy 31:6 ("너는" where the print likely has
      "너희는"); Russian verses with a hyphen for a dash, straight quotation marks and lowercase starts.
    - Verse borders: Korean Psalm 92:1 carries verses 1-3 and Psalm 16:11 lacks a clause, Chinese Psalm 92:1 is
      split differently, German Philippians 4:13 carries the end of verse 12, French Exodus 15:2 keeps an
      editorial mark of the Darby edition.
    - Polish book names mix two styles ("I Tesaloniczan" next to "1 Jana").
    - The Korean Bible is named 개역성경, as in the app; many readers know that edition as 개역한글.
14. **Apple's menu names** in the translated guides (Settings, Focus, Shortcuts, widget gallery) were written
    from knowledge of each language's iOS. Worth one look on a device per language.
15. **The App Store title is English in the Spanish and Polish storefronts** ("Bible Verse Lock Screen"). The
    pages quote it as it is. An ASO point, not a site point.
16. **While the drop watch runs, no new CSS class anywhere** (the site CSS is inlined in every page, the
    watched page included). Compare the English pages byte for byte before every merge.
17. **The home page tile "daily reminders"** was translated as the English has it; it is not in the fact list
    of `facts.json`. If the English line changes in the p78 sweep, change the nine files too.

18. **Numbers typed into translated text.** The wallpaper maker and two guides write "24 translations" and
    "15 Faith Wallpapers" as plain numbers, as the English pages do (the home page reads them from
    `facts.json`). When one of these facts changes, grep `src/data/i18n/` for the old number in every language.
19. **Eight verses per language are written inside plain list lines** of the lock-screen guide ("<reference> —
    <text>"), not as verse objects, so `i18n-verses.mjs check` does not see them. All 72 were compared with the
    Bibles by a one-off script on 2026-12-07 (0 differ). Next step: make them verse objects, or teach the check
    to read such lines.
20. **Search words that are still thin on a page** (second read, a keyword choice, not a fault): Spanish text
    says "computadora" (Latin America) and never "ordenador" (Spain); Korean pages write "iPhone" and say
    "아이폰" only twice; Chinese and Korean comparison guides now say 推荐 / 추천 in the title tag only.
21. **The lock-screen verse figure shows an English date on translated pages** ("Tuesday, March 10"). The text
    sits in the site CSS (`.lockfig-date::before` in `src/index.css`), and the CSS is inlined in every page, the
    watched `/random-bible-verse` too. Fix after the drop watch closes: move the date into the markup and
    translate it.
22. **No Italian New Year post.** The Italian brief has no New Year phrase. Add it when the Italian folder shows
    the demand; `ui.json` already holds the Italian link name. (Italian has the Christmas post since 12-08.)
23. **Translated posts have no cover image of their own.** They use the site card as `og:image` and show no
    cover. The cover engine makes English covers only (and v2 waits for Karol's OK).
24. **There is no blog index per language** (`/<lang>/blog`). A post is reached from its guide, from the other
    posts of that guide, from hreflang and from the sitemap. Build the index when a language has about five
    posts.
25. **"Below the clock" in the translated post** rests on the app code (`WallpaperRenderer.swift`, the verse
    starts right below the clock), not on `facts.json`. The English post also says "in your style"; the
    translations leave that out because no recorded fact backs it.
26. **Psalm numbers differ by Bible.** The post names the psalm as the language's own Bible counts it (fr, de:
    Psalm 65:12 and 51:12; ru: 64:12, 89:12, 50:12, 36:5, 31:8). The Polish text adds one line for readers of the
    Biblia Tysiąclecia, which counts two of the psalms one verse later.

27. **The app's Italian Bible has a wrong word in Isaiah 9:6.** The bundled Riveduta file says "un fanciullo ci
    è stato dato"; the Riveduta says "un figliuolo ci è stato dato". The site corrects it (`bible-fixes.json`).
    The app's data file needs the same fix by whoever owns the app repo.
28. **The fill script drops brackets that belong to the verse in the Chinese Union Version.**
    `scripts/i18n-verses.mjs` `clean()` removes every `（…）`, because most are editor notes. Matthew 1:23 is
    restored by a listed fix. Mark 5:41, John 1:38 and John 1:41 are cut the same way and are not used on any
    page yet. Before one of them is quoted: add a listed fix, or teach `clean()` to keep them.
29. **The Russian Synodal data writes the dash as a spaced hyphen** (" - "). 19 verse lines on live pages show
    it. It is the data's own form; changing it is a typography choice for all Russian verses at once.
30. **Small oddities that are faithful to the Bible data:** Polish Isaiah 9:6 ends with ";", German Matthew
    2,10 has no end mark, French Isaiah 9:1 (Darby) starts lower-case. Left as the data has them.
31. **No black localized badge in the repo.** `AppStoreButton` with `theme="dark"` shows the English black badge
    in every language. No language page uses it today. If one ever does, add Apple's black badges the same way.

## 10. Search words used (words only; the numbers stay in the hub's private folder)

Source: the SEO hub's read per country of 2026-12-07 (Google autocomplete and Keyword Planner). Only the words
are here. Skipped everywhere: phrases with a price word, another app's or church's brand, year-stamped phrases.

| Language | Generator page | Daily guide | Wallpaper maker | Left out on purpose |
|---|---|---|---|---|
| es | "versículo de la Biblia al azar" (medium; above "versículo bíblico aleatorio") | "versículo del día" (high) | "fondos de pantalla cristianos" (high) | "cajita de promesas": one FAQ answer only, it is mostly a printed product |
| pt | "versículo aleatório" (high) | "versículo do dia" (high) | "papel de parede com versículo" (low) | "caixinha de promessas" (high) is used as a comparison, not as the tool's name |
| fr | "verset biblique aléatoire" (medium; "au hasard" as the variant) | "verset du jour" (high) | "fond d'écran verset biblique" (low) | – |
| de | "Bibelvers ziehen" (high; "zufälliger Bibelvers" as the variant) | "Bibelvers des Tages" (high) | "christliche Hintergrundbilder" (medium) | "Tageslosung" is the Herrnhuter brand: one mention in an FAQ answer, never as our name |
| it | "versetto della Bibbia a caso" (medium) | "versetto del giorno" (medium) | "sfondi con versetti biblici" (low) | "vangelo del giorno" is the Catholic daily reading, not this page |
| ru | "случайный стих из Библии" (medium) | "стих дня из Библии" (low) | "христианские обои" (low) | – |
| zh-hans | "圣经金句" (medium), with "每日经文" and one "抽经文" (both low) | "每日经文" (low) | "圣经经文壁纸", "基督教壁纸" (both low) | nobody types "random verse" in Chinese |
| pl | "losuj cytat z Biblii" (high; Poles say "cytat z Biblii", not "werset") | "słowo na dziś" (high) | "tapety chrześcijańskie na telefon" (low) | – |
| ko | "말씀 뽑기" (medium; "새해 말씀 뽑기" is a New Year custom, in season now) | "오늘의 말씀" (medium) | "성경 구절 배경화면", "말씀 배경화면" (both low) | – |

A "verse of the day" phrase names the topic of the daily guide only. Every daily guide says in its first
paragraph that the user chooses the verse and that nothing changes by itself. Widget phrases are searched too
little in every language: no page was built on them.
