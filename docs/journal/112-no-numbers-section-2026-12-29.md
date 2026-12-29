# 112 — The numbers section under the hero is gone, 2026-12-29

## What Karol asked
"I feel like this section is completely useless on the website, so please remove it." (the three cards: downloads, 34 translations, App Store rating)

## What was done
- Removed from the home page in all ten languages, phone and desktop: `src/components/SocialProof.tsx`, its `stats` texts in ten `home.json` files, the counter styles (`.fw-count`, used nowhere else). No other page showed these cards. Commit 389abc5, merge 7a48f83.
- The second hairline went with it: the hero draws its own at the bottom.
- Downloads, translations and rating stay in the hero.
- No gate demanded the numbers on the home page, so no gate was changed.

## Verified
Typecheck, build (177 routes), engines, lint-facts self-test and diff, lint-i18n, i18n verses, dedupe and page checks, scale guard (0 new). Live at 390 x 669, 430 x 740 and 1280 x 800 in English and German, scrolled over the seam: the iPhone fades into the hairline, the Features heading follows 80 px lower on phones and 144 px on desktop (the site's usual section space). All ten home pages no longer have the cards. IndexNow sent.

## Correction to 111
The iPhone's date does appear in German (and the other languages): it is filled in a moment after load, and the earlier screenshots were taken before that.

## Open
At 1280 px the third chip under the desktop phones is cut off in German ("Sperrbildschirm oder W..."). It was so before this change.
