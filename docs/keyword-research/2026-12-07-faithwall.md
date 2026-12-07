# Keyword research run, 2026-12-07 (FaithWall)

The fourth weekly run of the keyword engine (1.2.0). `doctor` passed. `gsc` pulled the 90 days to 2026-12-04. `geo-probe` exited 0: every search and training bot is allowed by the robots rules and answers 200, and `llms.txt` answers 200. `expand --from-config` answered every configured seed from the cache; two new Lent seeds were fetched live (`lent wallpaper`, `ash wednesday bible verse`) inside the daily allowance. The curated result is `src/data/keyword-clusters.json` (30 clusters).

Google's status page still lists the December 2026 core update only as a notice, so this window has no core update running.

## What changed in the cluster map

| Cluster | Decision | Evidence type |
| --- | --- | --- |
| lent-bible-verses | new: new post p84, from 2027-01-06 | autocomplete |
| best-bible-app-for-iphone | hold until p72 runs; the read-out released it; p85 re-reads the hub from 12-21 | Search Console |
| verses-by-feeling | note: the grief post has no visibility past day 14; p86 decides retarget or fold from 12-24 | Search Console, URL Inspection |

## What was decided

- **Lent goes in.** The Lent and Ash Wednesday seeds return phone wallpaper, short-verse and image phrasings, no page of ours ranks for any of them, and the topic ends at a lock screen. Queued for 3-5 weeks before Ash Wednesday 2027.
- **The hub gets a gated depth-pass.** Its named phrasings slipped about one place on the first results page while it was held; p66 and p72 land first, the 12-21 refresh re-reads it.
- **No CTR item for the generator.** p70's title test went live on 12-04; it is read from 12-18.
- **Out of scope again:** other-language, computer, iPad and desktop phrasings, Apple Watch and 4K wallpaper phrasings from the image surface, the generator's spelling variants (kept inside the generator cluster) and AI Mode follow-up fragments.

## Engine notes

- The seasonal seeds for Christmas and New Year stay in `kw-config.json` until the first refresh after 2027-01-15.
- `pages28` rows include `#fragment` jump-link rows; page totals in this run were read on exact base URLs.
