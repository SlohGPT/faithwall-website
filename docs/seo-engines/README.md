# SEO engines (machine v4)

Three shared engines for the SEO autopilots of FaithWall, QuranWall, NoteWall, Vocabee, DreamWall and Samurai Vault. FaithWall holds the canonical copies. The other sites copy them byte-for-byte and check the sha256. Built 2026-12-06 (journal 71). Spec: the SEO hub's `docs/machine-v4.md`, sections 4-8.

## Versions

| Engine | File | Version | sha256 (first 12) | Tests |
|---|---|---|---|---|
| Index governor | `scripts/index-governor.mjs` | 1.0.0 | `f956a1ff1afc` | `scripts/tests/index-governor.test.mjs` (38) |
| Duplicate check | `scripts/dedupe-check.mjs` | 1.0.0 | `620fc2be9314` | `scripts/tests/dedupe-check.test.mjs` (23) |
| Page checks | `scripts/page-checks.mjs` | 1.0.0 | `e687076b07c8` | `scripts/tests/page-checks.test.mjs` (20) |

- Check a copy: `shasum -a 256 scripts/index-governor.mjs scripts/dedupe-check.mjs scripts/page-checks.mjs`; the first 12 characters must match the table. The SEO hub keeps the full values (the repo's keyword check blocks 40+ character strings).
- No npm dependencies: Node 24 built-ins only.
- Tests: `npm run test:engines`.
- A change to an engine is a new version: bump `VERSION` in the file, update this table, and send the new sha256 to the sister sites. The autopilots never edit the engines (the merge gate rejects a branch that does).

## Index governor

It decides how many new posts a daily run may write, from how many recent posts Google has indexed.

- **Run:** `npm run governor` (`node scripts/index-governor.mjs`). Every daily run calls it first.
- **Output:** one line on stdout, `governor: tier=<tier> allowed=<n>`. Warnings go to stderr, in words. Exit 0 at runtime, even when an API fails; 64 for bad usage.
- **Flags:** `--live <origin>` (default: the config's origin) or `--dist <dir>`; `--config` (default `src/data/kw-config.json`); `--post-prefix` (default `/blog/`); `--gsc-dir`; `--dump <gsc-data file>`; `--all-posts` (the weekly refresh: inspect every post); `--now YYYY-MM-DD`.
- **Inputs:**
  - the site config: `site`, `origin`, `private_dir`, `gsc.property`;
  - the Search Console service account, the same key `scripts/gsc-dump.mjs` uses (`GOOGLE_APPLICATION_CREDENTIALS` overrides the path);
  - the newest `gsc-data-*.json` in the private folder, for impressions (`pages28`, which the dump now lists in full).
- **Private files,** in the parent folder of the config's `private_dir` (FaithWall: `~/.claude/faithwall-gsc/`). The repo is public, so none of these numbers go into it.
  - `index-cache.json`: the URL Inspection answers, 3 days per URL.
  - `governor-state.json`: the young state and one rate per ISO week.
  - `governor.json`: the full verdict of the last run. Fields: `tier`, `allowed`, `reason`, `rate`, `window`, `caps`, `postsToday`, `posts7d`, `firstPost`, `inWindow`, `unindexed`, `refreshOrMerge`, `warnings`. The hub's status script reads `tier` and `posts7d`.
  - `governor-brake.json`: an input. `{"active": true}` stops all new posts until a person sets it to false.

**Window and rate.** The window holds the posts published 4 to 28 days ago. With fewer than 3 posts it widens to 4-56 days. Rate = indexed posts in the window / posts in the window. Indexed means the URL Inspection verdict is PASS.

| Tier | When (first match wins) | Per day | In any 7 days |
|---|---|---|---|
| brake | the brake file is active (the weekly refresh sets it when impressions per indexed page fell two weeks in a row after a confirmed Google core or spam update) | 0 | 0 |
| young | the first post is under 42 days old, or the service account has no access (both recorded until the exit rule), or this run hit a failure (not recorded). Exit: two ISO weeks in a row at 70% or more | 1 | 4 |
| slow | fewer than 3 posts in the window, even after widening | 1 | 3 |
| hold | rate under 50% | 0 | 0 |
| slow | rate 50-69% | 1 | 3 |
| fast | rate 85%+, first post 90+ days old, and 70%+ of the posts 28-56 days old have impressions in a dump at most 14 days old | 2 | 14 |
| normal | rate 70%+ | 1 | 7 |

`allowed = max(0, min(day cap - posts published today, 7-day cap - posts published in the last 7 days))`.

**How the autopilot uses it.** The queue order still decides the work; the governor only caps new posts. A new-post item that comes up is written only while `allowed` is above 0. At 0 the run passes over new-post items without closing them and takes the next eligible item. In the fast tier a second eligible new-post item may follow in the same run. A missing script or a missing output line counts as `allowed=0`.

**Refresh or merge.** `governor.json` lists posts first seen indexed 28+ days ago that have no impressions. The weekly refresh queues a fix for each (improve, retarget, or fold into the page that owns the phrase). The cache starts on the first run (FaithWall: 2026-12-06), so the first such list can appear 28 days later.

## Duplicate check

It stops a new or changed post that repeats a topic, copies a passage or reuses an outline. Local text maths only: no paid API, no embeddings.

- **Run:** `npm run gates` runs it and then the page checks, on `dist`. Alone: `node scripts/dedupe-check.mjs --gate --dist dist`.
- **Other modes:** `--check <file or URL> ...` checks pages you name; `--export --live <origin>` (or `--dist dist`) writes this site's corpus file; `--calibrate` prints the distribution and tests the thresholds.
- **Flags:** `--config`, `--site`, `--post-prefix` (default `/blog/`), `--corpus-dir` (default `~/.claude/seo-corpus`), `--allow <file>`, `--verbose`, and `--t-topic`, `--t-run`, `--t-contain`, `--t-skel` to try other thresholds.
- **Corpus:** `~/.claude/seo-corpus/<site>.jsonl`, outside the repo. One line per post: url, title, h1, headings, text, text hash, dates. The site name comes from the config's `private_dir` (`~/.claude/faithwall-gsc/kw` gives `faithwall`) or from `--site`. The merge gate rewrites the file from the live site after each confirmed deploy. The autopilot and the gate also refresh it just before they check, so the checks compare with what is live now.
- **Candidates:** the posts in `dist` that are new (not in the corpus) or changed (another text hash). Each one is compared with this site's other posts and with every other site's corpus file. If this site's corpus file is missing, it says so and passes.
- **Exit codes:** 0 pass, 1 at least one FAIL, 2 could not run, 64 bad usage.

| Measure | What it catches | Compared with | FAIL at |
|---|---|---|---|
| topic | the same topic: TF-IDF cosine of the words | this site's posts | 0.60 or more |
| copy: run | a copied passage: the longest run of shared words (5-word shingles; quotes, figures and boilerplate taken out) | every post on every site | 49 words or more |
| copy: containment | many copied bits: shared shingles divided by the smaller post's shingles | every post on every site | 0.15 or more |
| outline | the same outline: similarity of the h2 skeleton (posts with 3 or more h2) | the 20 newest posts of this site and the 50 newest of the other sites | 0.63 or more |

A copy FAIL quotes the first 8 words of the shared run, so the writer can find what to rewrite.

**Calibration, 2026-12-06.** 168 posts: FaithWall 47, NoteWall 100, QuranWall 10, Vocabee 9, DreamWall 2 (Samurai Vault had none yet). Rule: the highest existing score plus 0.03, rounded up (plus 5 words for the run). So no existing pair fails.

| Measure | Pairs | p50 | p90 | p99 | Max | Limit |
|---|---|---|---|---|---|---|
| topic (same site) | 6,111 | 0.166 | 0.271 | 0.388 | 0.569 | 0.60 |
| copy: run | 14,026 | 0 | 7 | 16 | 44 | 49 |
| copy: containment | 14,026 | 0 | 0.006 | 0.030 | 0.117 | 0.15 |
| outline | 6,618 | 0 | 0.167 | 0.333 | 0.600 | 0.63 |

Between different sites the highest scores were a run of 25 words, containment 0.035 and outline 0.400: the sites do not copy each other.

**Allow-list.** `src/data/dedupe-allow.json`, in the form `{"pairs": [[url, url, "reason"]]}`. A listed pair is never compared. FaithWall lists two comparison posts that share one template:

- `faithwall-vs-pray-com` and `faithwall-vs-lectio-365`: the same outline (1.0);
- `faithwall-vs-bible-app` and `faithwall-vs-lectio-365`: one shared 54-word paragraph.

Counted, they would push the outline limit above 1, so the outline check could never fire. Vary one outline and rewrite the shared paragraph, then remove the pairs. The allow-list changes only in a manual session: the merge gate rejects a branch that touches it. If the file cannot be read, the check warns on stderr and skips nothing.

**Calibrate again** when the sites have many new posts or a new site joins: `node scripts/dedupe-check.mjs --calibrate` in FaithWall. On another site, add `--allow` with FaithWall's file, or the two pairs above show as FAIL. A new threshold is a new engine version.

## Page checks

It checks the built pages before a merge. With `--live <origin>` it checks the live site instead.

- **Run:** `node scripts/page-checks.mjs --dist dist` (part of `npm run gates`).
- **Flags:** `--live <origin>`, `--config`, `--site`, `--post-prefix` (default `/blog/`), `--briefs` (default `src/data/briefs`), `--corpus <file>`, `--page <path>` (one or more), `--now YYYY-MM-DD`, `--all-warnings`.
- **New, changed or unchanged:** decided against the corpus file, as in the duplicate check. If the corpus is missing, it warns once and every post counts as unchanged.
- **Output:** every FAIL is listed. WARN lines are listed for new and changed posts and for pages that are not posts. WARNs on unchanged posts (the old backlog) are only counted; `--all-warnings` lists them too. Exit codes: 0 pass, 1 at least one FAIL, 2 could not run, 64 bad usage.

| Check | Looks at | FAIL | WARN |
|---|---|---|---|
| snippet-ready | indexable pages | `nosnippet`; `max-snippet` of 0 or below (other than -1); no `max-image-preview:large`; a post's quick answer inside `data-nosnippet` | - |
| honest-dates | posts | `datePublished` in the future; `dateModified` before `datePublished`; `dateModified` moved but the text did not | a date missing; the text changed but `dateModified` did not move; JSON-LD and meta dates differ |
| quick-answer | posts | a new post with no answer right after the H1, or one over 60 words; a changed post whose answer was 60 words or fewer and now is longer | the same problem on an older post |
| schema | posts | no Article, BlogPosting or NewsArticle; no author; no author of `@type` Person; no BreadcrumbList | - |
| images | posts: each `<img>` in the article; indexable pages: `og:image` | an `<img>` without an alt attribute; no `og:image`; `og:image` under 1,200 px wide | an empty alt on the cover or on an image in a `<figure>` (`alt=""` elsewhere means decorative); `og:image` width unreadable |
| brief-coverage | new posts, and any post with a brief | a new post without `src/data/briefs/<slug>.json`; a brief that breaks the format below; the title lacks the query's main words; fewer than 2 h2 or h3 headings answer the brief's sub-questions | - |
| focus | posts | - | over 5,000 or under 500 words |

FaithWall on 2026-12-06: 63 pages, 47 posts, 0 FAIL, 28 WARN (older posts whose quick answer is over 60 words). QuranWall, NoteWall, Vocabee and DreamWall also gave 0 FAIL on their live pages.

## SERP brief format

Every new post has a brief at `src/data/briefs/<slug>.json`, written before the draft (FaithWall: the faithwall-blog skill, Step 1b). The page checks reject unknown keys and FAIL a new post without a brief.

```json
{
  "query": "the target query",
  "page_types": ["guide", "help"],
  "must_answer": ["a question every ranking page answers"],
  "sub_questions": ["3 to 5 questions the post's headings answer"],
  "gap": "the one thing no top page gives: our named information gain",
  "app_fact": "the fact from the app code or our own data that the post uses",
  "written": "YYYY-MM-DD",
  "sources": [{ "url": "https://...", "title": "..." }]
}
```

- `page_types`: help, guide, video, forum, list, comparison, tool, news, product, other.
- `must_answer`: at least 1. `sub_questions`: 3 to 5. `sources`: optional, at most 5.
- No word counts, no averages, no copied text.
- Read the results with the WebSearch and WebFetch tools. Never script Google result pages or consumer chat apps.
- FaithWall's daily run never calls the keyword engine. Autocomplete phrasings reach the brief through the queue item's notes, which the weekly refresh writes from the engine.

## Search Console: no AI report in the API

Checked 2026-12-06 against the API's discovery document (revision 20261205) and with live queries:

- the search analytics `type` accepts only web, image, video, news, discover, googleNews and webMultimodal;
- AI values such as `aiMode` are rejected;
- `searchAppearance` has no AI value.

So the generative AI report (AI Overviews and AI Mode) is read in Chrome once a week (spec section 8). `scripts/gsc-dump.mjs` has a header note with the re-check command: look at the `type` enum in the discovery document, and if an AI type appears, add a `pages28` query with it. New in the API and not used yet: the `webMultimodal` type and the `brandedClassification` dimension.

## Port steps (sister sites)

1. Copy the three engines and their tests (`scripts/tests/`, fixtures included) from FaithWall `main` byte-for-byte. Check each sha256 against the table above (first 12 characters) and reply to the hub with the full values.
2. No dependencies to install. Node 24.
3. Config: `src/data/kw-config.json` needs `site`, `origin`, `private_dir` (a dedicated folder such as `~/.claude/<site>-gsc/kw`) and `gsc.property`. The sites on keyword engine 1.2.0 already have it. Without it the governor prints `tier=young allowed=0`. Do not copy FaithWall's `src/data/dedupe-allow.json`: a site without the file skips no pair.
4. Posts under a path other than `/blog/`: pass `--post-prefix /<path>/` to the governor. The duplicate check and the page checks take the same `--post-prefix`. The corpus file name comes from `private_dir` (`~/.claude/<site>-gsc/kw` gives `<site>`). If the folder has another name, pass `--site <name>` to both, so the file has the name the other sites read: `faithwall`, `quranwall`, `notewall`, `vocabee`, `dreamwall` or `samuraivault`.
5. npm scripts, with the site's own origin:
   - `"governor": "node scripts/index-governor.mjs"`
   - `"corpus:export": "node scripts/dedupe-check.mjs --export --live https://<site>"`
   - `"gates": "node scripts/dedupe-check.mjs --gate --dist dist; d=$?; node scripts/page-checks.mjs --dist dist; p=$?; exit $((d|p))"`
   - `"test:engines": "node --test scripts/tests/*.test.mjs"`
6. Run `npm run corpus:export` once after the port, so the other sites' cross-site checks can see this site.
7. Prompt lines (FaithWall's wording is in its three scheduled-task prompts; change the paths and the site name):
   - **Daily autopilot:** run the governor first (`allowed` = N; no line = 0); pass over new-post items while N is 0, without closing them; each new post gets its SERP brief and a varied outline; in the fast tier a second new post may follow, in its own commit; before the commit, export the corpus from live, then run the duplicate check and the page checks on `dist` (exit 1 = fix the content or abort; never edit the engines); the report names the tier and N only.
   - **Merge gate:** run the same checks on the branch as FAILs (refresh the corpus from live first); skip them on a branch cut before the port; exit 2 = leave the branch unmerged, no quarantine, report at the top; reject a branch that changes the engines; in the liveness check, new-post items do not count while the governor allows none; after a confirmed deploy, export the corpus from live.
   - **Weekly refresh:** run the governor with `--all-posts`; it replaces any older indexing brake; set the brake file only after a confirmed Google update hurt two weeks in a row; supply new-post items up to the tier's 7-day cap; queue fixes for the refresh-or-merge list.
8. Old posts: the checks judge only new and changed posts. An older post never fails for what it already had: a long quick answer on it is a WARN, counted and not listed. Before the first gate run, check that `~/.claude/seo-corpus/` holds a file with the site's name. The export reads the posts from the live sitemap, so every post must be in the sitemap and served as prerendered HTML; a page that needs JavaScript to show its text exports empty.
