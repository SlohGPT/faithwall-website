# 71 — SEO machine v4: pace and quality gates (2026-12-06)

Session: the v4 gates session, started by the SEO hub session on Karol's 12-06 request for one SEO and GEO machine across FaithWall, QuranWall, NoteWall, Vocabee, DreamWall and Samurai Vault. Worktree `seo-v4-gates-7cc93f`, branch `claude/seo-v4-gates-7cc93f`. A second FaithWall session built the cover factory in parallel (journal 70); it owns the cover engine, the cover data and the covers skill.

## What was asked

Build machine v4's pace and quality engines in FaithWall, as the canonical copies the sister sites port byte-for-byte and check by sha256, then switch faithwall.app to v4. Spec: the hub's `docs/machine-v4.md`, sections 4-8 and 12.

1. `scripts/index-governor.mjs` 1.0.0 (spec section 4).
2. `scripts/dedupe-check.mjs` 1.0.0 (section 5.2), calibrated on all existing posts of the six sites.
3. `scripts/page-checks.mjs` 1.0.0 (sections 5.3 and 8), with the SERP-brief coverage check (section 6).
4. Check whether the Search Console API has the generative AI report.
5. In FaithWall: the mid-post install card, the SERP-brief step in the blog skill, the governor instead of "max 2 new URLs a week", and every autopilot, merge-gate and refresh prompt copy.

Karol's 12-06 message is the yes for the pace and prompt changes. It is not a yes to move, re-time, pause or add scheduled tasks; none were.

## What was found

