# 72 — Weekly SEO refresh, 2026-12-07

Session type: scheduled weekly task `faithwall-seo-refresh`. It runs locally and is the only part of the pipeline with Search Console access. The repo is public, so this entry is qualitative only. The raw numbers stay in Karol's local report and in `~/.claude/faithwall-gsc/`.

## What was asked

The standing weekly brief is to "measure what the autopilot did, then re-aim it". This run had two dated jobs: the first control-group read-out (§11, first run on or after 12-02) and p80's day-14 gate. Entry 62 also left the Lent post for a December refresh. New in this run's prompt: the machine-v4 index governor and the generative AI report read in Chrome.

## What was found

- **Once-per-week guard passed.** No refresh commit in the last five days; the pull brought in entries 70 and 71 (cover engine v2, machine v4).
- **Site level (28 days to 12-04).** Clicks up clearly against the previous window and impressions roughly doubled, so the click rate fell again. The generator keeps carrying the growth; the maker grew several-fold. The hub (held) and the homepage lost clicks.
- **Hub.** Read on its exact base URL (the `#fragment` rows inflate it otherwise): its named phrasings slipped about one place within mid page 1 and clicks fell by about a third with impressions flat.
- **Wallpaper-app roundup.** Softened from upper to lower page 1 on small numbers; the maker and the Christmas post now share its "bible verse wallpaper app" phrasing. Watch only.
- **New posts.** p67 (Christmas) and p68 (men) are in mid page 1 with first clicks. p80 (Psalm 91) passes its day-14 gate with first visibility; p81 (sleep) has visibility before its day 14; p69 (New Year) and p82 (Jeremiah 29:11) were indexed within days.
- **Index governor.** Tier normal: every post in its window is indexed; nothing in its refresh-or-merge list. URL Inspection: every sitemap URL is indexed except `/blog/bible-app-vs-olive-tree` (still unknown to Google).
- **Grief post (new-page gate).** Indexed since mid-November with no visibility at all, past day 14.
- **Cohort read-out (§11).** Written privately. Treated posts did not lose against held posts on clicks, impressions or position; they did a little better on all three, on small counts. Verdict: release.
- **Brand KPI.** The one-word "faithwall" query still ranks first; its clicks eased again. Branded share of identifiable clicks fell again because generator clicks keep growing. "faith wall" (two words) still shows without converting.
- **Image surface (b4).** Image visibility kept growing and image clicks appeared in a steady way for the first time, most of them on the maker. New image phrasings are aesthetic black lock screens (covered by the gallery) and out-of-scope Apple Watch and 4K PC phrasings.
- **Generative AI report (new, b5).** Read in Karol's Chrome: AI Overviews and AI Mode visibility and clicks rose against the week before; the daily-scripture pillar, the generator and the maker lead it.
- **Conversion layer.** `check-facts` exit 0 with the App Store rating moved; `facts.json` rating fields rewritten by the script. No campaign answer from Karol yet.
- **Keyword engine.** doctor, gsc and geo-probe clean (all bots allowed, `llms.txt` 200). Run note `docs/keyword-research/2026-12-07-faithwall.md`.
- **Google-change watch.** Two new upstream entries, both verified on Search Central: the 11-24 Ranking section and generative-AI controls and attribution pages, and the 11-27 404 and sitemap clarifications. The site already returns real 404s without a home redirect and has one flat sitemap, so nothing changes. The December core update was still only a notice on 12-07.

## What was decided, and why

- **p72 unlocked.** The read-out says release, so the hold ends. p66 runs on 12-08 first (text-only fact correction), then p72, not in one commit.
- **p85 (hub depth-pass), gated.** The hub slipped while held. Two changes land on it first, so p85 waits until 12-22 and only runs if the 12-21 refresh writes "still down".
- **p86 (grief post), from 12-24.** The new-page gate fired; p63 had named day 42 as the decision point. Retarget first, fold into the anxiety post only if no grief phrasing ends at a phone screen. The 12-21 refresh writes the visibility line it acts on.
- **p84 (Lent post), from 2027-01-06.** Passes the §5 demand test on autocomplete phrasings with product fit; 3-5 weeks before Ash Wednesday 2027-02-10.
- **p28, p57, p58 and p59 archived** at the 28-day mark.
- **SEO-STRATEGY.md unchanged.** The read-out is a planned step, not a strategy change.

## What was built

- `src/data/seo-priorities.json`: effect notes on p60, p61, p67-p71, p75, p80-p82 and on p48 in `done[]` (image read); INDEX STATE line on p63; read-out notes on p72 and p66; p84-p86 added; p28, p57-p59 archived; `updated` bumped and the top-level note appended.
- `src/data/keyword-clusters.json`: new `lent-bible-verses` cluster; notes on `best-bible-app-for-iphone` and `verses-by-feeling`.
- `src/data/facts.json`: rating fields from `check-facts --write-rating`.
- `TODO-KAROL.md`: a 2026-12-07 section replacing the 11-30 one; the two resolved Request indexing asks removed; the monthly generative AI export marked covered by this weekly read.
- `docs/keyword-research/2026-12-07-faithwall.md`, this entry and `docs/README.md`.
- Commit: "seo: weekly priorities refresh".

## How it was verified

- `seo-priorities.json` written with Python `json.dumps(indent=2, ensure_ascii=True)` and `keyword-clusters.json` with `ensure_ascii=False`, each confirmed to round-trip byte for byte before the edit; `npm run kw:check` and `npm run kw -- check --staged` before the commit; `npm run lint:facts` 0 FAIL.
- Page totals on exact base URLs; the read-out from a page-by-date pull (dates 09-14 to 12-04); index state from the URL Inspection API; the Google items on Search Central and the status page directly.

## Still open

- Karol: Request indexing for the Olive Tree post; the Olive Tree fold yes/no (can run now); the Apple agreement and the first campaign read around 12-15; the 10-26 generative-AI content-guide proposal.
- 12-14 refresh: no gated item; read p70's first days if any.
- 12-21 refresh: write the HUB RE-READ line on p85 and the GRIEF VISIBILITY line on p86.
- Still proposed from 10-19: a page-by-date pull with an exact-URL filter in `scripts/gsc-dump.mjs` (built ad hoc again this run).
