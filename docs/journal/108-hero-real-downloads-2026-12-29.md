# 108 — The hero: real downloads, more of the phone on small screens (2026-12-29)

Session type: same manual session as entry 107, a second request.

## What was asked

Karol looked at faithwall.app on the phone: "use the real downloads we have at the top"; "remove the line saying listed as Lock Screen Bible Verse on the App Store"; "move the phone a bit higher, so a bigger part of the phone would be visible"; "the Bible verse on the lock screen slightly higher, because now it isn't visible that well". This replaces "the hero stays as it is" for these four points only.

## What was built (`10117a2`, merge `77980d0`)

- **Downloads:** "Used by 1,000+ people" is now "6,300+ downloads", in the words of each of the ten languages, in the hero, the closing box and the stat row. The source is the file the app itself reads, `https://notewall.info/user-counts.json` (field `faithwall`), rounded down to the hundred. It was compared with the app database on the Mac mini (table of daily sales and the download table by country): both give the same hundred.
- **How it stays true:** `scripts/user-count.mjs` is the first step of the build. It reads the file once, keeps a bigger number in `node_modules/.cache` and never goes down. `facts.userFloor` (6300) is the last known number for a build that can't reach the source. No request from the browser or the server. lint-facts compares user counts with the same number.
- **Store name line:** removed from the hero in all languages. The language strings stay in the files.
- **Small screens:** smaller gaps, the drawn phone starts at the top of its area, a shorter fade at its bottom edge, the two buttons stay side by side in the longer languages. On phones lower than 760 px the headline and the line under it are a little smaller, so German and Spanish fit too. Buttons stay 48 px high.
- **Verse on the drawn Lock Screen (hero only):** higher under the clock, about 30 % larger, the reference in full white.

## Checks

- Gates: typecheck 0 errors, build 177 of 177, lint-facts 0 FAIL (the 6 WARN of entry 107), self-test 275 of 275, engine tests, lint-i18n, verse check, dedupe gate and page-checks 0 FAIL, scale guard OK with 0 new pages.
- Screens at 375x600, 390x664, 430x740, 768 and 1280 in English, German, Spanish and Russian, before and after: no sideways scrolling, no console errors. At 390x664 the verse is fully visible in all four (the phone's visible part in English went from 188 to 281 px). At 375x600 the last line or the reference is partly below the edge.
- Live: the same measurements on faithwall.app; all ten home pages show the new number and no store-name line. IndexNow `--all` sent.

## Still open

- Nothing from this request.
