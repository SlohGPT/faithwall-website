# 92 — Weekly SEO refresh, 2026-12-21

Session type: scheduled weekly task `faithwall-seo-refresh`. It runs locally and is the only part of the pipeline with Search Console access. The repo is public, so this entry is qualitative only. The raw numbers stay in Karol's local report and in `~/.claude/faithwall-gsc/`.

## What was asked

The standing weekly brief: "measure what the autopilot did, then re-aim it". This run also owed two gate lines: HUB RE-READ on p85 and GRIEF VISIBILITY on p86.

## What was found

- **Once-per-week guard passed.** No refresh commit in the last five days; main level with origin.
- **Site level (28 days to 12-18).** Clicks and impressions are both up on the previous window, partly from the new language pages. Measured against their early-December peak, the English pages are still down (the drop doctor puts them at about half of normal), mostly the random-verse generator; the latest week is better than the one before.
- **Google.** The December core update ran 11-24 to 12-18 (Google's status feed); a January 2027 core update is announced. No brake: impressions per indexed page did not fall two weeks in a row.
- **Generator.** The old title came back on 12-18 (p89). The drop doctor watches the rollback (MIXED, deadline 12-29). No edits until then.
- **Hub: still down.** Its named phrasings slipped slightly further through the core update; the position moved, so no title change. p85 runs from 12-22.
- **Grief post: no visibility.** One impression in total, so p86 runs its retarget branch from 12-24.
- **Pillar `/daily-scripture-lock-screen`.** It lost most of its generic lock-screen phrasings from mid-December, while `/blog/short-bible-verses-for-lock-screen` (kept by p79) gained several of them. The drop doctor's explain reads MIXED (the core update plus the 12-07 languages template), deadline 12-24, no edits before then.
- **Other pages.** The homepage, the maker and `/blog/bible-verse-lock-screen-iphone` grew; the Christian wallpaper app roundup and the prayer roundup slipped; Christmas is in season and among the leading image pages.
- **Index.** Every sitemap URL is indexed except the eight new `/wallpapers/` pages, `/blog/encouraging-bible-verse-wallpaper-iphone` (six days old) and `/blog/bible-app-vs-olive-tree`. Governor tier normal. Languages: all nine are young (no new language items allowed), every language has first clicks.
- **Brand KPI.** The one-word "faithwall" query still ranks first, on slightly fewer searches; branded share of clicks fell again as non-branded clicks grew.
- **Generative AI report.** Read in Karol's Chrome: AI clicks and visibility rose again on the week before. The homepage now leads, ahead of the maker; Spanish and Portuguese pages appear among the top ten.
- **ChatGPT probe: ran.** "Christian wallpaper app": FaithWall named first. "App that shows a Bible verse on my lock screen": FaithWall no longer named (third last week); the answer came from an App Store search that did not return our listing. "How do I put a verse on my lock screen": answered from memory, no FaithWall either week. One loose claim: "automatically changing Bible verses" (true only for the widget with the opt-in setting); the site already says this plainly.
- **Conversion layer.** `check-facts`: all fields match the store. The cohort read-out ended with p72. No campaign answer from Karol yet.
- **Google-change watch.** The claude-seo tracker has nothing new since 11-30; Google's own feed adds the core update's end and the January announcement. Nothing urgent.

## What was decided, and why

- **p85 and p86 run as planned** (gate lines written).
- **p100, depth-pass on the prayer roundup, from 12-29.** It is the biggest done page with room to grow in the demand brief that was not reworked last week; its visibility grew while its position slipped.
- **No new post this week** (reasons in `docs/keyword-research/2026-12-21-faithwall.md`).
- **The pillar waits.** No edits before the drop doctor's 12-24 date; the 12-28 refresh decides between a depth-pass and a clearer split with the short-verses post.
- **p67, p68, p74 and p76 archived** at the 28-day mark; effect lines on every done item still in the queue.
- **SEO-STRATEGY.md unchanged.**

## What was built

- `src/data/seo-priorities.json`, `src/data/keyword-clusters.json`, `src/data/seo-keywords.json` (two probe wordings), `TODO-KAROL.md` (a 12-21 section replaces the 12-14 one; a resolved languages line removed), `docs/keyword-research/2026-12-21-faithwall.md`, this entry and `docs/README.md`.
- Commit: "seo: weekly priorities refresh".

## How it was verified

- Both JSON files round-trip byte for byte with the writer used. `npm run kw -- check`, `npm run kw:check`, `npm run kw -- check --staged` and `npm run lint:facts` before the commit.
- Hub, grief, pillar and short-post reads come from exact-URL page-by-date and page-query pulls; the pillar read was cross-checked with `drop-doctor explain`.

## Still open

- 12-24: the drop doctor's date for the pillar; p86 runs. 12-28 refresh: pillar decision, first read of p72's released pages, p91's DEMAND watch closes. 12-29: the generator watch decides; p100 runs.
- 01-04 refresh: reads of p90-p95 and p99; New Year in season; sleep post's day-42 gate (01-07).
- Karol: the Olive Tree yes/no; the Apple agreement and the first campaign read; the 10-26 content-guide proposal.
