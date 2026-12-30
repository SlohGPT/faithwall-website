# 124 — Autopilot: p100, the prayer app roundup, 2026-12-29

Session type: scheduled daily task `faithwall-seo-autopilot-local-2`, run on the Mac. The repo is public, so this entry describes search performance qualitatively.

## What was asked

The standing brief: one priority action, verified and pushed to a `claude/*` branch for the merge gate. New posts are paused (governor tier `brake`, 0 allowed in every language), so the item was p100, the depth pass on `/blog/best-prayer-app-for-iphone`.

## What was found

Each app's US App Store listing was read on 2026-12-29, plus the publisher pages of Lectio 365, Echo Prayer, PrayerMate and Hallow. Wrong or old on our page:

- Echo Prayer is sold by Tech4Christ, LLC now; the listing's copyright line still names The Parable Group (2023).
- Following feeds in Echo is free. ECHO+ is for creating groups and feeds, stats and desktop use.
- PrayerMate also shares requests privately with a small group. Our page gave that only to Echo.
- "From a bigger publisher" about Echo had no source.
- The length of the ECHO+ trial differs between its listing (14 days) and its website (7 days), so it is off the page, with the yearly price.
- The meta description said "ranked and tested". No test is on record, so "tested" is gone.
- Set-up step 1 said to pick "verses"; the app holds one verse at a time.

## What was built

- Quick Answer of 56 words; its first two sentences answer the query (Lectio 365, or Hallow, or Echo).
- One line per app on who it is for, PrayerMate added to the shortlist, Pray.com added to the comparison table.
- A second table from the listings: publisher, US rating, iOS minimum, last update. It shows which apps still install on iOS 15.
- A section on praying every day, where FaithWall is only the verse on the lock screen, and an FAQ answer for Catholics.
- Philippians 4:6 carries its label (ESV).
- No title, H1 or URL change; in-body links 5 of 5; `dateModified` 2026-12-29; sitemap regenerated.

## How it was checked

Typecheck adds no error, build 177 of 177 prerendered, facts lint 0 FAIL (6 WARN: the `/features` and `/help` pages are kept out of the sitemap on purpose), duplicate check 0 FAIL, page checks 0 FAIL, all internal links resolve. At 390 px the page does not scroll sideways; both tables scroll inside their own box.

## Open

- The merge gate lands the branch and sends IndexNow.
- The ratings and update dates in the table are a dated snapshot; the next refresh of this page reads them again.

## 2026-12-30: finished after the merge gate stopped it

This entry was written as number 110 on 2026-12-29 and never reached main under that number; main got its own 110 the same morning (entry 113). It is 124 now, the next free number (122 is used on the unpublished branch `site/blog-look`).

- **What stopped it.** A conflict in `docs/README.md` only. By today main had also changed `seo-priorities.json`, because the gate wrote its `GATE-FAILED` line there.
- **What was done.** Main merged into the branch. The hub keeps both sides; this session's lines sit lower in the two lists, away from the spot where every session adds its own, so the same conflict is less likely. The queue file is main's version with p100 closed out again.
- **Facts read again.** All six listings through Apple's US lookup on 2026-12-30: publisher, rating, rating count and iOS minimum still match the table. Pray.com shipped an update on 12-29, so its row, the read date in the text and `dateModified` moved.
- **Checked on the merged tree.** Typecheck no new error, build 177 of 177, facts lint 0 FAIL (the same 6 WARN), duplicate check 0 FAIL, page checks 0 FAIL, 5 of 5 internal links resolve, app icons in the lists all or none.
- **Next in the queue.** p111 (Olive Tree merge) is due and was not started. New posts stay paused (`brake`).
