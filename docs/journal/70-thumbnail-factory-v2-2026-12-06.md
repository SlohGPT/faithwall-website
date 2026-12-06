# 70 — Thumbnail factory v2 (shared cover engine 2.0.0), 2026-12-06

Session type: a side session started by the SEO hub session on the evening of 12-06 (machine v4, spec §9 in the
hub's `docs/machine-v4.md`). It worked in worktree `laughing-lamport-805274`, branch `claude/seo-v4-covers-1e0565`,
and ran overnight, 12-06 to 12-07.

## What was asked
- Build one cover engine file that all six app sites copy byte for byte, checked by sha256. It keeps the v1
  exports and adds a v2 vector factory: resvg + sharp, with headless Chrome only for the iPhone style.
- Per-site data, measured text, grain, the neighbour rule and scripted QA gates, all with tests.
- FaithWall data, the covers skill updated, and a 12-cover contact sheet with real titles, judged honestly:
  "would people click these in a 112 px card?"
- **Spec change, 12-06 about 21:50 ("Brand first")**, from Karol: "actually try to get close to the brand
  identity, to the brand colors, the way we want to portray the brand and everything. Just make sure that actually
  it will look great. Maybe have our logo there if we need to ... right now the thumbnails look like they're made
  with the same machine, with the same framework." So every site gets a `brand.json`:
  - its real tokens and fonts;
  - its app icon as the mark in a fixed corner;
  - 3-5 styles from a 14-style menu, with weights;
  - 1-2 signature elements and tone rules;
  - its own main style, never shared with another site.
- A brand gate, a blind test and a cross-site draft sheet (2 covers per site), with sister data kept read-only
  and out of this public repo.
- **Go-live gate:** "no covers skill switches to v2 before Karol approves the sheets".

## What was built
- **`scripts/cover-engine.mjs` 2.0.0**, sha256 `156a7f8855de3a653f0807ddfa1aec750798fde0d609fa56dee312a601a616f8`
  (2426 lines). The v1 code is byte-identical to 1.x (now lines 49-268; only the header is new), so
  `build-blog-thumbnails.mjs` still works (`--dry`: 50 cover entries OK). Added: the v2 factory:
  - a 1280x720 master with a safe box and crops for 16:9, 1.91:1, 3:2 and 1:1;
  - `loadBrand` with a lint, the `check` CLI;
  - measured text layout from the real font metrics, gradient text, pattern tiles with an edge fade, real brand
    art placed unchanged;
  - the icon mark with an iOS mask;
  - grain and paper noise, glow, paper shadows;
  - 10 style engines: duotone, flat-scene, type-only, pattern-wall, paper-cut, sticker, shape-collage,
    retro-poster, risograph, plus iphone as external;
  - risograph is the brief's "riso overprint": two brand inks multiplied over each other, with a seeded
    misregistration, ink dropout and a halftone, on paper. The hook stays one dark ink, never misregistered, so it
    passes the contrast gate. It is DreamWall's "Dream print", 30 % of its covers;
  - the neighbour rule (`pickDesigns`), the QA gates, `makeCover`, `contactSheet`, and a self-test.
  - The doc blocks in the file are the reference: CANVAS, BRAND DATA, REGISTRY, NEIGHBOUR RULE, QA GATES.
- **FaithWall brand data**, `scripts/covers/brand.json` + `scripts/covers/kit/` (18 objects). "Morning light in a
  dark room":
  - tokens from `src/index.css` and the app icon;
  - DM Sans Bold for hooks; Gelasio italic for the accent word and Gelasio regular for references (the fonts and
    OFL files were already in `scripts/fonts/`);
  - the app icon bottom left with the "FaithWall" wordmark;
  - 5 palettes and 7 templates;
  - styles: Lamplight (duotone: the hero object in the lit arch window) 50, Dawn (flat scene: the object on a
    hill against the sunrise, a house with a lit window) 25, The reference (type only: the verse reference set
    big in an arched frame, single-verse posts) 10, iPhone (the v1 cover, how-to posts only) 15.
- **`scripts/build-covers-v2.mjs`**: the site script, with registry `src/data/blogCoversV2.json`. It:
  - writes each post's cover, alt text and fields with text edits only, never touching dateModified;
  - offers `--check`;
  - has a `--sheet` dry run that writes nothing in the repo, plus `--mark-off` for blind tests.
- **Covers skill**: a v2 section added; v1 stays the live flow.

## Decisions and why
- **Go-live gate in code.** `"approved": null` in `blogCoversV2.json` makes `build-covers-v2.mjs` refuse to
  write into the site; only `--sheet` and `--check` run. After Karol's yes, set `"approved": "YYYY-MM-DD"`.
  Re-rendering old covers is a separate decision. Held control-group pages keep their covers while the hold
  runs.
- **Uniqueness gate: two tiers instead of the spec's flat "20 bits from the last 12".**
  - The rule now: dHash 20+ bits from the 4 nearest covers (grid neighbours), 8+ from covers 5-12, 20+ from
    peer-site covers within ΔE 12; under 6 bits is a duplicate and always fails.
  - Why: under Brand first, covers of one brand share their ground and light. Two Lamplight covers on the same
    template measure 6-15 bits apart even with a different object, palette and hook. With the flat rule (and
    with 12 bits for covers 5-12), Lamplight could not reach its 50 % weight: the first 12-cover sheet had only
    3-5 Lamplight covers and 5-6 Dawn.
  - The rule still keeps neighbours apart and blocks near-copies.
- **A third Lamplight layout, "low"**: the lit window rising from the bottom edge under a full-width hook. Lamplight
  had only two layouts the uniqueness gate could tell apart (window left or right). This needed a template option
  `bleed: "bottom"`: a hero box may reach the bottom edge, and the 1.91:1 crop trims its foot.
- **Narrow styles first on their posts.** A style only some posts can take (The reference needs a verse reference;
  iPhone is how-to only) goes first on such a post while it is under its weight. Otherwise The reference, at 10,
  almost never won on the posts that can use it.
  - The first version gave such a style a score bonus of 40. The write-path test showed that this is a coin flip
    at go-live: with no v2 covers in the history, Lamplight scores about 50 + jitter, the same as The reference's
    10 + 40 + jitter, and Jeremiah 29:11 got Lamplight. Now such a style always goes first while it is under its
    weight. The self-test shares did not move.
- **Dawn's lit window made big enough to read on a card.** The 112 px blind test named every cover, but it was
  only medium-sure of the Dawn cover: "a different motif" from the arch. The house window was 22 x 38 px at 1280,
  about 2.5 x 4 px on a 112 px card. The house is now 1.8 times bigger and the window 48 x 84 px. A soft glow
  replaced the flat disc behind it, whose hard edge showed once it was bigger. The house is also on Dawn's avoid
  list, so a house object never stands next to it.
- **Scoring.** Any real gate failure now outweighs a near miss on uniqueness, so the nearest miss is kept only
  when nothing passes. Before this, a design with one hard failure could beat it and the post got no cover.
- **Picker efficiency:**
  - type-only designs draw no object, so they are tried once per template x palette, not once per hero;
  - templates are interleaved in the try order, because uniqueness depends mostly on the layout.
- **No cross in the kit.** The kit had a cross object with a glow behind it, which breaks two of the brand's
  don'ts: clip-art crosses, and a glow like a halo. It was removed.
- **The arch is a brand shape, not a kit object.** It lives in `shapes.arch` in brand.json, and every style
  draws it: as the lit window (Lamplight), the house window (Dawn) or the frame (The reference). No kit object
  repeats it, so the picker can never put a window inside a window.
- **Sister data stays out of this repo.** The QW, NW, VB, DW and SV drafts live in scratch only, because this
  repo is public.
- **Old cover files stay on disk.** The first build script deleted a post's previous cover when it wrote a new one.
  It no longer does: 46 redirects in `vercel.json` point at v1 cover URLs, and Google Images and shared links still
  use them.
- **The registry records the object actually drawn.** The script stored the post's ranked object list, not the
  design's, so `objects[0]` could name an object the cover does not show. The neighbour rule reads that field
  (template + object pair), so it now stores the design's list, drawn hero first.

## How it was verified
- `node scripts/cover-engine.mjs test scripts/covers`: 48/48 passed. This covers:
  - the neighbour rule over 60 covers;
  - style shares;
  - every FaithWall template passing every gate;
  - the gates catching bad contrast, a long hook, duplicates and off-brand colours;
  - the mark on every cover and a mark-off render.
- `check scripts/covers`: 0 errors. v1 `build-blog-thumbnails.mjs --dry`: 50 entries OK.
- After the sister styles and risograph were added, the 12 FaithWall covers re-rendered byte-identical (`cmp` on all
  12 files and both sheets), so the sheet Karol sees is what the shipped engine draws.
- Dream print (DreamWall draft): 3 samples, all gates passed, hooks 109-127 px. The DreamWall draft self-test
  passes 46/46.
- The write path, tested on a scratch copy of the repo with `"approved"` set (the real registry stays `null`):
  - without `--from-v1` it refused a post that shows its v1 cover;
  - with it, it wrote the jpg, pointed the post's `meta.image` + `imageAlt` and the listing's `thumbnail` +
    `thumbnailAlt` at it, filled the registry entry, and kept the old jpg;
  - the diff showed text edits on those lines only: `dateModified` and the rest of each file untouched.
- The 12-cover FaithWall sheet: 12 of 12 posts got a cover. The split is 6 Lamplight, 4 Dawn and 2 The reference.
  Hooks run 92-146 px at 1280. Files are 33-83 KB. One post (grief) needed the neighbour rule relaxed one step.
- **The cross-site draft sheet:**
  - 2 covers per site, from each sister's real tokens, fonts, app icon and art, read from their repos without
    writing there;
  - drafts and renders live in scratch only;
  - all 10 sister covers pass every gate through `makeCover`;
  - each sister's draft also passes its own self-test (QW, NW, VB and DW 43/43, SV 42/42).
- **Blind test:** two fresh agents, one at 112 px and one at 640 px. They saw only the marks-off sheet and six
  one-line look descriptions, labelled A-F instead of site names, so a name could not give a topic away.
  - Both named all 12 covers.
  - At 640 px every answer was "high". At 112 px two were "medium": the Vocabee word card (no bee on it) and the
    FaithWall Dawn cover. That led to the Dawn change above.
  - A third fresh agent re-ran the 112 px test on the final render: 12/12 again, the word card now "high". Dawn is
    still "medium" at true 1x: even at 48 x 84 px its window is about 4 x 7 px on a 112 px card. On a phone the
    card is drawn at 2-3x, and at 640 px every answer was "high". Growing the house further would make it compete
    with the hero, so it stays.

## Honest verdict on the FaithWall sheet
Yes, people would click most of these in a 112 px card.
- **What works:** they look like FaithWall, with warm orange light on near-black and the arch from the app icon.
  The hooks read at the phone's 2x/3x card size.
  - The Lamplight covers are the strongest: they echo the app icon.
  - The reference covers (Psalm 91 on cream, Jeremiah 29:11 on dark) are calm and elegant.
  - The new low layout (Christmas, "A child *is born*") adds a centred composition.
- **Weaker:**
  - **Dawn.** Its four covers share one composition at card size: horizon, sun, the house on the hill. Since the
    blind test the lit window reads as the brand's arch even at 1x, but the scenes still differ mostly by object
    and palette. Its files run 82-83 KB against the 90 KB limit.
  - **Low-layout hooks** sit on one or two lines at about 100-110 px, so they read smaller on a card than the
    side layouts (120-160 px).
  - **True 1x.** At 112 px the hooks are small. That is the size itself; on a phone the card is drawn at 2x-3x.

## Honest verdict on the cross-site draft sheet
The six sites now look like six brands, not one machine:

| Site | Look on the sheet |
|---|---|
| FaithWall | warm orange light on near-black, the lit arch window, Gelasio italic accent |
| QuranWall | a fine gold star lattice on indigo and deep purple, a gold star medallion, gold accent word |
| NoteWall | coral, mint and yellow sticky notes pinned on a dark navy desk, teal ticks |
| Vocabee | bright yellow honeycomb or cream, Mel the bee as a sticker, chunky rounded type, no shadows |
| DreamWall | night with an iridescent glow, pinned cards holding its own scene art, sparkles, IRIS gradient italic |
| Samurai Vault | a red sun disc with a keyhole, the helmet guard, woodblock ridges and a double frame, indigo or paper cream |

Weak spots in the drafts, for the sister sessions:
- **Vocabee:** the word card is plain, with no Mel; it was the least obvious cover in the blind test.
- **QuranWall:** files run 87-89 KB of the 90 KB limit.
- **NoteWall:**
  - hooks are 90-113 px in the desk templates;
  - its `daylight-proposed` colour is a proposal, not a brand value.
- **Samurai Vault:**
  - "who" sits close to the sun's edge in one template;
  - the wordmark is set in Rounded Mplus 1c, not drawn from the real wordmark path.

## Still open
- Karol approves (or not) the FaithWall sheet and the cross-site sheet. Nothing switches to v2 before that. The
  sheets are in the hub, `docs/machine-v4/`: `fw-sheet.jpg` and `brand-check-sheet.jpg`, each with a `-cards.jpg`
  version at 112 px card size.
- Sister ports, a later wave: each site copies the engine byte for byte and writes its own `brand.json`, kit or
  art, fonts + OFL, and patterns. The drafts and the port steps are in the hub's shared notes
  (`fw-covers-v2-handover.md`, `fw-covers-v2-drafts/`). Styles from the menu that have no engine yet:
  - line-art, for QW "Gold line";
  - before/after, for NW;
  - blueprint and isometric, for SV.
- In the 12-cover sheet, the 30-cover share window is still mostly v1 iPhone covers, so the share cap does not
  bind yet. Dawn took 4 of 12 against a 25 % weight. Over a full window of v2 covers, the cap holds every style
  within 10 points of its weight.

## Shipped (12-07, 00:24 CET)
- Commit `cb64640` on main (author SlohGPT), rebased on `42df511`, pushed outside the merge-gate window. It holds
  the engine, the FaithWall brand data and kit, the v2 script, the empty registry (`"approved": null`), the covers
  skill's v2 section, this entry and the hub lines.
- Gates on that exact tree before the push:
  - build OK, prerender 63 of 63 pages;
  - `lint-facts --diff origin/main --worktree --dist`: 0 FAIL, 0 WARN;
  - engine tests (`npm run test:engines`): 81 of 81;
  - cover `check`: 0 errors; cover self-test: 48 of 48;
  - typecheck: only the 5 known `src/entry-server.tsx` errors, because this worktree's `node_modules` lacks
    `@types/node` (an environment gap, not code; the commit changes no TypeScript file).
- Vercel: the deployment for `cb64640` reported success at 00:26:55 CET. Live check right after: `/`, `/blog`, the
  Jeremiah 29:11 post and its v1 cover image all 200; the sitemap still lists 63 URLs. Nothing in the site build
  reads the v2 files, so the live site is unchanged and there is nothing to send to IndexNow.
