# 103 — Weekly SEO refresh, 2026-12-28

Session type: scheduled weekly task `faithwall-seo-refresh`, local, with Search Console access. The repo is public, so this entry is qualitative. The numbers are in Karol's local report and in `~/.claude/faithwall-gsc/`. (Entry 102 is the same morning's daily post, still on its branch.)

## What was asked

The standing weekly brief: "measure what the autopilot did, then re-aim it". This run also owed the pillar decision (daily-scripture pillar against the short-verses post) and the Olive Tree merge.

## What was found

- **The English site stepped down on 12-18/19**, the days the December core update finished. Almost every English page group fell together; the random-verse generator fell the most, the Bible app hub held best, the homepage kept its clicks. The language pages eased later and less. The drop doctor, run on all English pages, reads CORE_UPDATE with high confidence: sister sites normal, live pages, robots and canonicals fine. Search Console shows no manual action and no security issue.
- **What speaks against a pure update reading:** on 12-19 the site also got a template change (install card after the first answer), the wallpaper library and the verse-of-the-day tool. The generator fell the day after its title rollback. The dates overlap, so the causes can't be separated yet.
- **Brake: not set.** The rule needs two falling weeks in a row after an update; only one full week has fallen since. The 01-04 refresh re-checks.
- **Index.** All sitemap URLs are indexed except `/blog/encouraging-bible-verse-wallpaper-iphone` and `/blog/bible-app-vs-olive-tree`. The wallpaper library is indexed. Governor tier fast. No index alarm at the hub.
- **New posts.** Nearly all are indexed within days, but the posts since 12-15 have next to no visibility.
- **Generator.** On the second results page since 12-19. The drop watch decides 12-29.
- **Pillar and short-verses post.** The post now holds the plain lock-screen phrase ahead of the pillar.
- **Generative AI report.** AI visibility and clicks fell with the site. The homepage leads; the generator and the maker left the top ten; `/wallpapers` entered it.
- **ChatGPT probe.** Same as last week for us: first for "Christian wallpaper app", not named for the other two. It still says verses change by themselves, which is true only for the widget with the opt-in setting.
- **Brand KPI.** The one-word "faithwall" query is slightly down on impressions and slightly up on clicks, still first.
- **Images.** Google Images visibility is led by the wallpaper maker; the wallpaper posts follow. Clicks are still few.
- **Languages.** All nine are young and closed by the buyers gate; every one has clicks. Nothing queued.
- **Facts.** The US App Store rating moved down a tenth; `facts.json` follows it. Store title and minimum iOS unchanged.
- **Google.** No update is running. A January 2027 core update is announced without a date. The Search Console API has had generative AI data since 12-09.

## What was decided, and why

- **Wait, roll nothing back.** A rollback now would mix two signals.
- **No edit and no split on the pillar and the short-verses post**; re-read on 2027-01-11.
- **p96, p97 and p98 on hold until 2027-02-01.** Karol's Google limits of 12-27 rule out one page per verse from one template and win over the 12-19 order. Today's daily run reached the same conclusion on its branch.
- **p111 queued:** merge the Olive Tree post into the study-app page (decided 12-22), from 12-30.
- **p100 stays** (prayer roundup, from 12-29): improving existing pages is what the site needs now.
- **No new post queued by the refresh.** The daily run picks its own under Karol's 12-18 order; whether to pause that is a question in `TODO-KAROL.md`.
- **The AI report was read in Chrome**, because the task prompt forbids an API pull; switching is a question in `TODO-KAROL.md`.
- p80 and p81 archived. `SEO-STRATEGY.md` unchanged.

## What was built

- `src/data/seo-priorities.json`, `src/data/keyword-clusters.json`, `src/data/facts.json` (rating only), `TODO-KAROL.md`, `docs/keyword-research/2026-12-28-faithwall.md`, this entry, `docs/README.md`.
- Commit: "seo: weekly priorities refresh".

## How it was verified

- `kw:check`, `kw -- check --staged`, `lint:facts`, typecheck and build before the commit; a trial merge with today's autopilot branch.

## Still open

- 12-29: the generator watch decides; p100 is due, but the daily run takes a new post first.
- 01-04 refresh: brake re-check, first reads of p90 to p95 and p99, p87's index state.
- Karol: the two questions in `TODO-KAROL.md` (pause new posts, AI report by API), the first campaign read.
