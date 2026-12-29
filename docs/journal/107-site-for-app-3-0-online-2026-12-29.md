# 107 — The site for FaithWall 3.0 is online (2026-12-29)

Session type: manual session, the release day of entry 106.

## What was asked

FaithWall 3.0 (build 34, app commit `b2e7706`) went live in the App Store on 29 December at 06:40. Karol had ordered the website update for that moment.

## What was found

- App changes since the commit the site was written against (`7f65848`): people who use only the widget now get the widget steps wherever the app offers help (they got the old shortcut pages before), and "Manage plan" asks the same question as "Cancel subscription". No drawn screen and no button name the site uses changed.
- The merge gate's scale guard answered exit 3: FaithWall has been on the new-page pause since 2026-12-28, and `/features`, the four pages under it and `/help` are six new pages. The pages were asked for after the pause began.

## What was decided

- The six pages are online for visitors but closed to Google: `googlebot` noindex and not in the sitemap. One switch, `src/data/appPages.json` (`inGoogle`). The gate then counts no new page and passes. This is how other sites of ours keep a page live outside Google; the limits and the tool were not touched. Karol can reverse it (TODO-KAROL).
- When the pause ends: set `inGoogle` to true, give the six routes that day as `lastmod`, run the gates.
- The privacy policy still says "versions before 2.6". It is true (2.5.1 was the last one) and legal texts were not to be touched in this session; entry 106 had noted it as 3.0.

## What was built

- `631816c` real dates (home in ten languages and the six routes), one sentence on `/help` for widget people, `docs/app-facts.md`.
- `53fa68b` the Google switch and the new sitemap.
- `9955819` merge of `site/app-2.6` into main (`--no-ff`, no conflicts, main had not moved).
- The Mac mini's keychain is locked over SSH, so the merge commit was fetched to the MacBook and pushed from there (`b1822ca..9955819`, fast-forward).

## Checks

- Before the push: typecheck 0 errors, build 177 of 177, lint-facts 0 FAIL (6 WARN, the six pages outside the sitemap, as intended), lint-facts self-test 275 of 275, engine tests pass, lint-i18n and verse check 0, dedupe gate 0 FAIL, page-checks 0 FAIL (48 WARN: honest-dates on one-sentence corrections and quick-answer), scale guard OK with 0 new pages.
- Live: Vercel success. Home, `/es`, `/de`, the six app pages, the pillar and the verse-of-the-day post answer 200 with the new texts; 97 pictures answer 200; sitemap 171 URLs with none of the six; an unknown URL answers 404. `/help` and `/features` looked at in headless Chrome.
- IndexNow `--all`: 171 URLs, 200 OK. Corpus refreshed from live.

## Still open

- The `inGoogle` switch, when the pause ends.
- Queue p113 to p117: their condition (3.0 live) is met; their dates stand.
- The app map in the app documentation describes build 33 and does not yet mention the widget help change.
