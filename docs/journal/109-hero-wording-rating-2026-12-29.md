# 109 — The hero again: wording, rating, the verse a little lower (2026-12-29)

Session type: same manual session as entries 107 and 108, a third request.

## What was asked

Karol: "we shouldn't position ourselves as FaithWall sets it as your iPhone Lock Screen wallpaper for you. We should position ourselves as FaithWall puts it on your Lock Screen." The rating: "4.6 on the App Store", no country, no brackets. The verse on the drawn Lock Screen a little lower.

## What was built (`a64e833`, merge `e80c095`)

- **Wording, ten languages, each written natively:** the hero line, the Lock Screen tile and the search data on the home page; the closing card of the daily-scripture pillar; one row on `/features` and the daily-verse page's description. "Wallpaper" stays in how-to steps, in comparisons and in the search articles about wallpapers, including their closing cards. No URL or title changed.
- **Rating:** "4.6 on the App Store" everywhere, stat label "App Store rating", all languages. `facts.rating` is now all countries together (`storefront: "all"`). `scripts/check-facts.mjs` reads every App Store country and stops without writing if one does not answer. No structured data carries a rating, and no lint rule asked for "US".
- **Downloads:** the build read a newer figure the same morning, so the pill says 6,400+; `facts.userFloor` raised to 6400.
- **Verse:** about 14 px lower at 390 px. The bottom fade is now short on every phone lower than 700 px, so it does not dim the reference.

## A number that differs from the request

The request came with "4.65 average from 123 ratings, rounded down". Measured today over 174 countries: **143 ratings, average 4.59** (the US alone 4.56 from 52). Rounded as the App Store rounds, that is 4.6, which is what was asked to be shown and what the script computes. Rounded strictly down it would be 4.5. If strict rounding down is wanted, it is one line in `check-facts.mjs`, and the site would then say 4.5.

## Checks

- Gates: typecheck 0 errors, build 177 of 177, lint-facts 0 FAIL (6 WARN as in entry 107), self-test 275 of 275, engine tests, lint-i18n, verse check, dedupe gate and page-checks 0 FAIL, scale guard OK with 0 new pages.
- English, German, Spanish and Russian at 390x664, 430x740 and 1280: the verse and its reference are fully visible and clear of the fade, no sideways scrolling, no errors. Live: the same at 390x664; all ten home pages show the new rating and no old wording. IndexNow `--all` sent.

## Still open

- Karol: rounding of the rating, if 4.6 is not wanted on an average of 4.59.
