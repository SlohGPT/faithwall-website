# 89 — Verse wallpaper library and embeddable verse of the day (2026-12-19)

## Asked
The hub (Health check session) asked for two growth tactics FaithWall did not use yet. Same rules as entry 88. Merge when all checks pass.
1. A Google Images wallpaper library: `/wallpapers` plus one page per verse, with the KJV text, a short plain note, 2–3 styles at iPhone size, a maker link, an install card on an existing token, ImageObject schema, descriptive file names and alt text, and image sitemap entries. Top 20 verses from demand. Next ones queued at most 5 pages a week. Where a post already owns a verse, link to it.
2. An embeddable verse of the day: an "Add this to your website" box on `/bible-verse-of-the-day`, a light iframe with the credit "Daily verse by FaithWall" (nofollow link), no tracking, fixed height, lazy, and a how-to at `/bible-verse-of-the-day/embed`.

## Decided, and why
- **Strategy change recorded.** §10 item 4 said "never one page per image". The hub ordered a per-verse library, so §10 now names it as the one exception. §6 has a new `wallpaper-page` item type (local runs only, because the renderer needs `@napi-rs/canvas` and `sharp` outside package.json; at most 5 pages per item and per week).
- **20 verses, 15 pages.** The verses were picked by Keyword Planner bands (hub data, private) plus "<verse> wallpaper" autocomplete. Five of the 20 already have a post that owns the verse: Psalm 23, Philippians 4:13, Jeremiah 29:11, Isaiah 41:10, Psalm 91. They get a hub card that links to the post, not a page, so there is no second URL for the same query. That leaves 15 new pages: John 3:16, Joshua 1:9, Proverbs 3:5-6, Romans 8:28, Isaiah 40:31, 2 Timothy 1:7, Matthew 11:28, Psalm 46:10, 1 Peter 5:7, Philippians 4:6-7, Romans 12:2, 2 Corinthians 5:17, Isaiah 43:19, Romans 8:18, Ephesians 3:20.
- **Pages kept thin on purpose, but unique.** Each page has the verse, one note of 80–150 words on its context and on when people keep it on a phone, three downloads and links. The shared "how to set it" steps and the app paragraph sit only on the hub, because a first draft repeated them on every page and the duplicate check measured too much overlap. The Isaiah 43:19 note was rewritten because it echoed the New Year post.
- **Token `web-maker`** for the library: it is the gallery's token, and the downloads are the maker's output. No new token.
- **og:image** is the black style rendered once at 1290×2796, because page-checks fails an og:image under 1200 px wide. It is not offered as a download and not in the image sitemap.
- **Embed as a static file**, `public/embed/verse-of-the-day.html`, written by `scripts/build-verse-of-the-day.mjs` from the same list and the same day rule as the page. It makes no request after it loads: no fetch, fonts, cookies or analytics. `?theme=dark` gives a dark version. The iframe is lazy, 200 px tall and at most 480 px wide, so a slow faithwall.app never blocks or shifts the host page.
- **Framing.** `vercel.json` sent `X-Frame-Options: DENY` on every path. The site-wide rule now skips `/embed/`, and `/embed/*` gets its own headers: `frame-ancestors *`, a CSP that allows only its inline script and style, `X-Robots-Tag: noindex`, and a 1-hour cache. Every other page still refuses framing.
- **lint-facts** skips `dist/embed/`: the frame is not a site page, so it has no WebSite node, site chrome or app link.

## Built
Commit `ce59df3` (fast-forward to main):
- **Pages:** `src/pages/WallpaperHub.tsx`, `src/pages/VerseWallpaper.tsx`, `src/lib/verseWallpapers.ts`, `src/data/verseWallpapers.json`.
- **Scripts:** `scripts/build-verse-wallpapers.mjs` (it never deletes gallery files) and `scripts/verse-wallpaper-notes.mjs`.
- **Images:** 106 new files under `public/wallpapers/` (about 5 MB): 45 JPGs plus thumbnails, 15 og images, and a Psalm 91 thumbnail.
- **Embed:** `src/components/VerseEmbedBox.tsx`, `src/pages/VerseOfTheDayEmbed.tsx`, the box on `/bible-verse-of-the-day`, `public/embed/verse-of-the-day.html`, `vercel.json`.
- **Routes and maps:** `App.tsx`, `prerender.mjs`, `generate-sitemap.mjs` (image entries), `submit-indexnow.mjs`, `kw-config.json`.
- **Inbound links:** from the maker's related line and the gallery intro.
- **Queue:** p96, p97 and p98 (`wallpaper-page`, 5 verses each), not before 12-28, 01-04 and 01-11.

## Verified
- **Local build and gates:**
  - Build exit 0 (164 routes).
  - `npm run gates` exit 0: dedupe 0 FAIL, page-checks 0 FAIL, 37 WARN, which were there before.
  - lint-facts 0 FAIL 0 WARN; check-i18n 0; lint-i18n 0.
  - Typecheck shows the 5 baseline errors only.
  - `dedupe-check --check` on all 16 new pages: 0 FAIL.
- **Files:** gallery files byte for byte unchanged, sitemap parses with image entries, no NUL bytes.
- **Local screenshots:** the hub, John 3:16, the docs page and the box looked right.
- **Embed frame:** loaded locally with one request and no cookie, and showed the same verse as the page (Psalm 121:8 on 12-19).
- **Live, 2026-12-19:**
  - Vercel status for `ce59df3`: `success`.
  - These pages return 200 with their new titles: `/wallpapers`, `/wallpapers/john-3-16`, `/wallpapers/ephesians-3-20`, `/bible-verse-of-the-day/embed`.
  - `/bible-verse-of-the-day` shows the "Add this to your website" box.
  - `/random-bible-verse` still returns 200 with its title unchanged.
  - `/embed/verse-of-the-day.html` sends `frame-ancestors *` and `X-Robots-Tag: noindex`, and no X-Frame-Options; `/` still sends DENY.
  - A test page on another origin framed the live embed, and it showed the day's verse with the credit line.
  - The wallpaper JPGs are served (image/jpeg), and the live sitemap has 84 `image:loc` entries.
  - Headless Chrome: 0 console errors on the four new or changed pages.
  - IndexNow: 19 changed URLs, 200 OK. I did not run `--all`: the only "site-wide" files were new components and routes, which do not change other pages.

## Open
- Read in 2–4 weeks: Google Images impressions for the 15 pages (hub data), `web-maker` taps, and any embeds found by referrer or a search for the credit line.
- p96 to p98 run on local autopilot days only.
