# 74 — Languages: the shared layer and wave 1 (2026-12-07)

Session: the FaithWall language-layer session, started by the SEO hub session after Karol's 12-07 go on languages
for all six sites. Worktree `laughing-lamport-805274`, branch `claude/languages-layer-f0b254`. Hand-over for the
hub and the sister sites: [`docs/languages-handover.md`](../languages-handover.md).

## What was asked

Build the multi-language layer for faithwall.app as the canonical copy (the sister sites port it by sha256) and
launch wave 1 in nine languages: es, pt, fr, de, it, ru, zh-Hans, pl, ko.

1. URLs `/<lang>/<localized-slug>`, English stays at the root, `<html lang>` per page, hreflang for every twin
   plus `x-default` = English, in the head and in the sitemap, always two-way.
2. Text in per-language data files. The language list in one data file, not in engine code.
3. App Store links with a language suffix on the `ct` token (30 characters at most), room for an optional `ppid`.
4. Engines 1.1.x with tests and new sha256 values: duplicate check and keyword engine per language, index
   governor with a budget per language, page checks for hreflang, `lang` and English left in a translated body.
   Fold in the governor's `--now` fix.
5. The no-price rule in every wave-1 language.
6. Launch order: free tools, home page, guide pages (pillars). Top posts later.
7. Verses from the Bible the app ships in each language. Localize from what people search, do not translate word
   for word. A second, independent read of each language before shipping.

Hard limits: no change at all to the live English `/random-bible-verse` while its drop watch is open (re-check
12-09, deadline 12-15), so its nine twins and its hreflang are built but held. English page bodies stay
untouched (control-group hold until p72). No scheduled-task prompt edits. Karol: "use Fable only".

## What was found

- **Three things change English pages without anyone noticing.** A new element around English markup shifts
  React's `useId` values. JSX text that is split around a placeholder gets `<!-- -->` markers. And the site CSS is
  inlined in every page, so one new CSS class anywhere changes every page, the watched one included. The layer
  therefore uses only classes the English pages already had (inline `style` where needed), and the English pages
  were compared byte for byte with the last main build after every step.
- **Translated pages would have been orphans.** Nothing on the English site linked to them, so the link graph
  could not reach them. English pages that have live twins now show the language links in the footer. That is the
  one visible change on English pages (home, wallpaper maker, five guide pages), next to hreflang in the head.
  Pages without twins, the blog posts and the watched generator page are byte-identical.
- **The English guide pages still hold older lines** that break today's product facts ("daily-rotating widget",
  Focus modes that switch the wallpaper, "prayer widget", "60 seconds"). English bodies were not touched. The
  translated guide pages were written from the product facts instead. Listed as an open point for the English
  sweep (p78).
- **Four Bibles have one name, not two.** For Russian, Chinese, Korean and nearly Portuguese the long name and
  the short label of the Bible are the same, so a sentence with both would print the name twice. The file check
  lets a translation keep either placeholder.
- **A lettering font can lack a script.** One lettering style of the wallpaper maker has no Chinese or Korean
  glyphs. A language file can hide styles (`$hidden…` lists), zh-Hans and ko hide that one, and the maker draws
  every script with a font that has it.
- **The keyword engine's daily cap is hard (15 requests).** Nine more autocomplete markets would cut the US
  market from 15 to 6 a day. Not done: the per-country wording for this launch came from a one-off autocomplete
  read per country and from the App Store listing in each language. The market list is in the hand-over as an
  open decision.
- **The governor's `--now` wrote the real state file.** Fixed in 1.1.0: `--now` without `--gsc-dir` is a preview
  and writes nothing. Checked: a preview run left both private files untouched.

## What was decided, and why

- **One data folder is the contract** (`src/data/i18n/`): `languages.json`, `routes.json`, `site.json`,
  `ppid.json`, `bible-books.json`, `price-words.json`, `untranslated-allow.json`, and one folder of text files per
  language. No engine and no component holds a language list. Why: the sister sites copy the engines unchanged
  and write only their own data.
- **A page is held by one line of data.** `routes.json` → `random-verse` → `"held": "drop-watch"`. A held page
  is not routed, not prerendered, not in the sitemap and not linked (links to it render as plain text), and its
  English page gets no hreflang and no language links. Removing the line is the whole release.
- **Nothing that exists in a language is ever removed** (standing rule, Karol 12-07, relayed by the hub: "Don't
  remove any translations from now on from any apps. Keep everything like it is."). It holds for the sites too: a
  live translated page or language is never deleted, unrouted or switched off. A weak page is fixed or set to
  `noindex`; a credit gap is fixed by adding the credit. Written into `SEO-STRATEGY.md` (Languages block) and the
  hand-over (port steps, prompt changes).
- **Slugs are ASCII.** Latin-script languages get localized slugs built from the phrase people search, Russian is
  transliterated, Chinese and Korean keep the English slugs. Why: safe in every tool that touches a URL; revisit
  when a language has search data.
- **A typo in a Bible's data is fixed by a listed correction**, never by hand (`bible-fixes.json`: where, from,
  to, why). The verse script applies it and stops if the Bible data no longer has the typo. Three today.
- **Numbers follow the language.** "1.000+" and "4,6" in German, "1000+" in Spanish, Polish and Russian. One
  helper without `Intl`, so the server and every browser print the same text. English is untouched.
- **Tokens: base token plus `-<code>`.** No new base tokens. The longest is 24 characters. The facts lint fails a
  translated page without the suffix and an English page with one. The desktop QR hand-off keeps `web-handoff`.
- **Verses are never typed.** A verse object holds `$v` (book:chapter:verse) and a script fills `ref` and `text`
  from the app's Bible for that language, with that Bible's own numbering. A check compares every verse word for
  word before the build. English keeps the KJV.
- **Bible rights wording per language.** "Public domain" is said only for the Spanish RV1909, the French Darby,
  the Russian Synodal and the Chinese Union Version. Portuguese carries the Bíblia Livre's Creative Commons credit
  line. German, Italian, Polish and Korean make no rights claim. Spanish is labelled RV1909, never RVR.
- **The translated generator is its own, smaller page.** It draws from the same 100 verses in 10 themes as the
  English "By topic" list, in the language's Bible. It has no whole-Bible and no chapter mode, and its text says
  so. Why: the English page must not be touched, and a full Bible per language is a larger build.
- **No-price rule for translations, two shapes.** In files that mirror English key by key, a "free" or price
  word may stand only where the English string has one of the same kind. In guide pages (written per country) no
  such word at all, unless the sentence is about another app. Verses are exempt (German "preisen").
- **The governor gives each language its own budget.** A translated twin never counts against new English posts.
  Caps in `languages.json`: one translated post per language per day, nine over all languages.
- **Guide pages are localized, not mirrored.** Each language has its own section list, written from the product
  facts and the country's search wording. They are checked by shape, not key by key.

## What was built

**Data contract** (`src/data/i18n/`): `languages.json`, `routes.json`, `site.json` (storefront, Bible and number
format per language), `ppid.json` (empty), `bible-books.json`, `bible-fixes.json`, `price-words.json`,
`untranslated-allow.json`, the English template text in `en/` (ui, article, home, wallpaper-maker, random-verse,
random-verses) and one folder per language with the same files plus five guide pages.

