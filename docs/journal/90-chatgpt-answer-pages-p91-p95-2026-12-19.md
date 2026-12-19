# 90 — ChatGPT answer pages p91–p95 (2026-12-19, evening)

## Asked
The hub asked to build the five ChatGPT answer pages now, instead of waiting for the queue. The reason given: on FaithWall the ChatGPT app brings more installs than all websites together, and those users pay at about the same rate as App Store search users. FW is in the normal governor tier, which means a new post every day, so the depth-pass items p91–p95 would almost never get a day. The instruction was to execute p91–p95 exactly as their notes say and mark each one done with an EXECUTED note. Evidence: hub `reports/geo/2026-12-19-chatgpt-pages.md`. In that probe ChatGPT named FaithWall in 0 of 15 buyer questions, and it read rivals' pages and Apple's pages instead.

## Done
Every page now opens with two sentences that answer the question and name FaithWall with one plain fact. Each also got headings worded like the questions, a table or numbered steps, a short FAQ with the other phrasings, and a true updated date (2026-12-19, `dateModified` bumped).
- **p91 `/best-bible-verse-lock-screen-apps`.**
  - The Quick Answer is now conditional: the best choice "if you want to choose the verse yourself". It names the wallpaper and the Lock Screen widget with their iOS minimums, and keeps the FaithWall disclosure.
  - The table has a new "Lock Screen widget" row.
  - Two FAQ items match the asked questions.
  - The rival iOS minimums and sizes were stale, so they were re-checked against the iTunes lookup and corrected.
  - The rivals' listings do not mention a Lock Screen widget, and the row says exactly that.
- **p92 `/blog/bible-verse-widget-iphone`.**
  - The opening says which widget FaithWall adds: rectangular or inline on the Lock Screen (iOS 16.0+), plus Home Screen sizes.
  - A new H2 "How do I add a Bible verse widget to my iPhone lock screen?" has 5 steps taken from the app's own widget onboarding, and a widget table.
  - The FAQ adds the KJV question. KJV is one of the app's 24 translations (`BibleModels.swift:10`).
- **p93 `/bible-verse-wallpaper-maker`.** Under the H1 there is now a "Last updated" line, the answer, an H2 "How do I put my favorite Bible verse as my iPhone wallpaper?" with four steps, and then the app. All of it is English only (`!localized`), and translated twins are unchanged.
- **p94 `/blog/verse-of-the-day-lock-screen-iphone`.**
  - The opening says a new verse arrives when you pick one: the app runs an Apple Shortcut, and the verse stays until you pick another.
  - A verse that changes daily is described only as the widget with the optional Auto-rotate setting, which is off by default.
  - A wallpaper vs widget table and two FAQ items were added.
- **p95 `/blog/lock-screen-verses-for-anxiety`.**
  - The Quick Answer now names FaithWall in sentence 1; before, it did not.
  - A "How do I set up a Bible verse lock screen for anxiety?" block (with FaithWall / by hand) sits before the verses and replaces the old end-of-post setup block.
  - A 3-question FAQ was added.

An agent drafted the changes. On review I rewrote three openings that had pasted the raw search keyword into a sentence ("a bible verse widget iphone owners can…"). I also rewrote the p91 widget row, whose competitor cell contradicted the rival rows below it.

Commit `e9b685b`, fast-forward to main. p91–p95 are marked done with EXECUTED notes.

## Verified
- **Local:**
  - Build exit 0 (164 routes).
  - `npm run gates` exit 0: dedupe 0 FAIL; page-checks 0 FAIL, 35 WARN (down from 37).
  - lint-facts 0/0; check-i18n 0; lint-i18n 0.
  - Typecheck shows the 5 baseline errors only.
  - `dedupe-check --check` on each page: 0 FAIL.
  - No NUL bytes.
- **Live:**
  - Vercel `success` for `e9b685b`.
  - Each page serves its new question heading.
  - `/random-bible-verse` returns 200 and was untouched.
  - 0 console errors on the five pages.
  - IndexNow sent 6 URLs (the five pages plus /blog), 200 OK.

## Open
- **"Updated" label on posts.** Posts show "Updated <date>" (shared `BlogPostContent.tsx` template), not "Last updated". It is true and dated, so it was left as is. A template change would touch every post.
- **Old p92 wording.** The p92 title ("The Setup That Actually Rotates") and its `blogPosts.json` description lean on rotation without saying it is opt-in. This was there before today. A title change can move rankings, so it is a separate decision, not part of this pass.
- **Re-probe.** Run the same ChatGPT questions again in 2–3 weeks, after Bing has recrawled (hub).
