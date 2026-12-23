# 95 — The stuck 12-21 post and the gate's conflict rule, 2026-12-22

Session type: manual, from the SEO hub (hub journal 28). Public repo: words only.

## What was asked

Karol: "Fix everything that you want to fix and that you need to fix, completely up to you."

## What was found

- `/blog/love-the-lord-your-god-with-all-your-heart-lock-screen` (entries 93 and 94) had passed every check but could not merge. The branch and main had both added entries to the same list files, and both used queue id p100.
- The gate's rule 3.e2 covered only `seo-priorities.json` and `TODO-KAROL.md`. For any other file it aborted without a `GATE-FAILED` line, so the next autopilot was told to leave the branch alone. The conflict grew with every new post.

## What was done

- Branch `claude/local-autopilot-20261221` is now `e8e872a`: main merged in, both sides' entries kept in every list file, the post dated 2026-12-23.
- Queue item **p103** on main (`cba5f2d`) carries a `GATE-FAILED` line that names the branch, so the 12-23 autopilot finishes it first. It was not merged on 12-22 because the pace is one new post a day and p102 had that day.
- Both gate prompt copies (`faithwall-merge-bot-work` and `-2`) now resolve `blogPosts.json`, `blogCovers.json`, `pillars.json`, `seo-keywords.json`, `coverVariants.json` and the sitemap, look for doubled queue ids after a merge, and leave a `GATE-FAILED` line when a conflict is still not covered. `lint-facts --prompts`: 0 FAIL.

## Verified

On the merged branch: no new type errors, build clean, facts lint and duplicate check 0 FAIL. Page checks: one FAIL, `honest-dates`, because the post carries tomorrow's date; it should clear on 12-23. The sitemap was generated again after these checks, and the queue-only commit was merged in after them; the 12-23 run repeats the full verify.

## Open

- 12-23 after the gate: check that the post is live.
- The new gate rule has not met a real conflict yet.
