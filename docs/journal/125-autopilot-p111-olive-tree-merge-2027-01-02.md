# 125 — Autopilot: p111, the Olive Tree post merged into the study-app page, 2027-01-02

Local SEO autopilot run. It started late (19:17) because the account had been on its weekly limit since 12-28; the runs of 12-29 to 01-01 that did not happen are gaps, not failures of the routine.

## Start of the run

- **p100 branch (`claude/local-autopilot-20261229`).** Main's queue still says `GATE-FAILED` for it, but that branch already carries a fix from 12-30 (commit `ddfaa40`, entry 124 on that branch): main merged in, the hub conflict resolved, a FIXED line in its notes. It already contains today's main, so nothing was left to fix. The merge gate has not run since 12-27 (same limit), so it is waiting for the gate, not broken. I left it alone and did not do p100 again.
- **Pace.** Governor `tier=brake`, no new post allowed; every language also `brake`. So today is a day for improving an existing page.
- **Item.** The first due item in the queue is p111 (due since 12-30, consolidation decided 2026-12-22, pre-authorized in its notes).

## What was found

- `/blog/best-bible-study-app-iphone-2026` is live (200), published, and not on a drop watch or in the hold list.
- The Olive Tree post's at-a-glance table was out of date on the US App Store listings read today: Olive Tree now needs iOS 18.0 (was 17.0), its listing title is "Bible Study App by Olive Tree" (the post said "Bible App - Read & Study Daily", and its claim that the titles get confused was built on that), its study packs start at $2.99 a month while the ESV Study Bible is now $17.99 (was $47.99), and both apps have newer versions, sizes and rating counts. Olive Tree's listing now names a Verse of the Day widget.
- The study page itself had two stale prices: Bible Gateway Plus is $6.99 a month or $69.99 a year on its listing (the page said $7.99 and $79.99), and Logos's Max plan costs more than the $19.99 the page gave. The US price on Logos's own page did not settle what App Store buyers pay, so the page now names the tier without a number. Its Quick Answer also said no compared app shows Scripture between sessions, but YouVersion and Olive Tree both have a widget for their own verse of the day.

## What was built (one commit, branch `claude/local-autopilot-20270102`)

- The study page gets a section "Bible App vs Olive Tree at a glance": which app is "the Bible App" (YouVersion by Life.Church, listed as "Bible"; Olive Tree is a different app by Gospel Technologies LLC), a table from both listings read on 2027-01-02 (seller, price model, versions, offline, audio, study tools, widget, size, iOS minimum, latest version, rating), and one paragraph on which to choose. It sits before "The realistic study stack".
- Quick Answer now says what the widgets don't do and is shorter. Bible Gateway Plus price corrected; Logos Max named without a stale number; "four apps" wording fixed. `dateModified` 2027-01-02. No title, H1 or URL change.
- Fold, p86 pattern: `vercel.json` sends `/blog/bible-app-vs-olive-tree` to the study page with a 308; the post's entry in `blogPosts.json`, its JSON, its cover registry entry, its versus icon pair and its spot in the comparisons pillar's featured list are removed (cover image files kept); the keyword is blocked; the in-body links on the highlighting and verse-mapping posts now point to the study page (link-only edits, no date bump: the two honest-dates WARNs are expected). Sitemap regenerated (the old URL is out, the study page's lastmod moved).

## How it was checked

Typecheck: no new error (baseline 0). Build: 176 of 176 prerendered, 0 failed. Facts lint on the diff and dist: 0 FAIL, 6 WARN (the `/features` and `/help` pages kept out of the sitemap on purpose). Duplicate check: 0 FAIL (3 changed pages). Page checks: 0 FAIL; WARNs: Quick Answer on the study page is 88 words (was longer before today), the verse-mapping Quick Answer is 67 words (not touched), and the two honest-dates WARNs above. Cover dry run: 59 entries OK. No link to the old URL is left in `src/` or `dist/` (the study page only has the new heading's own anchor).

## Open

- The merge gate lands the branch, confirms the old URL answers 308 to the study page, and sends IndexNow.
- p100 still waits for the merge gate (see above). Both branches touch this hub file, in different places.