- **The mid-post install card already exists.** It is live on 40 of the 47 posts. The 7 without it are the held control set (`src/data/conversionHold.ts`), which gets fact fixes only until p72. So the brief's card task rested on a wrong premise. The hub corrected spec section 12 the same evening ("no mid-post card work"). No card change and no annotations row.
- **The Search Console API has no generative AI report.** Checked against the discovery document (revision 20261205) and with live queries: the search analytics `type` accepts web, image, video, news, discover, googleNews and webMultimodal; AI values such as `aiMode` are rejected; `searchAppearance` has no AI value. The report stays a weekly read in Chrome (spec section 8). The re-check command is in the header of `scripts/gsc-dump.mjs`. New in the API and not used yet: the `webMultimodal` type and the `brandedClassification` dimension.
- **The governor's first live read:** tier normal, 1 new post allowed on 12-06 (the rate and counts stay in the private folder). It stays out of the fast tier for now: in the newest dump (11-30) too few of the posts from 28-56 days ago have impressions. That dump still had the old 100-row limit, so some quiet posts may be missing from it; the 12-07 refresh writes the first full one.
- **The cloud routine is silent.** Every FaithWall Bot commit since at least 11-10 is the local run's (about 08:10). Its prompt lives in Karol's older account and was not edited. If it comes back, it cannot reach Search Console, so the governor gives it the young cap at most.
- **The sites do not copy each other.** The duplicate check was calibrated on all 168 existing posts (FaithWall 47, NoteWall 100, QuranWall 10, Vocabee 9, DreamWall 2; Samurai Vault has none yet). Between different sites the highest scores were a shared run of 25 words, containment 0.035 and outline similarity 0.400, far under the limits.
- **Two FaithWall comparison posts share one template.** `faithwall-vs-pray-com` and `faithwall-vs-lectio-365` have the same h2 outline (similarity 1.0), and `faithwall-vs-bible-app` shares one 54-word paragraph with `faithwall-vs-lectio-365`. Counted, they would set the outline limit above 1, so the outline check (the spec's "varied outlines" gate) could never fire. `faithwall-vs-pray-com` is a held control page; the other two are not.
- **The page checks find no FAIL on today's FaithWall** (63 pages, 47 posts). 28 older posts have a quick answer over 60 words: a WARN, because they predate the rule. The first run also warned on every install card's app icon (`alt=""`), which is right for an icon next to the app's name; the check now reads `alt=""` as decorative unless it is the cover or a figure image. QuranWall, NoteWall, Vocabee and DreamWall also gave 0 FAIL on their live pages.
- **A simulated new post is caught.** With one post taken out of the corpus, the page checks failed it for its missing SERP brief and its 67-word quick answer, and the duplicate check compared it with the other 46 posts and the four other sites (no FAIL).

## What was decided, and why

- **The queue order decides; the governor only caps new posts.** At `allowed=0` the daily run passes over new-post items without closing them and takes the next eligible item. In the fast tier a second eligible new-post item may follow in the same run. Why: "new posts first" would starve dated improvement items such as p72 and p66. Flagged to the hub.
- **The daily run never calls the keyword engine.** The spec takes the brief's questions from autocomplete and People Also Ask. In FaithWall the keyword engine belongs to the weekly refresh, which writes the autocomplete phrasings into each new-post item's notes. The brief takes them from there.
- **Gates compare with what is live now.** The autopilot and the merge gate refresh the private corpus from the live site before they run the checks. Otherwise a direct landing on main would look like a changed post and could trip the honest-date check.
- **The autopilots never edit the engines.** The merge gate rejects a branch that changes the three engines or the duplicate check's allow-list.
- **Two template pairs go on an allow-list; the limits stay tight.** `src/data/dedupe-allow.json` skips the two pairs above. Limits: topic 0.60, copied run 49 words, containment 0.15, outline 0.63 (each the highest existing score plus a small margin, so no existing pair fails, as the spec asks). One depth item on `faithwall-vs-lectio-365` (not held) can fix both pairs: a new outline and its own wording for the shared paragraph. Then a manual session removes the pairs.
- **One set of thresholds for all six sites,** calibrated in FaithWall. A new threshold is a new engine version.
- **Older posts are judged only when they change.** The page checks list WARN lines only for new and changed posts and for pages that are not posts; the old backlog (the 28 long quick answers) is counted, and `--all-warnings` lists it. Held pages stay untouched until p72.
- **A copy FAIL quotes the first 8 words of the shared passage,** so the writer can find what to rewrite.
- **The repo shows only the first 12 characters of each sha256.** The keyword check blocks any 40+ character string as key-shaped. The full values go to the hub.

## What was built

- `d895573`: the three engines and their 81 tests, the npm scripts, the allow-list, the strategy and skill changes, the gsc-dump note and the engine docs. This entry and the hub status follow in a docs commit.

- `scripts/index-governor.mjs` 1.0.0 and 38 tests (built by an implementer agent from this session's brief, reviewed here).
- `scripts/dedupe-check.mjs` 1.0.0 and `scripts/page-checks.mjs` 1.0.0 with their tests and fixtures (a second implementer agent). The review here added: the final limits and `src/data/dedupe-allow.json`, a warning for a broken allow-list, the passage quote in a copy FAIL, `alt=""` as decorative except on the cover and figure images, and WARN lines only for new and changed posts (`--all-warnings` for the rest).
- `scripts/gsc-dump.mjs`: the AI-report note; `pages28` and `pages28prev` now list up to 1,000 rows, so the governor sees every URL.
- `package.json`: `governor`, `corpus:export`, `gates` and `test:engines`.
- `SEO-STRATEGY.md`: the v4 paragraph, §5 Pace (the governor tiers replace the cap of 2 a week) and the quality gates; §6 rule 1, the weekly refresh item, §9 rule 1 and §10 item 6 now point at the governor.
- `.claude/skills/faithwall-blog/SKILL.md`: Step 1b SERP brief, outline shapes A-J, Quick Answer at most 60 words, the gates in Step 8, the brief in the commit. The covers session owns Step 3 and the cover parts.
- `docs/seo-engines/README.md`: versions, sha256, how each engine works, the calibration, the brief format, the AI-report finding and the port steps.
- Outside the repo, after the landing: the six FaithWall prompt copies (the local autopilot, the merge gate and the weekly refresh, two accounts each). The edits: the autopilot runs the governor first and writes at most the allowed number of new posts, each with its SERP brief, and runs both gates before its commit; the merge gate runs both gates as FAILs (after refreshing the corpus from live), skips them on a branch cut before v4, leaves a branch unmerged when a check cannot run, exports the corpus after each confirmed deploy, does not count new-post items in the liveness check while the governor allows none, and rejects a branch that changes the engines or the allow-list; the weekly refresh runs the governor on every post instead of the old indexing brake and supplies new posts up to the tier's 7-day cap. Applied right after the landing (see the update at the end).

## How it was verified

- Engine tests: `npm run test:engines`, 81 pass (governor 38, duplicate check 23, page checks 20).
- Duplicate check: `--calibrate` with the final limits PASS; every FaithWall post checked against the rest (leave-one-out) 0 FAIL; without the allow-list the two template pairs FAIL (outline 1.00, run 54 words), so both checks fire; a broken allow-list warns on stderr and skips nothing.
- `npm run gates` on a fresh build: duplicate check 0 candidates, 0 FAIL; page checks 63 pages, 0 FAIL, 28 WARN (counted, not listed). Live mode (`--live https://faithwall.app`) gives the same result on a sample post.
- The engines write nothing into the repo (git status unchanged after the runs); the corpus files live in `~/.claude/seo-corpus/`.
- Build: 63 of 63 routes prerendered. Typecheck: only the 5 known `entry-server.tsx` errors from the missing `@types/node` in this checkout's node_modules (no TypeScript file changed). `lint-facts --diff origin/main --worktree --dist`: 0 FAIL, 0 WARN. `npm run kw -- check --staged`: 0 FAIL (WARNs are the tier percentages and the calibration figures, which are not Search Console data).

## Still open

- **The two allow-listed template pairs.** Queue one depth item on `faithwall-vs-lectio-365` (new outline, its own product paragraph), then remove both pairs in a manual session.
- **28 older posts with a quick answer over 60 words.** A weekly refresh can queue them as small fixes (held pages after p72). List: `node scripts/page-checks.mjs --dist dist --all-warnings`.
- **Sister-site ports** (QuranWall, NoteWall, Vocabee, DreamWall, Samurai Vault): through the hub, with the port steps in `docs/seo-engines/README.md`. Samurai Vault's corpus file is empty until it has posts.
- **The cloud routine's prompt** (Karol's older account) was not edited. It has been silent since at least 11-10.
- **The fast tier** needs a full 28-56-day impressions read: the 12-07 refresh writes the first dump with every page. The first refresh-or-merge list can appear from 2027-01-03.
- **New in the Search Console API, not used yet:** the `webMultimodal` type and the `brandedClassification` dimension.

## Update (12-06, after the landing)

- **Landed.** Pushed `4a7d4f8..cf1ca24` to main at 22:15 as SlohGPT, after the covers session's OK. Vercel finished the deployment at 22:16.
- **Live card check.** The mid-post install card (`ct=web-blog-mid`) shows once on `/blog/verse-mapping-iphone-app` (not held) and not at all on `/blog/faithwall-vs-pray-com` (held). No change, as planned.
- **Live page checks.** `page-checks.mjs --live https://faithwall.app`: 63 pages, 47 posts (0 new, 0 changed), 0 FAIL, 28 WARN (the old quick-answer backlog, counted, not listed), no fetch errors.
- **Governor from a clean copy of main.** Exit 0, tier normal, 1 new post allowed. The three engine files on main match the sha256 values in `docs/seo-engines/README.md`.
- **Prompts switched.** The six FaithWall prompt copies were edited at 22:17, after the deployment, so no run could meet a prompt that names missing scripts. Every planned edit matched its text exactly once. Backups of the old prompts are kept outside the repo. `lint-facts --prompts` on all six: 0 FAIL, 0 WARN. The 12-07 runs are the first on v4.
- **No scheduled task** was moved, re-timed, paused or added.
- **Generative AI report step (22:28, on the hub's note).** The two weekly-refresh copies got step 3b5 and one report line. The report is UI only, so there is never an API pull for it. It is read by hand in Chrome each week (Claude in Chrome in Karol's main window, or a read someone already saved). Its numbers stay in the private folder and the local report. The line shows [U] when nobody read it that week. This matches the hub's plan. `lint-facts --prompts`: 0 FAIL, 0 WARN.
