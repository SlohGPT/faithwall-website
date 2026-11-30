# Keyword research run, 2026-11-30 (FaithWall)

The third weekly run of the keyword engine (1.2.0). `gsc --fresh` covered the 90 days to 2026-11-27. `expand --from-config` answered every configured seed from the cache (all fetched within the last 30 days), so no autocomplete request was spent. The curated result is `src/data/keyword-clusters.json` (29 clusters).

Google's status feed marks the November 2026 core update complete on 11-24, so this window is the first that ends after the rollout. Google also preannounced a December 2026 core update with no date.

## What changed in the cluster map

| Cluster | Decision | Evidence type |
| --- | --- | --- |
| psalm-91-wallpaper | new post → monitor: p80's post is live and indexed | Search Console, URL Inspection |
| bible-verses-for-sleep | new post → monitor: p81's post is live and indexed | Search Console, URL Inspection |
| bible-verse-widget | three "best bible widget" phrasings merged in from the draft | Search Console |
| christian-wallpaper-app | three religious and HD phone-wallpaper phrasings merged in from the draft | Search Console |

## What was decided

- **No new queue item.** p69, p82 and p83 cover the next week of posts. The engine's gaps (deeper than the second results page) all sit on pages that already own them, or have no product fit (Christian news apps, Android, other languages).
- **No CTR item.** The high-impression, low-click pages on the first results page are the generator (p70, after 12-02), held pages, or the money page (stop rule).
- **Lent comes next.** Ash Wednesday 2027 is in February, so a December refresh fetches the Lent phrasings and queues the post for 3-5 weeks before it.
- **Out of scope again:** 4K, PC, desktop and Apple Watch wallpaper phrasings from the image surface, the draft's generator spelling variants (held with the generator), and AI Mode follow-up fragments.

## Engine notes

- `expand --from-config` costs nothing while the cache is younger than 30 days; the seasonal seeds were fetched on 11-23.
- The draft keeps proposing the generator's spelling variants as separate clusters; they stay folded into the held generator clusters by hand.