**Runtime** (`src/i18n/`, `src/pages/Localized.tsx`, `LanguageSwitcher.tsx`): language from the URL, text bundles
loaded per language and file, twins and hreflang, App Store link per storefront with the language token, inline
markup, placeholders, numbers written the way the language writes them ("1.000+", "4,6").

**Build scripts:** `check-i18n.mjs` (runs first in the build), `i18n-verses.mjs` (fill and check verses from each
language's Bible; applies the listed corrections of `bible-fixes.json`), `i18n-lib.mjs`, and language support in
`prerender.mjs`, `generate-sitemap.mjs` and `lint-facts.mjs`.

**Shared engines** (sha256, first 12 characters): `seo-lang.mjs` 1.0.0 `50a497113189` (new), `index-governor.mjs`
1.1.0 `76b94ecd6495`, `dedupe-check.mjs` 1.1.0 `d62ff3d04bfc`, `page-checks.mjs` 1.1.0 `f4f58ef959ea`,
`keyword-research.mjs` 1.3.0 `996ed0e0a7ee`, `lint-i18n.mjs` 1.0.0 `4b9fcebc9770` (new). `link-graph.mjs` 1.1.0
is unchanged. 140 engine tests, 108 keyword self-test cases.

**Campaign tokens.** No new base token. On a translated page every token gets `-<code>`:
`web-home-hero-<code>`, `web-site-<code>`, `web-pillar-<code>`, `web-maker-<code>`, `web-random-<code>` (held),
`web-smart-banner-<code>`, and for later translated posts `web-blog-body-`, `web-blog-mid-`, `web-blog-end-`,
`web-blog-sticky-`, `web-cmp-<code>`. Codes: es, pt, fr, de, it, ru, zh-hans, pl, ko. Longest: 24 characters.

**Pages.** 63 translated pages go live: home page, wallpaper maker and five guide pages in nine languages. The
nine generator pages are written, read a second time and held. Slugs (Chinese and Korean keep the English ones):

| Page | es | pt | fr | de | it | ru | pl |
|---|---|---|---|---|---|---|---|
| `wallpaper-maker` | `fondos-de-pantalla-cristianos` | `papel-de-parede-com-versiculo-biblico` | `fond-ecran-verset-biblique` | `christliche-hintergrundbilder-bibelvers` | `sfondi-con-versetti-biblici` | `hristianskie-oboi-na-telefon` | `tapety-chrzescijanskie-na-telefon` |
| `random-verse` (held) | `versiculo-de-la-biblia-al-azar` | `versiculo-aleatorio-da-biblia` | `verset-biblique-aleatoire` | `bibelvers-ziehen` | `versetto-della-bibbia-a-caso` | `sluchainyi-stih-iz-biblii` | `losuj-cytat-z-biblii` |
| `daily-scripture-lock-screen` | `versiculo-del-dia-pantalla-de-bloqueo` | `versiculo-do-dia-tela-de-bloqueio` | `verset-du-jour-ecran-verrouille` | `bibelvers-des-tages-sperrbildschirm` | `versetto-del-giorno-schermata-di-blocco` | `stih-dnya-iz-biblii-na-ekrane-blokirovki` | `slowo-na-dzis-ekran-blokady` |
| `prayer-life-iphone` | `vida-de-oracion-iphone` | `vida-de-oracao-iphone` | `vie-de-priere-iphone` | `gebetsleben-iphone` | `vita-di-preghiera-iphone` | `molitvennaya-zhizn-iphone` | `zycie-modlitewne-iphone` |
| `faith-based-productivity` | `productividad-cristiana` | `produtividade-crista` | `productivite-chretienne` | `christliche-produktivitaet` | `produttivita-cristiana` | `hristianskaya-produktivnost` | `chrzescijanska-produktywnosc` |
| `bible-study-tools-ios` | `estudio-biblico-iphone` | `estudo-biblico-iphone` | `etude-biblique-iphone` | `bibelstudium-iphone` | `studio-biblico-iphone` | `izuchenie-biblii-iphone` | `studium-biblii-iphone` |
| `christian-app-comparisons` | `comparativa-apps-cristianas` | `comparativo-apps-cristaos` | `comparatif-applications-chretiennes` | `christliche-apps-vergleich` | `confronto-app-cristiane` | `sravnenie-hristianskih-prilozhenii` | `porownanie-aplikacji-chrzescijanskich` |

**Bibles** (the ones the app ships): es Reina-Valera 1909, pt Bíblia Livre (with its credit line), fr Darby, de
Schlachter 1951, it Riveduta 1927, ru Synodal, zh-hans Chinese Union Version, pl Uwspółcześniona Biblia Gdańska,
ko Korean Revised Version. English keeps the KJV.

## Search words used

The SEO hub read Google autocomplete and Keyword Planner per country on 12-07 (private folder; only words here).
Titles, H1s, slugs and one FAQ per tool were built on them instead of translating the English wording:

- **Generator:** es "versículo de la Biblia al azar", pt "versículo aleatório" (with "caixinha de promessas" as
  a comparison), fr "verset biblique aléatoire", de "Bibelvers ziehen", it "versetto della Bibbia a caso",
  ru "случайный стих из Библии", zh-hans "圣经金句", pl "losuj cytat z Biblii", ko "말씀 뽑기".
- **Daily guide:** es "versículo del día", pt "versículo do dia", fr "verset du jour", de "Bibelvers des Tages",
  it "versetto del giorno", ru "стих дня из Библии", zh-hans "每日经文", pl "słowo na dziś", ko "오늘의 말씀". The
  phrase names the topic only: each guide says in its first paragraph that the user chooses the verse.
- **Wallpaper maker:** es "fondos de pantalla cristianos", pt "papel de parede com versículo", fr "fond d'écran
  verset biblique", de "christliche Hintergrundbilder", it "sfondi con versetti biblici", ru "христианские обои",
  zh-hans "圣经经文壁纸", pl "tapety chrześcijańskie na telefon", ko "성경 구절 배경화면".
- Left out: price words, other brands (the German "Tageslosung" is named once as something else people know),
  year-stamped phrases, and widget phrases (searched too little everywhere).

## The second read (quality gate)

Three fresh reviewers, three languages each. A reviewer got the translated files and the product facts, not the
English source. It back-translated the home page and the two tool pages line by line, marked each line as
wrong, unnatural or fine, fixed what was plainly wrong or unnatural, and left choices for a decision. Its notes
stayed outside the repo.

- **No wrong product claim in any language.** Every page says the user picks the verse, the wallpaper stays
  until it is changed, and the widget's auto-rotation is optional and off by default.
- **Fixed by the reviewers** (wording that read translated, wrong register, Apple menu names, search words):
  Spanish 30 lines, Portuguese 21, Italian 31, Russian 21, Chinese 14, Korean 30. French, German and Polish:
  see the last part of this entry.
- **Decided after the read:**
  - Kept, because the English page says the same: the home page tile "daily reminders", the Home Screen widget
    mention, the web tools' "no sign-up, nothing is sent" lines, "1000+" written with a plus.
  - The wallpaper pack's name in each language is the app's own (its `Localizable.strings`), also where a
    reviewer found it odd (French "Fonds de foi", German "Glaubens-Hintergründe"). A wording point for the app.
  - Search words added where a reviewer found a phrase people type missing from the visible page: Portuguese
    "papéis de parede cristãos" and Italian "sfondi cristiani" in the gallery heading, Italian "frasi della
    Bibbia" in one generator heading and "blocco schermo" once in the daily guide, Korean "아이폰" in the first
    sentence of the maker and the daily guide, 추천 / 推荐 in the Korean and Chinese comparison title tags.
  - Portuguese "Miquéias" became "Miqueias" (today's spelling) in `bible-books.json`.
  - The Korean Bible keeps the app's name 개역성경.
- **Slips in the Bibles' digitized text.** The reviewers found typos next to parts the site showed, and the
  first draft had avoided several by showing only a part of the verse. Decision: correct them through the
  listed corrections (`bible-fixes.json`, now 44 entries with a reason each) and show the whole verse again.
  Portuguese 8 verses, Italian 3, Korean 2. Chinese: in the 24 verses the site shows, 著 became 着, the
  box-drawing line became a dash and the corner quotation marks became “ ” and ‘ ’; a quotation mark that
  opens or closes outside the shown verse is not shown. `i18n-verses.mjs` now replaces every occurrence of a
  listed slip in its verse. The app's own data is unchanged (never edited from here): list for the app's owner
  in the hand-over, open point 13.
- **Verses in plain list lines.** The lock-screen guide lists eight short verses per language as plain lines.
  The verse check does not read those, so a one-off script compared all 72 with the Bibles: 0 differ after the
  two Chinese lines got the same 着 correction (hand-over, open point 19).
- **French, German, Polish** (the third reviewer, done last): 145 lines fixed (French 48, German 51, Polish
  46). The typical finds: an iPhone menu item quoted with the wrong words (French « Utiliser en fond d’écran »,
  Polish "Tryb skupienia" and "Własny"), a word-for-word verb for setting a wallpaper (German "anwenden", Polish
  "stosuje"), FaithWall with two genders in French. Decided after the read:
  - The reviewer asked whether the "daily reminders" tile is a false claim. Checked in the app's code
    (read-only): the app schedules daily reminders, and the sample notification on the tile is the app's own
    text in each language (its `Localizable.strings`). The tile stays.
  - The example name of a Focus mode in French became « Recueillement » ("Temps calme" is first of all the nap
    time at nursery school). The French gallery heading now says "fonds d’écran chrétiens".
  - German and Polish quote the Safari menu item as iOS 16 and later show it („In Fotos sichern“, „Zachowaj w
    Zdjęciach”), like the French and Russian pages. The English page still says "Add to Photos" (body on hold).
  - Left as they are: three typed dots instead of the ellipsis sign (all languages together or none), the
    sentence about "a minute someone wants to sell you" (the author's image), Polish "odniesienie" for a Bible
    reference, the German mention of the Herrnhuter "Tageslosung" (one mention, as something else people know).
- **Verse notes that are not faults** (all languages): a shown part can start with a small letter or end
  without a full stop, because it is cut from a longer sentence of that Bible; Titus 2:13, Romans 12:12 and
  Ephesians 5:20 are sentence parts in most editions; a range of two verses can show a capital after a
  semicolon (Polish Galatians 5:22-23) because the edition starts every verse with a capital. The same list of
  100 verses is used in every language, as on the English page.

## How it was verified (before the merge)

One script ran every step on the finished branch and printed each step's own exit code (no gate was piped
into `tail`). All steps passed:

- **Build:** `npm run build` exit 0, 127 routes plus the 404 page (64 before). Build time on this Mac: 8.3 s,
  8.7 s and 11.5 s in three runs, against 4.5 s for the English-only site. A second build leaves the tree clean
  (the sitemap is stable).
- **English pages untouched:** all 65 English HTML files compared byte for byte with the build of main: 65
  identical, counting hreflang lines in the head as the only allowed difference. `/random-bible-verse` is fully
  identical: no hreflang, no language links.
- **Language files:** `check-i18n` 9 languages, 99 files, 0 warnings. Verses: 1188 checked against the nine
  Bibles, 0 differ. No-price rule (`lint-i18n`): 0 hits.
- **Gates:** `npm run gates` exit 0. Duplicate check 0 FAIL. Page checks 127 pages, 0 FAIL (hreflang complete
  and two-way, `html lang` right, no English left in a translated body); 28 WARN, all the old quick-answer
  notes on unchanged English posts.
- **Facts:** `npm run lint:facts` 0 FAIL, `--all` 0 FAIL, `--dist` 0 FAIL (tokens with the language suffix,
  one app node per language home page).
- **Link graph:** exit 0, 0 orphans. New WARN: "no BreadcrumbList" on the nine language home pages (hand-over,
  open point 9).
- **Engines:** `npm run test:engines` 140 tests pass, keyword engine self-test 108 of 108, `kw:check` 0 fail.
- **Typecheck:** 5 errors, all the known ones in `src/entry-server.tsx` (the baseline).
- **Phone width:** all 63 translated pages opened at 375 px in headless Chrome over CDP: no sideways scroll,
  no console error, the right `lang` on each page. Titles and meta descriptions: none over length.
- **Sitemap:** 127 URLs, 770 `xhtml:link` lines; the generator's row is unchanged.

## Merge and live checks

- **Merged** to main with `--no-ff` at 21:12 CET on 2026-12-07 (outside the 07:30-11:00 window; the main
  checkout was clean and at origin/main): merge commit `bda2d62`. Pushed as SlohGPT with the one-off credential
  helper. **Vercel:** status `success` on the sha 22 seconds after the deployment started (the same half minute
  as an English-only deploy; the 63 extra pages do not show in the deploy time).
- **Live page checks** (`page-checks --live`): 127 pages, 0 FAIL; `hreflang` and `html-lang` 0 FAIL, 0 WARN.
- **hreflang two-way, checked a second way:** a script fetched all 70 live pages that have twins (7 English,
  63 translated), read the 11 alternates of each (nine languages, `en`, `x-default`) and followed every one
  back: 0 missing return links, 0 alternates that are not live pages, 70 canonicals right.
- **`/random-bible-verse` (drop watch):** live page has 0 hreflang lines and 0 language links. Compared with
  the build of main from before the merge: the same HTML, apart from three things that differ between this Mac
  and the live site on every deploy (asset file names, the `-webkit-` prefix lines the autoprefixer on Vercel
  adds, Cloudflare's e-mail rewrite in the footer). The nine held twins answer 404; none is in the sitemap.
- **Sitemap live:** 127 URLs, 770 alternates.
- **One page per language fetched and read:** Spanish, German and Chinese home pages, Portuguese, Italian and
  Polish wallpaper makers, French and Korean daily guides, Russian prayer guide. Each has its language in
  `<html lang>` and `og:locale`, its own title and H1, App Store links to its storefront with the language
  suffix on the token (`web-home-hero-es`, `web-maker-pt`, `web-pillar-fr` …) and the Smart App Banner token
  of its language.
- **English pages hydrate as before** (home, generator, maker, a guide, the blog index opened at phone width:
  no console error, no language links on the generator).
- **IndexNow** `--all`: 200 OK.
- **Annotation row** written for `bda2d62` (template change: hreflang and footer language links on seven
  English pages; 63 new URLs).

## Commits (branch `claude/languages-layer-f0b254`, all in merge `bda2d62`)

- `94796f9` docs: journal 74 and the languages hand-over (before the merge); SEO-STRATEGY languages block
- `5a834c1` i18n: second read of fr, de, pl
- `d5c1fef` i18n: second read of es, pt, it, ru, zh-hans, ko; listed corrections for slips in the Bibles' text
- `9eac870` lint-facts: moved text is not a new claim, English fact rules leave translated files to their own rule
- `66f9ecf` i18n: wave-1 text in nine languages (before the second read), slugs from the phrases people search
- `feff8aa` i18n: numbers follow the language, listed corrections for typos in a Bible's data
- `04c460e` engines: languages (seo-lang 1.0.0, governor 1.1.0, dedupe 1.1.0, page-checks 1.1.0, keyword engine 1.3.0)
- `88687e4` i18n: English pages with published twins link to them in the footer (pages without twins unchanged)
- `aa5070c` wip(i18n): a language whose Bible has one name may keep either name placeholder
- `7f327df` wip(i18n): guide pages carry no free word in the closing card text either
- `200ecc3` wip(i18n): no-price rule in nine languages, lint-facts knows language tokens and one app node per language home, build starts with the language file check
- `68293d2` wip(i18n): translated random verse page (held), its verse list in nine languages, language file check
- `de5e9d9` wip(i18n): English pages byte-identical again (no new CSS classes, maker text pieces as before)
- `b996894` merge(i18n): wallpaper maker reads its text from the language files
- `1443d81` i18n(maker): wallpaper maker reads its text from a language file and draws every script
- `8831ecf` wip(i18n): one placeholder helper, guide pages reuse the shared install line, showcase check leaves the entry chunk
- `88d63cb` merge(i18n): home page and shared chrome read their text from the language files
- `804586f` wip(i18n): verse tool (fills verses from each language's Bible, native numbering) and book names
- `d5f1e1b` i18n(home): home page and shared chrome read their text from en/ui.json and en/home.json
- `3318c14` wip(i18n): guide pages render from language files (article strings, LocalPillar)
- `d68ca7e` wip(i18n): language routing core (languages, routes, context, hreflang at prerender)

## Still open

The full list with reasons is in `docs/languages-handover.md`, section 9. The ones that need someone:

1. **Generator twins.** Built, translated, reviewed, held. Release only when the drop watch on
   `/random-bible-verse` closes as recovered (re-check 2026-12-09, deadline 2026-12-15): hand-over section 7.
2. **Scheduled task prompts** need the changes of hand-over section 6 (not edited here, as agreed).
3. **Top posts** are not translated. Pick them per language folder from Search Console once the folders have data.
4. **For the app's owner:** the slips in the Bibles' data (hand-over 9.13) and the pack names a reviewer found
   odd in French and German. The app repo was not touched.
5. **For the sister sites:** port steps in hand-over section 5, engine sha256 values in section 3.
6. **One look on a device per language** at Apple's menu names (hand-over 9.14).

## Night of 12-07, part 2: the hub's three follow-ups

The hub checked the merge from outside and found one gap: language home pages were linked from the English
home page only. Karol lifted the evening's budget hold about 22:00 (relayed by the hub: "you have a great night
in front of you to build everything"). The hub asked for three units in order, each merged and checked live on
its own: (1) footer links, (2) the prompt changes of hand-over section 6, (3) wave 2.

### Unit 1: every page links the language home pages (`d8d5008`, live 12-07 21:54 CET)

- **Asked:** every English page, also one without a twin (`/blog`), links the nine language home pages; every
  translated page links all language homes.
- **Built:** `src/components/LanguageSwitcher.tsx` now writes up to two footer rows. Row 1 is unchanged (this
  page in its languages, only when it has twins). Row 2 is new: "FaithWall:" plus the home page in all ten
  languages, on every page that is not itself a home page. `isHeld()` in `src/i18n/routes.ts`: a page whose twins
  are held renders no language links at all. No new text to translate (the row's name is the brand), no CSS
  change (only classes already in use, the margin is an inline style).
- **Drop watch kept:** `/random-bible-verse` is the one page without the row. Compared with the build before the
  change (asset hash names normalised): that page identical, the other 126 pages differ inside `<footer>` only.
- **Verified:** build 127 routes, check-i18n, verses, lint-i18n, gates, lint-facts (`--all`, `--dist`), link
  graph (0 orphans), engine tests, kw check: all exit 0; typecheck 5 (baseline). One look at 375 px: two centred
  rows, wrapping cleanly. Live: all 127 sitemap URLs fetched, each footer has the ten home links, the watched
  page has none; `page-checks --live` 0 FAIL. Proof: `curl -s https://faithwall.app/blog | grep -o
  '<footer.*</footer>' | grep -o 'href="/\(es\|pt\|fr\|de\|it\|ru\|zh-hans\|pl\|ko\)"' | sort -u | wc -l` gives 9.
- **Annotation:** row `2026-12-07,d8d5008` (footer template change, sitewide) in the private annotations file.

### Unit 2: the language lines in the FaithWall task prompts (12-07, about 22:40 CET)

- **Asked (hub, under Karol's "Everything is up to you"):** put the prompt changes of hand-over section 6 into
  every copy of the FaithWall task prompts, plus the hub's LANGUAGES step
  (`seo-command-center/docs/languages-refresh-step.md`). My first brief had forbidden prompt edits; the hub lifted
  that for this unit and reports it to Karol.
- **Files (six, under `~/.claude/scheduled-tasks/`):** `faithwall-seo-autopilot-local`, `faithwall-merge-bot-work`,
  `faithwall-seo-refresh`, and the `-2` copy of each (the second account). There are no other FaithWall copies of
  these three tasks. The cloud routine `faithwall-seo-autopilot` has no local prompt file and was not changed.
- **How:** insert-only. No existing line was changed, so there is no old line to put back. Every new line carries
  the tag `[LANG-2026-12-07]`. **To undo:** delete every line with that tag; the files are then byte for byte the
  backups (checked for all six). Backups: `~/.claude/keyword-planner/state/prompt-backup-2026-12-07-fw-languages/`.
  No task's time, folder, model or permission mode was touched.
- **What went in:** autopilot: a LANGUAGES rules line (mirror English text in nine files, verses never typed,
  never remove, generator twins held), step 1c LANGUAGE PACE (`index-governor.mjs --languages`), the hub's
  "translation batch" item type, step 4b LANGUAGE CHECKS. Merge gate: one LANGUAGES line in the verify step.
  Refresh: step b9 LANGUAGES (the hub's text with FaithWall's folder, `--site fw`, drop step b7, plus "read each
  language folder as its own group" and the never-remove and hold rules), one line under the cohort read-out
  (English only), one report line.
- **Checks:** `lint-facts --prompts` on the six files: 0 FAIL, 0 WARN before and after (exit 0 both times). The
  two copies of each task still differ only in the lines they differed in before. The commands the new lines
  name (`check-i18n`, `lint-i18n`, `i18n-verses check`, `index-governor --languages`) all run and exit 0 today.

| File | sha256 before | sha256 after | lines added |
|---|---|---|---|
| `faithwall-seo-autopilot-local` | `0ca90d58c64a` | `5ccbd68c80a6` | 4 |
| `faithwall-seo-autopilot-local-2` | `100bcda5e60c` | `20fbff0146f2` | 4 |
| `faithwall-merge-bot-work` | `514dfade9b6b` | `7a1c70b8629b` | 1 |
| `faithwall-merge-bot-work-2` | `f8884b788d1f` | `063399f4392f` | 1 |
| `faithwall-seo-refresh` | `6edf056d0b7a` | `aa5ca8effe58` | 3 |
| `faithwall-seo-refresh-2` | `0602ac719d53` | `62169ccd6b81` | 3 |

The inserted lines, in full (each heading says which task and after which existing line; the `-2` copies got
the same lines):

````text
### faithwall-seo-autopilot-local | after the line starting "- Product facts come from src/data/facts.jso"
   - LANGUAGES [LANG-2026-12-07] (docs/languages-handover.md): the site has translated pages in nine languages under /<lang>/ (text in src/data/i18n/<code>/, paths in src/data/i18n/routes.json, the language list in src/data/i18n/languages.json). A change to an English template text file (src/data/i18n/en/*.json) must be mirrored in all nine language files in the same branch, or the build stops at check-i18n. Verse text in a translated file is never typed: the entry names the verse and `node scripts/i18n-verses.mjs fill` writes the text from the Bible the app ships for that language. The rules of this step hold in every language; `node scripts/lint-i18n.mjs` checks the translated files. NEVER REMOVE (standing rule, Karol 2026-12-07): no run deletes, unroutes or switches off a translated page or a language that is live. A weak translated page is fixed or set to noindex; a licence or credit gap is fixed by adding the credit. The nine language twins of /random-bible-verse stay held (`"held": "drop-watch"` on `random-verse` in src/data/i18n/routes.json) until the drop watch closes as recovered: never remove that flag in a run, and never change the English /random-bible-verse while the watch is open.

### faithwall-seo-autopilot-local | after the line starting "1b. PACE (machine v4, 2026-12-06, SEO-STRATE"
1c. LANGUAGE PACE [LANG-2026-12-07]: run `cd "/Users/carly/GITHUB REPOS/fw-autopilot-wt" && node scripts/index-governor.mjs --languages`. It prints the line of step 1b and one more line per language, `governor: lang=<code> tier=<tier> allowed=<n>`. A translated page counts against the line of its own language, never against N; N stays what step 1b says. A language with no line has allowed 0. The privacy rule of step 1b holds here too: the report names tier and allowed only.

### faithwall-seo-autopilot-local | after the line starting "- data-study → only if the notes contain Kar"
   - translation batch [LANG-2026-12-07] → LANGUAGES (SEO hub, guide /Users/carly/GITHUB REPOS/seo-command-center/docs/languages-refresh-step.md): a queue item may be a translation batch (it names an English page, a language and a local word). Build it only if that language's line from step 1c says allowed 1 or more today, and never more batches than the line allows. Write the page from the English page and the brief, not word for word: the title, H1 and slug carry the item's local word exactly as written (the brief is ~/.claude/faithwall-gsc/kw/demand/YYYY-MM/lang/<code>.md; read its "Cover:" notes for what the page must answer). Facts, numbers and feature names come from src/data/facts.json, as on the English page. Scripture is quoted from the translation the app ships for that language, with the credit its licence asks for (never typed: `node scripts/i18n-verses.mjs fill`). No price, subscription or trial wording in any language; the download line stays only where the English page has it. Link only to pages of the same language; a page with no translation yet is linked in English. Then run the language checks of step 4b, the facts lint, the quality gates and the build of step 4; any FAIL stops the item, as for an English post. Never touch a page under a drop watch. Add the annotations.csv row (date, language, pages). Nothing from the brief but the words and their bands goes into the repo. A translation batch adds no second English post: it is the day's item for that language.

### faithwall-seo-autopilot-local | after the line starting "4. VERIFY before committing: every touched J"
4b. LANGUAGE CHECKS [LANG-2026-12-07]: `npm run build` now starts with check-i18n. A failure there is a language-file problem (a key missing or misplaced in one of the nine languages), not a code fault: fix the language files or abort the item. When the diff touches src/data/i18n/, also run `cd "/Users/carly/GITHUB REPOS/fw-autopilot-wt" && node scripts/lint-i18n.mjs > /tmp/fw-autopilot-li.txt 2>&1; echo "exit=$?"; tail -20 /tmp/fw-autopilot-li.txt` and `cd "/Users/carly/GITHUB REPOS/fw-autopilot-wt" && node scripts/i18n-verses.mjs check > /tmp/fw-autopilot-iv.txt 2>&1; echo "exit=$?"; tail -20 /tmp/fw-autopilot-iv.txt`; both must print exit=0 (fix the text or abort the item; never edit the scripts or the word lists to make a check pass). The verse check needs the Bible cache in ~/.claude/faithwall-gsc/bibles: when that folder is missing, skip the verse check and say so in the report. The facts lint of step 4 (`--diff`) already runs the language rule.

### faithwall-merge-bot-work | after the line starting "- Prose rule (Karol 2026-11-17): in post, pi"
      - LANGUAGES [LANG-2026-12-07] (docs/languages-handover.md): `npm run build` now starts with check-i18n; a failure there is a language-file problem, not a code fault, and fails verification. When the branch touches src/data/i18n/, also run `node scripts/lint-i18n.mjs > /tmp/fw-gate-li.txt 2>&1; echo "exit=$?"; tail -20 /tmp/fw-gate-li.txt` and `node scripts/i18n-verses.mjs check > /tmp/fw-gate-iv.txt 2>&1; echo "exit=$?"; tail -20 /tmp/fw-gate-iv.txt`: exit 1 fails verification. The verse check needs the Bible cache in ~/.claude/faithwall-gsc/bibles: when that folder is missing, skip it and say so at the TOP of the report. The facts gate (`--diff`) already runs the language rule. A translation batch must stay inside its language's line of `node scripts/index-governor.mjs --languages` (`governor: lang=<code> tier=<tier> allowed=<n>`); a translated page never counts against new English posts. NEVER REMOVE (standing rule, Karol 2026-12-07): no run deletes, unroutes or switches off a translated page or a language that is live. A weak translated page is fixed or set to noindex; a licence or credit gap is fixed by adding the credit. A branch that does any of that fails verification, also when every check passes. The nine language twins of /random-bible-verse stay held (`"held": "drop-watch"` on `random-verse` in src/data/i18n/routes.json) until the drop watch closes as recovered: never remove that flag in a run, and never change the English /random-bible-verse while the watch is open. A branch that does either fails verification.

### faithwall-seo-refresh | after the line starting "b8. CHATGPT PROBE (weekly ChatGPT check, 202"
   b9. LANGUAGES [LANG-2026-12-07] (SEO hub, guide /Users/carly/GITHUB REPOS/seo-command-center/docs/languages-refresh-step.md): this site has pages in other languages (src/data/i18n/languages.json; a language with status "held" is not built, so leave it out of everything below). (1) READ. Open the hub's monthly language read, /Users/carly/GITHUB REPOS/seo-command-center/reports/languages/YYYY-MM.md (the newest month, this site's section): per language the impressions and clicks of its pages, how much of the home countries' searches land on them, and the flags. Then run `npm run governor -- --languages` and note each line "governor: lang=<code> tier=<tier> allowed=<n>". Read Search Console per language folder (/es/, /pt/, /fr/, /de/, /it/, /ru/, /zh-hans/, /pl/, /ko/) as its own group; never mix translated pages into the English numbers or into the control-group and cohort read-out of step e. (2) WORDS. For each live language read its brief, ~/.claude/faithwall-gsc/kw/demand/YYYY-MM/lang/<code>.md (the newest month). "The word for each page" is the word locals type for each tool and page. A translated page takes that word as it is for its title, H1 and slug; never a word-for-word translation of the English title. "Top phrases", the "Cover:" notes and "Seasons" give the next pages; a season page needs its publish-by date. Never copy a phrase from "Left out" (price words, other brands). Bands (10-100, 100-1k, 1k-10k, 10k+) may go into the repo; raw numbers never. No brief for a language means no new items for it this week: say so in the report. (3) QUEUE. Add translation batches to src/data/seo-priorities.json inside the governor's numbers: per language at most its "allowed" a day, all languages together at most translations.maxPerDayAllLanguages of languages.json. A language with allowed 0 gets no new item. Order: the tools and the home page first, then the guides, then posts by the clicks of their English page. Each item names the English page, the language, the local word from the brief and a not_before date, so the daily runs spread them out. Translate only a page whose English page is indexed. (4) DROP WATCH. Never queue or edit a page that is under a drop watch (step b7). An open watch whose id ends in "-english-pages" means the English pages fell while language pages went out: queue no new language batch until it closes, and write that in the report. A language page younger than 21 days is not a drop. (5) FLAGS from the read. "only N% of the home-country impressions land on the pages": check hreflang on one page and whether its title uses the brief's word; fix through the queue. "had impressions and none now": run the drop doctor and URL Inspection on one page before anything else. "English pages are at N%": run `node "/Users/carly/GITHUB REPOS/seo-command-center/tools/drop-doctor.mjs" scan --site fw` (read its exit code plainly, never through a pipe) and queue no new language batch this week. (6) HOLD A LANGUAGE. A language whose pages are older than 8 weeks and still get almost nothing from its home countries: stop queueing it, write one TODO-KAROL.md line without numbers ("<language>: no local reach after 8 weeks, hold?"), and go on with the others. Only Karol sets a language to "held". (7) Every batch gets one row in annotations.csv (date, language, pages), so the drop doctor can see it. (8) NEVER REMOVE (standing rule, Karol 2026-12-07): no run deletes, unroutes or switches off a translated page or a language that is live. A weak translated page is fixed or set to noindex; a licence or credit gap is fixed by adding the credit. The nine language twins of /random-bible-verse stay held (`"held": "drop-watch"` on `random-verse` in src/data/i18n/routes.json) until the drop watch closes as recovered: never remove that flag in a run, and never change the English /random-bible-verse while the watch is open.

### faithwall-seo-refresh | after the line starting "- COHORT READ-OUT (first run on or after 202"
      - LANGUAGE PAGES [LANG-2026-12-07]: the cohort and control-group read-out is English only. Leave every URL under a language folder (/es/, /pt/, /fr/, /de/, /it/, /ru/, /zh-hans/, /pl/, /ko/) out of it; those pages are read in step 3b9 as their own groups.

### faithwall-seo-refresh | after the line starting "- ChatGPT probe (3b8): per question, is Fait"
   - Languages (3b9) [LANG-2026-12-07]: per language its tier and allowed number, pages live, flags from the monthly read, items queued this week; a language on hold or waiting for a brief; [U] when the read is older than 35 days
````

- **For the hub's table** in `languages-refresh-step.md` (the hub's file, not edited from here): FaithWall, in
  the refresh since 2026-12-07 (step b9), in the autopilot since 2026-12-07 (rules line, 1c, translation batch
  item, 4b).
- **Seen, not changed:** the refresh's Google-change watch (step 4) still says to ignore `hreflang` news. The
  site uses hreflang now, so that word should come out of the ignore list.

### Unit 3: wave 2, the first translated post (commit `cae48f4`, live 2026-12-07 22:24 CET)

**Asked (the hub, about 22:00):** "Then wave 2 by your own ranking from hand-over section 9 and the per-language
briefs (more pages and guides in the nine languages). The generator twins stay held until the drop watch closes."

**Decided.** The five guides and the two tools are translated; the generator is held. What is left on the
English site are the posts, so wave 2 starts with posts. The first one is the New Year verses post: it is in
season now, and eight of the nine briefs carry a New Year phrase (Italian does not, so Italian has no version).
The governor allows one translated post per language per day, so one post in eight languages is the whole pace
for 12-07.

**Built.**

- A page type `post` in `routes.json` (fields `guide` and `paths` under `/<lang>/blog/`). It reuses the guide
  template (`LocalPillar` with `kind="post"`, `PillarPageView` with a `post` prop): own breadcrumb home > guide >
  post in the page and the schema, the guide's name as kicker, no header figure, blog tokens
  (`web-blog-mid-<code>`, `web-blog-end-<code>`, `web-blog-sticky-<code>`). No new CSS class and no CSS change
  (drop watch). `check-i18n` and `lint-i18n` (now 1.0.1, sha256 `3c2b2cdbdde1`) read `post-*.json`; the sitemap
  gives posts priority 0.6.
- `post-new-year-bible-verses-lock-screen.json` in es, pt, fr, de, ru, zh-hans, pl, ko. Each is written for the
  language, not translated line by line: a quick answer, twelve verses in three groups from the language's own
  Bible (verse sections filled by `i18n-verses.mjs`, with the Bible's own psalm numbers), the note on reading
  Jeremiah 29:11 in its chapter, the four steps in the wording of the language's guide, and one paragraph on a
  local New Year custom (for example the German Jahreslosung, the Korean New Year's Eve service, the Brazilian
  "culto da virada").
- `ui.json` in all ten languages: the link name of the post. Each language's daily-scripture guide now lists
  its post under "More from FaithWall".
- `bible-fixes.json`: three listed corrections in the Bible data that the post quotes (Portuguese Psalm 90:12, a
  split word; Chinese Psalm 90:12 and Philippians 3:14, the traditional 著 for 着).
- The English post got hreflang lines and the first footer row. Its body is untouched (annotation row written).

**Second read.** Three fresh readers (es/pt/fr, de/pl/ru, zh-hans/ko), without the English source. All eight:
"publish after fixes". 55 text fixes applied, among them:

- "Psalm 65:11 crowns the year" became "in Psalm 65:11 God crowns the year" in six languages.
- French: the narrow no-break space before `: ; ! ?` was missing in 14 places (a fault in my build script).
- German and French said the Bible "counts some psalms one verse differently than other Bibles". Wrong for those
  readers: their common Bibles count the same way. Removed. Polish got the opposite: one line for readers of the
  Biblia Tysiąclecia, which counts two of the psalms one verse later.
- German "Versprechen" and Polish "obietnica" for a New Year plan read as translated; now "Vorsatz" and
  "zobowiązanie".
- Spanish named "vosotros" as an old form (it is everyday Spanish in Spain); now "presto" and "he aquí".
- Chinese and Korean: 16 wording fixes (reference spacing, a calque, "short" used too often).
- **One product claim checked and cut down.** All eight texts said the app places the verse "below the clock,
  in your style" (taken from the live English post). "Below the clock" is backed by the app code
  (`WallpaperRenderer.swift`: the verse starts right below the clock). "In your style" is in no recorded fact,
  so it is out of all eight. "Open the Bible by book and chapter" became the guides' own wording (find the verse
  by book, chapter and verse). "One of the translations in the app" is backed by `site.json`.

**Checked before the merge.** Build: 135 routes, 0 failed. `check-i18n` 9 languages, 107 files, 0 warnings.
Verses: 1284 checked, 0 need attention. `lint-i18n` 0 hits. Gates: `page-checks` 135 pages, 8 new posts, 0 FAIL
(28 WARN, the same 28 as before); dedupe gate 8 candidates, 0 FAIL. `lint-facts` 0 FAIL (also on `dist`). Link
graph: 0 orphans. Engine tests pass. Typecheck: the known 5 in `entry-server.tsx`. Compare with the build before
this unit: 118 pages identical, 8 new, 9 changed (the English post and the eight language guides: exactly the
expected ones), `/random-bible-verse` identical.

**Checked live** (Vercel status `success` on `cae48f4`): the nine URLs answer 200 with their own `<html lang>`,
a self canonical and ten hreflang lines each (en, eight languages, x-default), two-way; the sitemap has 135 URLs
and lists all nine; the Spanish guide links its post; `page-checks --live`: 135 pages, 0 FAIL;
`/random-bible-verse` is the same as before the deploy (only the script file name and Cloudflare's e-mail
rewrite differ) and has no hreflang.

**Open after this unit** (hand-over section 9, points 3 and 21 to 26): the next posts (Christmas verses first),
the English date in the lock-screen figure on translated pages (CSS, waits for the drop watch), no Italian New
Year post, no cover image and no blog index per language.

### Fix round "fully localized" (2026-12-07, about 23:30 CET, commit `c831688`)

**Asked.** The hub, with Karol's words: "Make sure everything will be in that language, really working, like
everything must be there if we're trying to localize." The hub saw two things live: every language page used
the English badge artwork, and the German page had the button word "Download". Its checklist and audit script
are in the shared notes folder (`fully-localized-standard-2026-12-07.md`, `nw-english-leftovers-audit.py`).
Rules: English pages must not change at all, nothing is removed, one merge, one pass.

**Found.** The audit, run on the 71 built language pages (held pages skipped), listed three real leftovers, all
German: the navigation button "Download", the footer column "Tools", the maker step heading "Download". Alt
texts and aria-labels were already translated. Language pages use only the white badge, so no black localized
badge is needed.

**Built.**

- Apple's own localized "Download on the App Store" badge (white) for each of the nine languages, in
  `public/badges/app-store/<lang>.svg`. Each file is byte for byte what Apple's badge service
  (`tools.applemediaservices.com`) serves for the locale (es-es, pt-br, fr-fr, de-de, it-it, ru-ru, zh-cn, pl-pl,
  ko-kr), checked by sha256. No badge is redrawn or edited.
- `site.json`: `store.badge` per language (`src`, `width`, `height` = the file's viewBox). `site.json` is loaded
  only with translated pages, so English pages carry no new data.
- `AppStoreButton.tsx` and `StickyInstallBar.tsx` read `store.badge`. The badges differ in width, so each
  button keeps its height and takes the width from the viewBox:

  | Language | viewBox width (height 40) | Width at 44 / 48 / 56 px |
  |---|---|---|
  | es, pt, de, it, ru, pl | 119.66 (same as English) | 132 / 144 / 168 |
  | fr | 126.52 | 139 / 152 / 177 |
  | zh-hans | 108.85 | 120 / 131 / 152 |
  | ko | 129.70 | 143 / 156 / 182 |

- German: `ui.json` "Download" became "Laden" (the word on Apple's German badge), "Tools" became "Werkzeuge";
  `wallpaper-maker.json` step heading "Download" became "Herunterladen".
- No CSS change and no new class (the site CSS is inlined in every page, the watched page too).

**Stays English on purpose** (the audit lists them; none is a fault):

- Names: FaithWall, karchi., TikTok, Instagram, Android, iPhone, iOS, App Store.
- The language row in the footer: each language's own name (English, Español, Deutsch, …).
- Apple app names in the home page's phone mockup (Mail in seven languages; "Health" in German).
- Words that are the language's own words: Widget; French Guides, Contact, Photos, Notes, Messages, Style,
  Important; Italian Home; German Text, Gold; Polish Psalm.
- Legal pages (privacy, terms, support): not translated, by decision.
- `og:image` (the site card) and the English date inside the lock-screen figure (open point 21: it sits in the
  CSS and waits for the drop watch).

**Checked before the merge.** Build: 135 routes, 0 failed. Every check clean (`check-i18n`, verses, `lint-i18n`,
gates 0 FAIL, `lint-facts`, link graph 0 orphans, engine tests, typecheck: the known 5). Compare with the build
before: 64 pages identical (all English pages, `/random-bible-verse` included), 71 changed (all language
pages). Every change in those 71 was classified by script: 180 badge images, 17 German words, nothing else.

**Checked live** (Vercel status `success` on `c831688`): the nine badge files answer 200 as `image/svg+xml`
with the same bytes as the repo; each language home page shows its own badge; the English home page still shows
`/badges/app-store-white.svg`; `/de` says "Laden" and "Werkzeuge", the German maker says "Herunterladen";
`/random-bible-verse` is the same as before the deploy and has no hreflang; the hub's
`lang-live-check.py`: 135 sitemap URLs, 71 language pages, 0 fails, "0 of 71 language pages still show English".
Annotation row written.

**Sticky install bar on a phone** (live pages, headless Chrome with a 375 px phone screen, four language
posts): the badge is drawn at its own width (Korean 130, French 127, German 120, Chinese 109 px, all 40 px
tall), sits inside the bar with 12 px or more to the text, no text is cut, no sideways scroll. One finding: the
wider Korean badge left the Korean line "잠금 화면에 성경 말씀을" one character too long, so the last particle
stood alone on a second line. The line is now "잠금 화면에 성경 말씀" (ships with the next merge).

**Added to the fix round after the hub's note (23:40 CET).** The badge download is Karol's own order, typed in
the NoteWall session and passed on by the hub: "the CTA should be the SVG in that language. You can download it
on some [Apple] server and actually use that", and "make sure it will be like that on every project of ours
that needs it". Limits: Apple's own badge tool only, the nine locales only, files saved as they come. Checked:
each file's `<title>` names its own locale (ES, PTBR, FR, DE, IT, RU, CNSC, PL, KR), none is the US-UK file; the
hub's `lang-live-check.py --localized` exits 0 (0 of 71 language pages show an English badge, badge alt or a
bare "Download").

### Unit 4: the Christmas verses post in nine languages (2026-12-08, commit `b99a975`), and the stop

**Decided.** Second translated post: the Christmas verses post
(`/blog/christmas-bible-verse-lock-screen-iphone`), in season until 12-25 and named first by the per-language
briefs. All nine languages, so this is Italian's first post. Dated 2026-12-08: the governor gives each language
one translated post per UTC day and the New Year post used 12-07, and `page-checks` fails a date in the future,
so the merge waited until after 01:00 CET (a background timer woke the session at 01:03).

**The hub's decision at 23:15 (Karol's order through the hub).** This post is the last language unit. No more
translated posts and no new language pages for now. A language gets more only when the hub's monthly read shows
it brings buyers: 20 US-equivalent clicks in 28 days, or 5 installs on its campaign tokens. Nothing that is live
is removed, ever. The generator's language twins stay held; the hub decides after the drop watch closes (12-15
at the latest). Why: the US brings most of FaithWall's money, so the nine languages stay as a base and the daily
machine stays English. Full decision: hub `reports/who-pays/2026-12.md`.

**Built.**

- `routes.json`: the post as a `post` page under the daily-scripture guide, ten paths. Slugs carry the phrase
  people search: `versiculos-de-navidad`, `versiculos-de-natal`, `verset-biblique-noel`,
  `bibelverse-weihnachten`, `versetti-bibbia-natale`, `bibleiskie-stihi-na-rozhdestvo`,
  `cytaty-z-biblii-na-boze-narodzenie`; Chinese and Korean keep the English slug.
- Nine `post-christmas-bible-verse-lock-screen-iphone.json`, 31 sections each: quick answer; the promise (three
  verses from Isaiah); the birth (five verses from Luke, Matthew and John); joy, peace and light (four verses);
  one verse for each week of Advent; how to put it on the lock screen (two ways, with links to the maker and the
  guide); why a Christmas card image is no wallpaper. 12 verses per language, each from the language's own Bible
  (108 verse objects, filled by `i18n-verses.mjs`, none typed).
- `ui.json` in all ten languages: the link name of the post. Each language's daily-scripture guide and its New
  Year post now list it.
- The English post got hreflang lines and the first footer row. Its body is untouched (annotation row written).

**Lesson: the duplicate gate reads translated posts against each other.** The first version reused the New
Year post's outline and its steps list. `dedupe-check` failed it 32 times (a copied run of 53 to 63 words in
the steps, shared text about 0.20, the Korean outline 0.75). The gate was right. The post got its own outline
and wording and no steps list (it links to the guide for the steps). After that: 0 FAIL, shared text 1 to 4 %.
The rule is in the hand-over recipe now.

**Four corrections in the Bible data** (`bible-fixes.json`, each one listed with its reason):

- Portuguese Luke 2:19: "considerando -as" became "considerando-as" (a stray space).
- French Isaiah 9:5 (Darby numbering): a "✶" mark before "Dieu fort" removed.
- Italian Isaiah 9:6: the app's Riveduta file says "un fanciullo ci è stato dato". The Riveduta says "un
  figliuolo ci è stato dato" (checked on laparola.net). The site prints the right word. **The app's own data
  file still has the fault** (open point 27; the app repo is not this session's to edit).
- Chinese Matthew 1:23: the verse's own bracket "（以马内利翻出来就是「神与我们同在」。）" was cut by the fill
  script, which drops every bracket in that Bible. Restored by a listed fix (open point 28).

**Second read.** Three fresh readers (es/pt/fr/it, de/pl/ru, zh-hans/ko), without the English source. All nine:
"publish after fixes". About 75 text fixes applied. Each finding was checked before it went in:

- "The shortest of the twelve" was false in Polish and Korean and a tie in Chinese: reworded.
- "Isaiah 9:6 is the longest" was false in Italian: reworded.
- "Setup is short" is in no recorded fact: removed in all nine.
- Not applied: Spanish "pesebre" to "nacimiento" (it would repeat the word in one sentence); the Russian spaced
  hyphen in verse lines (it is the Bible data's own form, open point 29).

**Checked before the merge.** Build: 144 routes, 0 failed. `check-i18n` 9 languages, 116 files, 0 warnings.
Verses: 1392 checked, 0 need attention; `fill` wrote 0. `lint-i18n` 0 hits. Governor with `--languages`: every
language allowed 1 today. Gates: dedupe 17 candidates, 0 FAIL; `page-checks` 144 pages, 0 FAIL. `lint-facts`
0 FAIL (also on `dist`). Link graph: 0 orphans. Engine tests pass. Typecheck: the known 5. Compare with the
build before: 117 pages identical, 9 new, 18 changed (the English Christmas post, nine language guides, eight
language New Year posts: exactly the expected ones), `/random-bible-verse` identical. The English-leftovers
audit on the new pages: nothing new.

**Checked live** (Vercel status `success` on `b99a975`, live 01:04 CET): the ten URLs answer 200 with their own
`<html lang>`, a self canonical and eleven hreflang lines each (en, nine languages, x-default), two-way; the
sitemap has 144 URLs and lists all ten; all nine language guides link the post; `page-checks --live`: 144
pages, 0 FAIL; the hub's `lang-live-check.py`: 0 fails; `/random-bible-verse` is the same as before the deploy
and has no hreflang. The Korean sticky bar line now stands on one line beside the Korean badge. IndexNow `--all`: 200 OK (it covers the
New Year post's URLs too, which had no ping of their own).

**Where it stops.** Live: nine languages, 80 language pages (home, maker, five guides each; the New Year post
in eight; the Christmas post in nine), 144 pages in all. Held: the nine generator twins (hand-over section 7).
No further language unit is planned by this session. Open points 27 to 31 are in the hand-over.

**The switch (2026-12-08, 01:20 CET, the hub's last order).** `languages.json`:
`translations.maxPerDayAllLanguages` is 0 (was 9), with the reason in its note. The cap is the switch: 0 =
closed. To open, the hub sets the number back when its monthly read shows a language passed the buyers gate.
Proof on scratch copies of the governor's files (the real state file is unchanged): for 12-09 and 12-14 the
governor prints `allowed=0` for all nine languages, limited by `all-languages` (with the old 9: `allowed=1`
each); the English line is the same in both. Build 144 routes, `check-i18n`, gates, engine tests and
`lint-facts` pass. The whole `dist` (1089 files) is byte-equal to the build before, so no page changed and no
annotation row is needed. No task prompt, no queue item and no generator twin was touched.
