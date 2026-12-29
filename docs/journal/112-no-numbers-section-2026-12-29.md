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

## Later the same morning: the entry script was answering 404
The deploy check asked for the new `/assets/index-*.js` before the deploy was live. The CDN in front of the site (Cloudflare) cached that 404 for a year, because the one-year header on `/assets/*` applies to errors too. Requests that carry an `Origin` header (Chrome does) got the file; requests without it got the 404. Fixed by giving the entry script a new address (`assets/index-v2-<hash>.js`, `vite.config.ts`, commit aef8ad4, merge e977a2e).

**Rule for next time:** after a push, never request a new `/assets/` address until the deployment's status says success; check the status, or the page itself, not the file.
