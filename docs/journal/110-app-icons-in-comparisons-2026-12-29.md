# 110 — App icons in comparison and list articles (2026-12-29)

Session type: one helper session on branch `site/app-logos`, its own worktree beside the main folder. Built, looked at by the session that sent it, two fixes, then merged and published. The hero, the home page and the rating files were not touched.

## What was asked

Karol: "in blogs like this don't be afraid to use logos, no? Either both or just for FaithWall." Decided: both apps' real icons in comparison articles; every app's icon in lists of several apps; in other articles FaithWall's icon only where FaithWall is recommended (its closing box), if it was not there.

## What was built

- `src/data/appIcons.json`: 31 apps (name, icon file, App Store id, developer, the names articles use), the eight two-app articles and the nine list articles. Icons are Apple's own artwork from the public lookup, store developer checked, saved at 160 px in `public/app-icons/`.
- `src/components/AppIcon.tsx`, `src/lib/appIcons.ts`: iOS corners, a fine light border, fixed size, lazy except the header by the title, alt "<App> app icon" (translated in the ten `article.json`).
- Versus articles: both icons with a quiet "vs" under the title; icons in the table heads. The letter tiles in the two cards on the comparison pages are gone.
- Lists: icons at ranked items, list rows, the named headings and first table cells. Icons come from the article's own words, so no article text changed. No title, URL or date changed.
- Blog cards of these articles show up to four icons (the free-apps article none, see below). No cover picture was redrawn.
- FaithWall's icon on every closing box (all posts and guides, translated ones too).

## After the review (same day)

- On `/faithwall-vs-youversion` and `/faithwall-vs-hallow` the icons stand at the title and in the table only; the two cards between have none.
- All or none: a list where one app has no icon shows none. That took the icons out of the look-alike list on `/best-bible-verse-lock-screen-apps` (three of six had one) and out of the shortlist paragraphs and blog card of the free-apps article (Bible Recap). The overview rows on the comparisons guide stay as they are.
- "Pinterest, Google Images and Canva" (wallpaper article) has no icon row; the other items of that list are single apps and keep theirs.

## Publishing

- Asking for `/app-icons/youversion.webp` before the deploy was ready left Vercel's edge holding a 404 for that address: the `*.webp` header rule in `vercel.json` gives a one-year immutable cache to a 404 too. The file is now `youversion-bible.webp`. Do not ask for a new image address until its deploy is live.

## Live

Merged and pushed to main from the MacBook (the mini's keychain is locked over SSH). Checked on faithwall.app at 390 and 1280 px: two versus pages, a list article, the comparisons guide, its German version, the lock-screen apps page and the free-apps article answer 200; every icon file answers 200; no broken icon, no console errors, no sideways scrolling; layout shift 0 except one first load at 0.02. IndexNow `--all` sent.

## No icon (no sure match)

- "Bible Verse Lock Screen: Faith App": the store has "Bible Verse Lock Screen: Faith" (Donald Latumahina), the page names no developer.
- "Bible Verse Lock Screen Widget": no app of exactly that name.
- "Abbey (Bible, Prayers & Widget)": see Still open.
- "Bible Recap": the pages mean the podcast and plan; the store app of that name is by an unrelated developer. "Google Images": not an app.

## Checks

- Typecheck 0 errors, build 177 of 177, lint-facts 0 FAIL (6 WARN as before), self-test 275 of 275, engine tests 140 of 140, lint-i18n 0, verse check 0, dedupe gate 0 FAIL, page-checks 0 FAIL (30 WARN), scale guard OK with 0 new pages.
- page-checks warns "text changed but dateModified did not move" on the versus posts. Expected: only the icons' alt text and "vs" are new, and dates were to stay.
- Headless Chrome at 390 and 1280 px on the 17 pages, the blog list, the German comparisons guide and one other post: no console errors, no broken or stretched icon, no sideways scrolling. One fix after looking: in plain lists the icon moved from under the item to beside its name. All checks were run again after the review fixes.

## Still open

- Abbey: the page says to check abbeybible.com; that site now leads to an app called "The Bible Scrolls" (the same App Store id its Abbey link used, developer FERMAVE LLC). The paragraph about Abbey on `/best-bible-verse-lock-screen-apps` looks out of date. Its text was left as it is.
- A new comparison or list article needs its line in `src/data/appIcons.json`, or it has no icons.
- `vercel.json`: the image cache rules also cover 404 answers. Not changed here.
