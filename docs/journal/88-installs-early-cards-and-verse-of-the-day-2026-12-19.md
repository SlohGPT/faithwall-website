# 88 — Install path on the top pages, and a verse-of-the-day tool, 2026-12-19

Session type: side session started by the hub session on 12-19 (the hub decided that the fastest levers for installs are converting the visits we already get and free web tools). Karol's standing word for this work: "you're the boss". Decide from evidence, ask nothing, record every decision. The repo is public, so this entry has no Search Console, App Store Connect or RevenueCat numbers; those are in the SEO hub's journal 25 (12-19 turn) and in the private folder.

## What was asked

1. Get more App Store installs from faithwall.app without waiting for Google: on the top pages by clicks and impressions, check how a visitor gets from the answer to the App Store, and fix it with the existing install components and the fixed `ct` tokens only.
2. Build one or two small free tools that people search for, each passing the duplicate check, as fast static pages with a clear install path.

## What was found

- **Top pages (Search Console, last 28 days to 12-11):** `/random-bible-verse` far ahead, then `/blog/best-free-bible-app-iphone`, `/daily-scripture-lock-screen`, `/bible-verse-wallpaper-maker`, `/`, `/best-bible-verse-lock-screen-apps`, then a group of wallpaper, prayer-app and lock-screen posts.
- **Installs per surface (App Store Connect Campaigns, 30 days to 12-06, read in the ASO hub's journal 10):** the home hero is the best surface, then the blog sticky bar and the pillar. The tool tokens (`web-random`, `web-maker`) and the in-article cards (`web-blog-mid`, `web-blog-end`) all stay under Apple's display floor, even though the two tools get most of the site's clicks. So most visits arrive where the install path is weakest.
- **Where the first install card sat:** on the top posts the in-article card came 26 to 56 % of the way down the article, 500 to 1,600 words in, because of the 11-16 placement rule (third H2 or later, 30 % of the text above it). `/best-bible-verse-lock-screen-apps`, the money comparison, had no install card in the article at all, only the closing block.
- **Above the fold on phones:** the H1, the summary and the cover fill the first screen. On iPhone Safari the Smart App Banner is the install point there; the sticky bar comes after one screen. Nothing to add above the fold.
- **Wording:** the pillar `/daily-scripture-lock-screen` and the lock-screen apps comparison closed with "Get FaithWall on the App Store", which says nothing about the page. Two posts had the same problem (one also promised a setup time).
- **Tool demand (keyword bank, December demand brief, bands only):** "verse of the day" searches ("bible scripture of the day", "king james verse of the day", "daily verse king james version") sit in the largest bands and no page of ours targets them. The "verses by feeling" family also scores high, but queue item p86 is a post in that cluster, so a tool there would compete with it. Widget and wallpaper families are app jobs, not web tools.

## What was decided, and why

1. **The mid card moves up to right after the first answer** on English posts and pillars: in front of the first H2, after the Quick Answer and the intro. It is a compact version of the install card, and its pitch line is the page's own CTA title, so it speaks to the page's topic. If the section before the first H2 is an image or a CTA block is close, the old rule applies. Still one mid card per page and the same token (`web-blog-mid`, `web-pillar`), so the before/after read is one token over time. The end card and the sticky bar are unchanged.
2. **Translated pages keep the old placement.** The brief says language pages get fixes only, and this is a layout change.
3. **The compare pages get the same compact card right after the Quick Answer** (after the lead question on the lock-screen apps page), token `web-cmp`, pitch from the page's CTA title.
4. **Topic-matched CTA titles** on the pillar `/daily-scripture-lock-screen`, the lock-screen apps comparison and two posts (`/blog/bible-verse-lock-screen-iphone`, `/blog/daily-scripture-wallpaper-iphone`). They feed both the new early card and the end card.
5. **One new tool, `/bible-verse-of-the-day`** (KJV, the same verse for everyone on a date, changes at local midnight; copy button, "make it a wallpaper" into the maker, the past six days, a lock-screen preview, a how-to with the app's true facts, an FAQ). One tool, not two, because only this family had clear demand and no clash with a queued item. Its cards use `web-random`: the brief forbids new tokens, and this is the second verse tool, so from now on `web-random` reads as "the verse tools" (random verse plus verse of the day).
6. **`/random-bible-verse` was not touched** (escalated drop watch). Its built HTML is byte-identical to main's apart from asset names. The new page avoids "random" and "generator" in its title, H1 and meta, links to the random page once, and gets no link back from it. No nav or footer change, because that would change every page, the generator included.
7. **Not changed:** the home page (its hero is already the best surface) and the wallpaper maker's install path (the card already comes right after the save, which is the moment of value). The maker got one English-only link to the new tool.
8. **Index governor:** it allowed no new post today, but it paces `/blog/` posts. One tool URL is a different page type, and the hub decided tools are a lever, so it ships today.

## What was built

- `src/components/BlogRenderer.tsx`: `answerCardIndex()` places the English mid card in front of the first H2, falling back to the old `midCardIndex()`.
- `src/components/AppNudge.tsx`: a `compact` option for the install card (less padding, smaller icon).
- `src/components/CompareView.tsx`: the early install card after the first answer.
- `src/data/pillars.json`, `src/data/comparisons.json` and two post files: CTA titles (field-scoped edits).
- New tool: `src/pages/VerseOfTheDay.tsx` and `src/data/verseOfTheDay.json`, written by `scripts/build-verse-of-the-day.mjs`. The script holds 160 references and reads every verse's text from `public/bible/kjv`, never typed. Verses are 28 words or fewer, in a fixed seeded shuffle so days don't walk through one book. Registered in `src/App.tsx`, `scripts/prerender.mjs`, `scripts/generate-sitemap.mjs`, `scripts/submit-indexnow.mjs` and `src/data/kw-config.json` (tool pages). Inbound links: the maker's English related-links line and one sentence in `/blog/verse-of-the-day-lock-screen-iphone`.
- `SEO-STRATEGY.md` §11 Placement: the new mid-card rule.
- Private `annotations.csv`: one row for the template change (posts, pillars, compare pages) and one for the new URL.

## How it was verified

- `npm run build`: exit 0, 147 of 147 prerendered (one more than main), check-i18n clean.
- `npm run gates`: exit 0. dedupe-check 0 FAIL, so the new page is not a duplicate of the verse-of-the-day post or the generator. page-checks 0 FAIL; its honest-dates WARNs come from the moved card and the one-line CTA and link edits, with no dateModified bump on purpose (a template or link-only change, as the autopilot does).
- `node scripts/lint-facts.mjs --diff origin/main --worktree --dist`: exit 0, 0 FAIL, 0 WARN. `node scripts/check-i18n.mjs`: exit 0. `lint-i18n`: 0 hits. Typecheck: the known 5 `entry-server.tsx` lines only.
- Measured in `dist/`: the first in-article card now sits 8 to 24 % of the way into the top posts and the pillar, and the lock-screen apps comparison has one. A translated post kept the old placement.
- Phone-size screenshots (390 px, headless Chrome) of the early card on `/blog/best-free-bible-app-iphone` and of the new page: card, verse card, buttons and the week list render correctly.
- React hydration warnings (#418/#423) show under local `vite preview` for main's own build as well, and not on the live site, so they are a local-preview artifact. The live check after deploy is in the next section.

## What to measure (2 to 4 weeks, App Store Connect → Campaigns, monthly read)

- `web-blog-mid` and `web-pillar`: do they clear Apple's display floor now that the card comes after the first answer? Compare with the 30 days to 12-06. `web-blog-sticky` should not fall by the same amount (a card earlier in the text might only move taps from the sticky bar).
- `web-cmp`: the comparison pages now have a card after the first answer.
- `web-random`: the random verse page plus the new verse-of-the-day page.
- Search Console: whether `/bible-verse-of-the-day` gets impressions on verse-of-the-day queries, and that `/random-bible-verse` is not hurt (the drop watch reads from 2027-01-01).

## Still open

- If the early card lifts `web-blog-mid`, consider the same for translated pages later (a fix-level change, with a note in the languages handover).
- The new page is English only. A translated twin would be new language pages, which the brief rules out for now.
