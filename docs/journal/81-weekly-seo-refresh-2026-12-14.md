# 81 — Weekly SEO refresh, 2026-12-14

Session type: scheduled weekly task `faithwall-seo-refresh`. It runs locally and is the only part of the pipeline with Search Console access. The repo is public, so this entry is qualitative only. The raw numbers stay in Karol's local report and in `~/.claude/faithwall-gsc/`.

## What was asked

The standing weekly brief: "measure what the autopilot did, then re-aim it". New steps in this run's prompt: Keyword Planner bands and the demand brief (b6), the drop check (b7), the ChatGPT probe (b8) and the language pages (b9).

## What was found

- **Once-per-week guard passed.** No refresh commit in the last five days; main level with origin.
- **The generator dropped on 12-05.** `/random-bible-verse` lost most of its visibility the day after p70's new title and meta description went live (12-04). Its head term "random bible verse" left the first results page that same day; the generator phrasings held up better. The shared drop doctor has had it under watch since 12-05 (verdict MIXED, deadline 12-15). The timing fits our own change best, but the watch also sees a wider fall across the English pages, so this is likely, not proven.
- **Site level (28 days to 12-11).** Clicks and impressions are both up on the previous window. The latest week alone is clearly down, and the generator explains most of it.
- **No brake.** Google's December spam update ran 12-08 to 12-09, after the fall began, and only one week is down. Re-check on 12-21.
- **Hub.** Still below its earlier level, with the named phrasings holding. p85 stays gated on the 12-21 re-read.
- **Other pages.** The maker keeps growing and the homepage recovered in the latest week. The Christian wallpaper app roundup slipped, and `/daily-scripture-lock-screen` is softening.
- **New posts.** Christmas and men's posts hold steady; Jeremiah 29:11 has its first click; New Year, Psalm 91, sleep and Isaiah 41:10 are indexed with early visibility. The memorization post moved up sharply after p71, on little data. Only the grief post fails the new-page gate (p86 is queued for it).
- **Index.** Every sitemap URL is indexed except `/blog/bible-app-vs-olive-tree`, still unknown to Google. Governor tier normal. Languages: every language at zero new posts for now, all pages indexed, first clicks in all nine.
- **Brand KPI.** The one-word "faithwall" query still ranks first, on fewer searches; branded share of clicks fell again.
- **Generative AI report.** Read in Karol's Chrome: clicks and visibility rose on the week before. The maker and the homepage lead; the Spanish and Italian home pages appear for the first time.
- **ChatGPT probe: not run.** ChatGPT showed its log-in page, so the skip rule applied.
- **Conversion layer.** `check-facts` exit 0, nothing changed. No campaign answer from Karol yet.
- **Google-change watch.** New: the spam update, and Search Central entries on explicit video, user-generated content data, an older-blog guidance port and the favorites button markup. None needs a change on the site.

## What was decided, and why

- **Nothing is queued for the generator.** A page under an open watch gets no edits. If it has not recovered on 12-15 the watch escalates and the rollback of commit `1ab1f84` becomes the top queue item.
- **p87, encouraging Bible verse wallpaper post, from 12-15.** The queue had nothing eligible before 12-22. This is the largest verse family without a page of ours, autocomplete returns iPhone wallpaper phrasings, and the live results are galleries. Its verses must differ from the men's, anxiety and sleep posts.
- **p88, depth-pass on the Christian wallpaper app roundup, from 12-17.** It slipped, and it compares FaithWall only with Pinterest, Canva and galleries. The pass adds real apps from their App Store listings and removes an "only app" claim the page can't prove. It is one of the five posts Karol may merge; his decision wins if it comes first.
- **Cluster map.** Keyword Planner bands on 28 clusters; stale "control group" holds cleared, since p72 released the hold on 12-09.
- **p60, p61, p62 and p65 archived** at the 28-day mark.
- **SEO-STRATEGY.md unchanged.** Nothing at strategy level moved.

## What was built

- `src/data/seo-priorities.json`, `src/data/keyword-clusters.json`, `TODO-KAROL.md` (a 12-14 section replaces the 12-07 one; resolved lines removed), `docs/keyword-research/2026-12-14-faithwall.md`, this entry and `docs/README.md`.
- Commit: "seo: weekly priorities refresh".

## How it was verified

- Both JSON files were confirmed to round-trip byte for byte before the edit. `npm run kw -- check`, `npm run kw -- check --staged` and `npm run lint:facts` before the commit.
- The generator's drop was read from a page-by-date and a query-by-date pull on the exact base URL. Index state comes from the URL Inspection API, and the spam update from Google's status page.

## Still open

- 12-15: the drop watch's decision on the generator.
- 12-21 refresh: write the HUB RE-READ line on p85 and the GRIEF VISIBILITY line on p86; re-check the brake; first read of p72's released pages from 12-23 and of p71 from 12-26.
- Karol: the Olive Tree yes/no; ChatGPT sign-in in Chrome; the Apple agreement and the first campaign read; the 10-26 content-guide proposal.
- Still proposed from 10-19: a page-by-date pull with an exact-URL filter in `scripts/gsc-dump.mjs` (built ad hoc again this run).
