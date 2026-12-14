# Keyword research run, 2026-12-14 (FaithWall)

The fifth weekly run of the keyword engine (1.3.0). `doctor` passed. `gsc` was pulled fresh for the 90 days to 2026-12-11. `geo-probe` exited 0: every search and training bot is allowed by the robots rules and answers 200, and `llms.txt` answers 200. The configured seeds came from the cache; six new seeds were fetched live, inside the daily allowance (encouraging and strength wallpapers, encouraging verses, scripture widget, Christian phone wallpaper, biblical wallpaper). The curated result is `src/data/keyword-clusters.json` (31 clusters).

Google's December spam update ran on 12-08 and 12-09. The December core update is still only a notice.

## What changed in the cluster map

| Cluster | Decision | Evidence type |
| --- | --- | --- |
| encouraging-bible-verse-wallpaper | new: new post p87, from 2026-12-15 | autocomplete |
| christian-wallpaper-app | depth-pass p88, from 2026-12-17 | Search Console, Keyword Planner band |
| random-bible-verse-generator, random-bible-chapter | hold: open drop watch until 2026-12-15 | Search Console |
| best-bible-app-for-iphone | depth-pass p85, gated on the 12-21 re-read | Search Console, Keyword Planner band |
| bible-verse-on-lock-screen, bible-verse-widget | hold released; depth-pass candidates, not queued yet | Search Console, Keyword Planner band |
| bible-verse-lock-screen-app, best-christian-app, hallow-vs-abide, short-bible-verses-for-lock-screen, bible-memory-app | hold released: monitor | Search Console |
| new-year-bible-verses, jeremiah-29-11-wallpaper, isaiah-41-10-wallpaper | post live: monitor | Search Console, URL Inspection |

28 clusters now carry a Keyword Planner band, from the hub's December pull. `prayer-app-alternatives` and `spanish-lock-screen-verses` have none; the new cluster has none either, because its head keyword is not in the pull.

## What was decided

- **Encouragement goes in as a wallpaper post.** It is the largest verse family without a page of ours. The wallpaper phrasings end at a lock screen, and the live results are image galleries with no text, word counts or setup. The plain "bible verses for strength" search is left to Bible sites.
- **One depth-pass: the Christian wallpaper app roundup.** It slipped and names no other Christian wallpaper app. The maker has more demand but is still rising, so it is left alone.
- **Scripture widget phrasings belong on the existing widget post,** not on a new page.
- **Not queued:** Christ and Jesus picture wallpapers (image demand, not verses), Bible learning apps (no product fit), Apple Watch, desktop and 4K phrasings, AI Mode follow-up fragments.

## Engine notes

- `kw -- gsc` reuses the last pull unless it gets `--fresh`.
- The seasonal seeds for Christmas and New Year stay in `kw-config.json` until the first refresh after 2027-01-15.
