# 110 — App icons in comparison and list articles (2026-12-29)

Session type: one helper session on branch `site/app-logos`, its own worktree beside the main folder. Not merged, not pushed: Karol looks first. The hero, the home page and the rating files were not touched.

## What was asked

Karol: "in blogs like this don't be afraid to use logos, no? Either both or just for FaithWall." Decided: both apps' real icons in comparison articles; every app's icon in lists of several apps; in other articles FaithWall's icon only where FaithWall is recommended (its closing box), if it was not there.

## What was built

- `src/data/appIcons.json`: 35 apps (name, icon file, App Store id, developer, the names articles use), the eight two-app articles and the nine list articles. Icons are Apple's own artwork from the public lookup, store developer checked, saved at 160 px in `public/app-icons/`.
- `src/components/AppIcon.tsx`, `src/lib/appIcons.ts`: iOS corners, a fine light border, fixed size, lazy except the header by the title, alt "<App> app icon" (translated in the ten `article.json`).
- Versus articles: both icons with a quiet "vs" under the title; icons in the table heads. The two letter tiles on the comparison pages are now the real icons.
- Lists: icons at ranked items, list rows, the named headings and first table cells. Icons come from the article's own words, so no article text changed. No title, URL or date changed.
- Blog cards of these articles show up to four icons. No cover picture was redrawn.
- FaithWall's icon on every closing box (all posts and guides, translated ones too).

## No icon (no sure match)

- "Bible Verse Lock Screen: Faith App": the store has "Bible Verse Lock Screen: Faith" (Donald Latumahina), the page names no developer.
- "Bible Verse Lock Screen Widget": no app of exactly that name.
- "Abbey (Bible, Prayers & Widget)": abbeybible.com now leads to an app called "The Bible Scrolls" (same store id its Abbey link used). The paragraph about it on `/best-bible-verse-lock-screen-apps` looks out of date; its text was left alone.
- "Bible Recap": the pages mean the podcast and plan; the store app of that name is by an unrelated developer. "Google Images": not an app.

## Checks

- Typecheck 0 errors, build 177 of 177, lint-facts 0 FAIL (6 WARN as before), self-test 275 of 275, engine tests 140 of 140, lint-i18n 0, verse check 0, dedupe gate 0 FAIL, page-checks 0 FAIL (30 WARN), scale guard OK with 0 new pages.
- page-checks warns "text changed but dateModified did not move" on the versus posts. Expected: only the icons' alt text and "vs" are new, and dates were to stay.
- Headless Chrome at 390 and 1280 px on the 17 pages, the blog list, the German comparisons guide and one other post: no console errors, no broken or stretched icon, no sideways scrolling. One fix after looking: in plain lists the icon moved from under the item to beside its name.

## Still open

- Karol: look, then merge.
- A new comparison or list article needs its line in `src/data/appIcons.json`, or it has no icons.
