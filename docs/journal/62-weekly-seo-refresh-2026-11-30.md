# 62 — Weekly SEO refresh, 2026-11-30

Session type: scheduled weekly task `faithwall-seo-refresh-2`. It runs locally and is the only part of the pipeline with Search Console access. The repo is public, so this entry is qualitative only. The raw numbers stay in Karol's local report and in `~/.claude/faithwall-gsc/`.

## What was asked

The standing weekly brief is to "measure what the autopilot did, then re-aim it". Entry 52 left specific jobs for this run: re-read the prayer roundup's step and the 11-19/20 dip on base URLs, and check whether the core update has ended (p66 stays 12-08 either way).

## What was found

- **Once-per-week guard passed.** No refresh commit in the last five days; the pull was up to date.
- **The November core update is over.** Google's status feed marks it complete on 11-24. On 11-24 Google also preannounced a December 2026 core update (understanding longer and more complex questions, and personalized results), with no date.
- **The dip has recovered.** Page-by-date data with fresh days included shows the site back at its level from before 11-19 on the latest days.
- **Site level (28-day windows).** Clicks rose clearly against the previous window and impressions roughly doubled, so the click rate fell again. Almost all of the growth is the generator, now about three times its previous window; the maker grew several-fold. The hub and the homepage lost clicks.
- **Hub.** Its named phrasings slipped about half a place and stay in mid page 1; clicks below the previous window. Held page, unchanged until the 12-07 read-out.
- **Prayer roundup (entry 52's re-read).** The step down from 11-17 held through the week after the dip in lower page 1, and the last two days read back in mid page 1. Clicks are still a trickle. The core update and the price-wording change still overlap, so no change.
- **Wallpaper roundup.** Its average position softened toward the bottom of page 1 after 11-21, but its named phrasings held their places; the softening is new, deeper phrasings (the holy finger wallpaper question). No action.
- **Money page.** Edged up within lower page 1 with a few more clicks from a low base. Stop rule stands.
- **v3 posts.** All four (p67 Christmas, p68 men, p80 Psalm 91, p81 sleep) were indexed within a day of publishing. The indexing brake is clear. p67 and p68 already had visibility before day 14, so the new-page gate is passed for both; p80's day 14 is 12-07, p81's is 12-10.
- **October posts (INDEX STATE on p63).** Three of four indexed, olive-tree still unknown to Google. Short-bible now shows in mid page 1 with its first clicks; scripture-based-prayer shows in lower page 1; grief has no visibility yet.
- **Brand KPI.** The one-word "faithwall" query still ranks first; its clicks eased a little further toward the old baseline. Branded share of identifiable clicks fell again, because generator clicks keep growing. "faith wall" (two words) still shows without converting.
- **Image surface (b4).** Image visibility up about a tenth on last week's read; the maker still leads; the daily-scripture-wallpaper and men's posts picked up image visibility; image clicks flat. New image phrasings are aesthetic black lock screens (the gallery covers them) and out-of-scope Apple Watch and 4K PC/desktop phrasings. No renders queued.
- **CTR and striking distance (3c).** No new item: the high-impression, low-click pages are the generator (p70), held pages or the money page.
- **Conversion layer (3e).** `check-facts` exit 0, no change (title, iOS minimum and rating match). URL Inspection: all sitemap URLs indexed except olive-tree. The cohort read-out is not due yet (first run on or after 12-02, so the 12-07 refresh). No campaign answer from Karol.
- **Keyword engine (2b).** doctor passed; `gsc --fresh` pulled the 90 days to 11-27; geo-probe exit 0 with every search and training bot allowed and llms.txt 200; `expand --from-config` answered from the cache. Details in `docs/keyword-research/2026-11-30-faithwall.md`.
- **Google-change watch (4).** The upstream ledger is unchanged since last week (newest entry 11-09; its changelog 2.6.3 is tooling fixes). From the primary source: the core update's completion and the December preannouncement. Nothing deprecates or penalizes anything the site does.

## What was decided, and why

- **p66 stays 12-08.** The update has ended; the swap is a text-only fact correction after the read-out, so the December update doesn't move it.
- **p72 gets a note:** if the December update is rolling on 12-07, the read-out still runs by its rule and records the overlap. Changing the rule is Karol's call, not this run's.
- **No new item.** p69, p82 and p83 supply the next week; no gap passes the §5 demand test with product fit. Lent (Ash Wednesday 2027-02-10) is queued by a December refresh.
- **p54, p55 and p56 archived** at the 28-day mark, each with a closing effect note. Pending order unchanged.
- **SEO-STRATEGY.md unchanged.** No strategy fact changed in our own data.

## What was built

- `src/data/seo-priorities.json`: effect notes on p54-p58, p60, p61, p67, p68, p80, p81 and on p48 in `done[]` (image read); the INDEX STATE line on p63; check notes on p66 and p72; p54-p56 archived; `updated` bumped and the top-level note appended.
- `src/data/keyword-clusters.json`: psalm-91 and sleep to monitor, two draft merges, `updated` bumped.
- `TODO-KAROL.md`: a new 2026-11-30 section replacing the 11-23 weekly one; the Psalm 91 and sleep Request indexing asks removed (both indexed).
- `docs/keyword-research/2026-11-30-faithwall.md`, this entry and `docs/README.md`.
- Commit: "seo: weekly priorities refresh".

## How it was verified

- `seo-priorities.json` written through Python `json.dumps(indent=2, ensure_ascii=True)` and `keyword-clusters.json` with `ensure_ascii=False`, each matching the file's own setting (both round-trip byte for byte before the edit); `npm run kw -- check --staged` before the commit.
- Page timing from page-by-date Search Console queries on exact base URLs with fresh data; index state from the URL Inspection API; the core update status read on Google's status feed directly.

## Still open

- Karol: the Apple agreement, then the first campaign read around 12-15; a line on the NLT row before 12-08 if he wants something other than the swap; the 10-26 generative-AI content-guide proposal; the older open items in TODO-KAROL.md.
- 12-07 refresh: the first cohort read-out (§11), noting the December update if it is rolling; p80's day-14 gate.
- December refresh: queue the Lent post with autocomplete evidence.
- Still proposed from 10-19: a page-by-date pull with an exact-URL filter in `scripts/gsc-dump.mjs`. This run built it ad hoc again.
