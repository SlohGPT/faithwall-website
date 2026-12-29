/**
 * Fact lint for faithwall.app: catches copy and markup that contradicts the product facts
 * (src/data/facts.json) or the Apple/Google rules the site follows.
 *
 * No dependencies. Node 18+.
 *
 * Modes (combine freely):
 *   --all                  lint every source file (src, index.html, public/*.txt|md, .claude/skills/**)
 *   --diff <base>          lint whole changed files, report only hits that overlap lines added in
 *                          `git diff <base>...HEAD -U0` (add --worktree to include uncommitted and
 *                          untracked changes too)
 *   --dist                 check the built site in dist/ (links, JSON-LD, NUL bytes, 404, sitemap, held pages,
 *                          and the subscription-mention rule over visible text, meta and JSON-LD; the source-only
 *                          prose-download-line rule is NOT checked here, use --all or --diff)
 *   --prompts <files...>   lint scheduled-task prompt files with the same text rules
 *   --i18n                 the no-price rule over the translated text files (scripts/lint-i18n.mjs, word lists in
 *                          src/data/i18n/price-words.json); also runs with --all and with --diff
 *   --self-test            run the built-in true-positive / negative checks of the text rules
 *
 * Exit code 1 on any FAIL. WARN never fails.
 *
 *   npm run lint:facts       = --diff origin/main --worktree --dist
 *   npm run lint:facts:all   = --all
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { lintI18n } from './lint-i18n.mjs';
import { floorOf, oddOf, userCount, userFloor } from './user-count.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const facts = JSON.parse(readFileSync(join(ROOT, 'src/data/facts.json'), 'utf8'));
const APP_ID = facts.appId;
const PT = facts.providerToken;

// The 12 Apple campaign tokens that exist (spec 2.3). Never per post.
const CAMPAIGN_TOKENS = [
  'web-home-hero', 'web-site', 'web-blog-body', 'web-blog-mid', 'web-blog-end', 'web-blog-sticky',
  'web-pillar', 'web-cmp', 'web-maker', 'web-random', 'web-smart-banner', 'web-handoff',
];

// Languages (src/data/i18n/languages.json, site.json). A page under a language's URL prefix carries the same
// tokens with the language code as a suffix (web-site-es), 30 characters at most (Apple's limit for ct).
const I18N_DIR = join(ROOT, 'src/data/i18n');
const readIfThere = (f, fallback) => (existsSync(join(I18N_DIR, f)) ? JSON.parse(readFileSync(join(I18N_DIR, f), 'utf8')) : fallback);
const LANGS = readIfThere('languages.json', { defaultLang: 'en', languages: [] });
const LANG_SITE = readIfThere('site.json', { languages: {} }).languages;
const TRANSLATED = LANGS.languages.filter((l) => l.code !== LANGS.defaultLang && l.path);
/** The language of a dist file by its URL prefix; null = the default language. `r` is "dist/es/x/index.html". */
function langOfDist(r) {
  const p = '/' + r.replace(/^dist\//, '');
  return TRANSLATED.find((l) => p.startsWith(`${l.path}/`)) ?? null;
}
/** Why a campaign token is wrong on a page of this language, or null. */
function tokenProblem(ct, lang) {
  if (!lang) return CAMPAIGN_TOKENS.includes(ct) ? null : `ct "${ct}" is not one of the 12 tokens`;
  const suffix = `-${lang.code}`;
  if (!ct.endsWith(suffix) || !CAMPAIGN_TOKENS.includes(ct.slice(0, -suffix.length))) {
    return `ct "${ct}" is not one of the 12 tokens plus "${suffix}" (the page is ${lang.code})`;
  }
  return ct.length > 30 ? `ct "${ct}" is longer than 30 characters` : null;
}

// ---------------------------------------------------------------- text rules

const OTHER_APPS_RE = /\b(?:YouVersion|Olive Tree|Glorify|Hallow|Bible Gateway|Logos|Pray\.com|Abide|Dwell|Blue Letter|Bible\.is|Abbey|Fighter Verses|competitors?|Quran ?Wall|Note ?Wall)\b/i;

const FWA = String.raw`(?:Faith ?Wall|the app|our app|this app)`;
const rules = [
  // wrong: rotation of the user's own set
  ['rotate-own-set', /\brotat\w*\s+(?:through\s+)?(?:all\s+)?(?:your|the|these|those)\s+(?:(?:saved|chosen|picked|own|favou?rite|selected|bookmarked)\s+)*(?:bible\s+)?(?:verses|scriptures|passages|favou?rites)\b|\brotat\w*\s+(?:the\s+)?verses\s+(?:that\s+)?you\s+(?:pick|choose|chose|save|saved)\b|\brotates?\s+(?:fresh\s+|random\s+)?verses\s+through\b/i, null],
  // wrong: the wallpaper itself rotates (needs FaithWall + wallpaper as subject, not "rotating wallpaper" keyword/titles)
  ['wallpaper-rotates', /\b(?:FaithWall|Faith ?Wall)'?s?\b[^.,;]{0,60}\bwallpaper\b[^.,;]{0,30}\b(?:rotates|cycles|changes (?:itself|by itself|automatically|every)|auto-?rotates)\b/i, null],
  // free about FaithWall (copula or adjective on the brand); allow "free to download|install", questions
  ['free-claim', /\bFaith ?Wall\b(?:'s)?\s+(?:is|are|was|stays|remains)\s+(?:a\s+|an\s+)?(?:completely\s+|totally\s+|100%\s+|truly\s+|also\s+)?free\b(?!\s+to\s+(?:download|install|get))|\bfree\s+(?:app|Bible app)\b[^.]{0,20}\bFaith ?Wall\b|\bFaith ?Wall\b[^.?]{0,40}\b(?:for free|free of charge|at no cost|free forever|free tier|free version|free plan|no paywall)\b|\bFaith ?Wall\b[^.?]{0,40}\bcosts? nothing\b|\bno cost\b[^.]{0,30}\bFaith ?Wall\b/i, null, /\bno free tier\b|there is no free\b|has no free\b|not free\b|isn'?t free\b|\b(?:download|install)\w*\b[^.?]{0,40}\bfor free\b(?![^.]*\b(?:access|all (?:the )?features)\b)/i],
  // free-use-claim (2026-11-17, Karol): the app is never called free to USE. Download points ("free to download", "download for free")
  // and competitor facts are fine. Web Wallpaper Maker wording ("this free web maker", "exports from this page are free") never matches because every
  // pattern is anchored to the app (FaithWall / the app / our app / this app), a feature-bundle phrase, or a definite "the free app|version|tier|plan";
  // a maker sentence that calls the app free therefore still fails. Competitor-only sentences and legal pages are skipped in lintText.
  ['free-use-claim', new RegExp([
    String.raw`\b${FWA}(?:['’]s)?\s+(?:is|are|was|stays|remains|will\s+(?:stay|remain|be))\s+(?:(?:a|an)\s+)?(?:(?:completely|totally|100%|truly|also|entirely|always|still)\s+)*free\b(?!\s+to\s+(?:download|install|get))`,
    String.raw`\b${FWA}['’]s\s+(?:own\s+)?free\b`,
    String.raw`\b${FWA}\s+(?:has|offers|includes|gives(?:\s+you)?|provides|comes\s+with)\s+(?:a\s+|an\s+)?(?:\w+\s+){0,2}?free\b(?!\s+to\s+(?:download|install))`,
    String.raw`\b${FWA}\b[^.?]{0,40}\b(?:for free|free of charge|at no cost|free forever|no paywall|costs? nothing)\b`,
    String.raw`\bfree\s+(?:version|tier|plan|trial)\s+(?:of|for|in|from|with|on)\s+${FWA}\b`,
    String.raw`\b(?:try|get|download|install|grab|use|have)\s+${FWA}\s+(?:for\s+)?free\b(?!\s+to\s+(?:download|install|get))`,
    String.raw`\b(?:the|this)\s+free\s+(?:Faith ?Wall\s+)?app\b|\bfree\s+Faith ?Wall\b|\bFaith ?Wall\s*\(free\)|\bFaith ?Wall\s*[:|-]\s*free\b(?!\s+to\s+(?:download|install))`,
    String.raw`\b${FWA}\b[^.?]{0,40}\b(?:no[- ]cost|no charge|gratis|pay nothing|(?:doesn['’]t|won['’]t|does not|will not)\s+cost)\b`,
    String.raw`^(?![\s\S]*\b(?:maker|generator|this page|web tool|this site)\b)[\s\S]*\bfree\s+to\s+use\b`,
    String.raw`\|\s*Faith ?Wall\s*\|[^\n]*\|\s*Free\s*(?:\||$)|\b(?:price|cost|pricing)\s*[:|]\s*free\b`,
    String.raw`\b${FWA}\b[^.?]{0,60}\bfree\s+(?:version|tier|plan|trial|features?|widgets?|themes?)\b`,
    String.raw`\ball\s+(?:the\s+)?(?:features|tools|themes|widgets|verses)\b[^.?]{0,30}\b(?:for free|free of charge|at no cost)\b`,
    String.raw`\b(?:for free|free of charge)\b[^.?]{0,40}\ball\s+(?:the\s+)?features\b`,
    String.raw`\bfree\s+access\s+to\s+all\b`,
    String.raw`\b(?:get|download|install|grab|try|use)\s+(?:the|our|this)\s+free\s+(?:app|version|tier|plan)\b|\bour\s+free\s+(?:app|version|tier|plan|trial)\b`,
  ].join('|'), 'i'), null, /\b(?:download|install)\w*\b[^.?]{0,40}\bfor free\b(?![^.]*\b(?:access|all (?:the )?features|use)\b)|\bno free tier\b|there is no free\b|has no free\b|not free\b|isn'?t free\b/i],
  ['price-or-trial', /\bFaith ?Wall\b[^.]{0,120}(?:\$\s?\d|€\s?\d|£\s?\d|\b\d+[- ]days?\s+(?:free\s+)?trial|\bfree trial\b|\b\d+\s+days?\s+free\b|\bper (?:week|month|year)\b|\/(?:wk|week|mo|month|yr|year)\b)/i, null],
  ['ios16-as-min', /\b(?:Faith ?Wall|the app)\b[^.]{0,100}\biOS\s?16(?:\.0)?(?:\+|\s+or\s+(?:later|newer|higher)|\s+and\s+(?:later|newer|up))|\b(?:requires?|needs?|minimum|min\.?)\s+(?:iOS\s*)?16(?:\.0)?\b|Platform\W{1,8}iOS 16|Minimum iOS\W{1,8}16|operatingSystem"?\W{1,6}iOS 16|^[-*\s]*iOS 16(?:\.0)?(?:\+|\s+or later|\s+and later)?\s*$/i, null, /widget|Glorify|Hallow|Focus|competitor/i],
  ['picks-for-you', /\b(?:Faith ?Wall|the app|it)\b[^.]{0,40}\b(?:picks|chooses|selects|curates|recommends|suggests|finds|matches)\b[^.]{0,25}\b(?:verses?|scriptures?|passages?)\b[^.]{0,15}\bfor you\b|\bverses?\s+(?:picked|chosen|selected|curated)\s+for\s+you\b|\bpersonali[sz]ed\s+(?:verses?|scripture)\b/i, null],
  ['unverified-feature', /\bFaith ?Wall\b[^.]{0,80}\b(?:on-?device|offline|verse packs?|wallpaper packs?|themed packs?|ad-?free|no ads|Focus modes?\b)/i, null, /\bnever\b|\boffline\b[^.]{0,40}\bonce\b|\bonce\b[^.]{0,60}\boffline\b|\bno\b.{0,6}\bFocus|\blink\b/i],
  // wrong: FaithWall has a Bible browser with full chapter text (BibleExplorerView / VerseListView), so it is not "not a Bible reader"
  ['bible-reader-denial', /\b(?:Faith ?Wall|it|this app|the app)\s+(?:is(?:n'?t|\s+not|\s+no)|was(?:n'?t|\s+not)|(?:is\s+)?not|can'?t\s+be\s+used\s+as)\s+(?:really\s+|actually\s+)?(?:a|an)?\s*(?:full\s+|real\s+|proper\s+)?Bible(?:[- ]read(?:er|ing(?:\s+app)?)|\s+app)\b|(?:^|[-*(:;.—–]\s*|\bNo \()\s*not a (?:full\s+)?Bible(?:[- ]read(?:er|ing app)|\s+app)\b/i, null],
  // wrong, brandless (CTA titles, headings): a lock screen or wallpaper that refreshes/changes itself, or on a timer
  ['wallpaper-automatic', /\b(?:lock[- ]?screen|wallpaper)s?\b[^.;]{0,30}\b(?:refresh|update|change|renew|rotate)(?:s|es|d)?\s+(?:itself|by itself|on its own)\b|\b(?:lock[- ]?screen|wallpaper)s?\s+(?:that|which)\s+(?:refreshes|updates|changes|renews|rotates)\s+(?:automatically|daily|every\s+(?:day|morning|night|hour)|each\s+(?:day|morning|night)|overnight)\b|\bself-(?:updating|refreshing|changing)\s+(?:lock[- ]?screen|wallpaper)\b/i, null, OTHER_APPS_RE],
  // wrong: the app has no 'Set Lock Screen' button in normal use (it runs the Shortcut itself after a pick or edit)
  ['no-set-lockscreen-button', /\b(?:tap|press|hit|click|choose|select)\s+(?:the\s+)?["“'*]*Set Lock Screen\b/i, null],
  // wrong since app 2.4: the rotating widget uses the app's own list of 365 verses, never random ones, and is not "off by default"
  ['widget-random', /\b(?:Faith ?Wall|Auto-rotate|widget set-?up)\b[^.]{0,220}(?:\brandom\s+(?:Bible\s+)?verses?\b(?!\s+generator)|\boff by default\b)/i, null, /\b(?:generator|web page|this page)\b/i],
];

// A sentence that states the ban itself ("never write ...") is not a violation.
// "cannot/can't/won't + a change verb" states a limit ("cannot change your wallpaper while the app is closed"); a bare
// "won't need to open the app" is not a negation of the claim, so the modal must be followed by a change verb.
const NEG = /\b(?:never(?!\s+(?:gets?|goes|grows?|becomes?)\s+(?:stale|old|boring))|don'?t|do not|doesn'?t|does not|banned|avoid|no claim)\b|\bnothing\s+runs\b|\b(?:cannot|can['’]?t|can not|won['’]?t|will not)\s+(?:(?:\w+\s+){0,2}?)(?:change|update|refresh|swap|rotate|replace|apply|re-?apply|set|put|show|run|work)\b/i;

// JSON keys that hold identifiers, not prose.
const SKIPKEYS = new Set(['keywords', 'slug', 'image', 'url', 'href', 'id', 'imageAlt', 'alternateName', 'related', 'featured', 'members']);

// A list item about another app ("**Fighter Verses** — ... verses chosen for you") that never names
// FaithWall can't make a FaithWall claim through a bare phrase, so the bare-phrase rules skip it.
const OTHER_APP_ITEM = /^\s*(?:[-*]\s+)?\*\*(?!Faith ?Wall\b)[^*]{2,60}\*\*/;
const BARE_RULES = new Set(['picks-for-you', 'rotate-own-set', 'bible-reader-denial', 'wallpaper-automatic']);

// Widget rotation is an optional setting the widget set-up asks about; it moves through the app's own list of 365 verses
// (app 2.4 and newer), so the rule 'widget-random' below fails "random verses" about FaithWall's widget.
// A sentence about FaithWall's widget that says it rotates or shows random/fresh verses needs an opt-in
// qualifier in the same sentence. WARN in --all, FAIL on added lines in --diff.
const WIDGET_ROTATION = /\bwidgets?\b[^.]{0,140}\b(?:rotat\w*|auto-?rotat\w*|(?:will\s+)?change\w*\s+(?:to\s+)?(?:a\s+)?(?:different|new)\s+verse|(?:shows?|displays?|cycles? through|changes? to)\s+(?:random|fresh|new|different)\s+(?:Bible\s+)?verses?|random\s+(?:Bible\s+)?verses?|fresh\s+verses?)\b|\b(?:rotat\w*|random\s+(?:Bible\s+)?verses?|fresh\s+verses?)\b[^.]{0,100}\bwidgets?\b|\b(?:rotat\w*|cycl\w*|brings?|delivers?|pushes|swaps?)\b[^.;]{0,50}\b(?:itself|on its own|by itself|automatically)\b|\b(?:auto-?rotat\w*|rotates?)\s+(?:automatically|fresh|random|new|different)\b|\b(?:brings?|cycles?|delivers?|pushes)\s+(?:a\s+)?(?:fresh|new|random|different)\s+verses?\b|^[|\s]*Rotates automatically\b|\|\s*Rotates automatically\s*\|/i;
const ROTATION_OPT_IN = /\b(?:turn(?:s|ed)?\s+on|turning\s+on|switch(?:es|ed)?\s+on|enable[sd]?|opt(?:s|ed)?[- ]in|optional(?:ly)?(?!\?)|off by default|toggle|Auto-rotate verses|(?:only\s+)?(?:if|when)\s+you\s+(?:want|choose|decide|ask)|only\s+(?:if|when))\b/i;
// A bare "if you" or "setting" is not an opt-in; "by default" without "off" and "optional?" (a rhetorical denial) cancel one.
const NOT_OPT_IN = /\b(?<!off )by default\b|\boptional\?/i;
const hasOptIn = (t) => ROTATION_OPT_IN.test(t) && !NOT_OPT_IN.test(t);
const OTHER_APPS = OTHER_APPS_RE;
// Narrow negation for the free rules only: a rule sentence ("never call the app free") is skipped, but a claim that merely sits beside
// a negated clause ("FaithWall is free and never shows ads") is not.
const NEG_FREE = /\b(?:never|don'?t|do not|doesn'?t|does not|must not|should not)\b[^.?]{0,30}\b(?:call|calls|say|says|claim|claims|write|mention|describe|promise|state|imply|label|use the word|put)\b|\bnot\s+(?:call|say|write|claim)\b|\bbanned\b|\bavoid\b|\bno claim\b/i;

// How the wallpaper updates (app truth): the user picks a verse, the app itself launches an Apple Shortcut that
// applies it, and it stays until the user picks another. Nothing runs in the background or on a schedule, a
// Shortcuts automation can only re-apply the last image, and the widget rotates only with the opt-in setting.
// wallpaper-automatic: a FaithWall sentence saying the wallpaper or lock-screen verse changes automatically.
// STRONG phrases are wrong in any FaithWall sentence; WEAK ones are skipped when the sentence is about the widget
// (widget rotation has its own soft rule above).
const AUTO_STRONG = /\btoday['’]s verse\b|\bnothing to (?:tap|open)\b|\bno opening required\b|\b(?:runs?|works?|updates?|changes?|refreshes|rotates?|applies|sets?|swaps?)\b[^.;]{0,50}\b(?:in the background|behind the scenes)\b|\bin the background\b|\bbehind the scenes\b|\bwhile the app is closed\b|\bShortcuts?\s+(?:you can\s+)?automat\w+|\bautomat\w*\s+Shortcuts?\b|\bShortcuts?\s+automations?\b[^.;]{0,60}\b(?:change|swap|update|new verse|different verse|rotat)/i;
// Time phrases that make an update claim ("every morning", "once a day", "at night", "every 30 minutes", "while you sleep").
const TIME_S = String.raw`(?:every|each)\s+(?:day|morning|night|evening|hour|few\s+(?:hours|minutes)|\d+\s*(?:minutes?|mins?|hours?|hrs?))\b|\bdaily\b|\bonce\s+(?:a|per)\s+day\b|\bat\s+night\b|\bovernight\b|\bnightly\b|\bhourly\b|\bwhile\s+you(?:['’]re|\s+are)?\s+(?:sleep\w*|asleep)\b|\bwhile\s+(?:your|the)\s+(?:phone|iPhone)\s+is\s+locked\b`;
const TIME = new RegExp(String.raw`\b(?:${TIME_S})`, 'i');
const AUTO_WEAK = new RegExp(String.raw`\bautomatic(?:ally)?\b|\bautomated\b|\bon auto-?pilot\b|\bset[- ]and[- ]forget\b|\bset it and forget it\b|\bhands[- ](?:free|off)\b|\bby itself\b|\bon its own\b(?!\s+(?:lock|home)[- ]screen)|\bon a schedule\b|\b(?:wallpaper|lock[- ]screen|verse)\b[^.;]{0,50}\b(?:changes?|updates?|refreshes|swaps?|rotates?|renews?|replaces?|shuffles?|cycles?|switch(?:es)?)\b[^.;]{0,30}\b(?:${TIME_S})|\b(?:changes?|updates?|refreshes|swaps?|rotates?|renews?|replaces?|shuffles?|cycles?|switch(?:es)?)\b[^.;]{0,50}\b(?:wallpaper|lock[- ]screen|verse)s?\b[^.;]{0,40}\b(?:${TIME_S})|\b(?:${TIME_S})[^.;]{0,60}\b(?:changes?|updates?|refreshes|swaps?|rotates?|renews?|replaces?|shuffles?|cycles?|switch(?:es)?)\b[^.;]{0,40}\b(?:wallpaper|lock[- ]screen|verse)|\b(?:updates?|changes?|refreshes|swaps?|rotates?|renews?)\s+itself\b|\bkeeps?\b[^.;]{0,40}\b(?:wallpaper|lock[- ]screen|verse)s?\b[^.;]{0,30}\bfresh\b|\bwhile\s+(?:you(?:['’]re|\s+are)?\s+(?:sleep\w*|asleep)|(?:your|the)\s+(?:phone|iPhone)\s+is\s+locked)\b|\bwhenever\s+(?:your|the)\s+(?:phone|iPhone)\s+(?:is\s+)?(?:locked|unlocked)\b|\b(?:each|every)\s+unlock\b[^.;]{0,30}\b(?:new|different|fresh)\b|\bnever\s+(?:gets?|goes|grows?|becomes?)\s+(?:stale|old|boring)\b|\bstays\s+fresh\b|\bkeeps?\s+(?:rotating|changing|updating|refreshing|cycling|shuffling|swapping)\b|\b(?:cycles?|shuffles?)\s+through\b[^.;]{0,30}\b(?:verses|passages|scriptures)\b|\bkeeps?\b[^.;]{0,40}\b(?:wallpaper|lock[- ]screen|verse)s?\b[^.;]{0,30}\b(?:current|up[- ]to[- ]date)\b|\bwithout\s+(?:you\s+)?lifting a finger\b|\bno\s+(?:taps?|tapping|opening|clicks?)\s+(?:needed|required)\b|\bschedul(?:e|es|ed|ing)\b[^.;]{0,60}\b(?:switch|change|swap|rotat|updat|refresh)\w*|\bauto-?(?:activat|switch|updat|refresh)\w*|\b(?:delivers?|sends?|pushes|serves?|drops?|puts?|places?)\s+(?:you\s+)?(?:a|an|the|one)?\s*(?:\w+\s+){0,2}?(?:verses?|passages?|scriptures?)\s+(?:to|on|onto|in)\s+your\s+(?:lock[- ]?screen|wallpaper)\b[^.;]{0,15}\b(?:${TIME_S})`, 'i');
// Delivery and passive phrasings that need a time phrase to be a claim ("Every morning FaithWall puts a new verse on your
// lock screen", "a new verse appears on your lock screen every morning", "your wallpaper is refreshed each day").
const NEW_V = String.raw`(?:brand[- ]new|new|fresh|different|next)\s+(?:(?:lock[- ]?screen|wallpaper|Bible)\s+)*(?:verse|scripture|passage|wallpaper)`;
const TIMED_CLAIM = new RegExp(String.raw`\b${NEW_V}s?\b|\b(?:puts?|shows?|brings?|delivers?|sends?|gives?|places?|serves?|drops?|sets?)\s+(?:you\s+)?(?:a\s+|an\s+|the\s+)?${NEW_V}|\b${NEW_V}s?\b[^.;]{0,40}\b(?:appears?|shows?\s+up|arrives?|lands?|replaces|is\s+\w+ed|gets\s+\w+)\b|\b(?:wallpaper|lock[- ]screen|verse)\b[^.;]{0,30}\b(?:is|are|was|gets?|got)\s+(?:automatically\s+)?(?:updated|refreshed|changed|swapped|replaced|renewed|rotated)\b`, 'i');
// The user acts first ("when you pick", "you can change"): the time phrase is about the user, not the app.
const USER_ACTS = /\b(?:when|after|once|whenever|until|if)\s+you\b|\byou\s+(?:(?:can|could|may|might|should|would|will|must|need\s+to|want\s+to)\s+|['’]ll\s+)?(?:pick|choose|select|edit|tap|open|change|switch|update|set)\b|\byou['’]ll\s+(?:pick|choose|select|edit|tap|open|change|switch|update|set)\b/i;
const timedClaim = (c) => TIME.test(c) && TIMED_CLAIM.test(c) && !USER_ACTS.test(c);
// "automatically" after a user action is true ("Edit the verse and FaithWall re-applies it automatically": the app runs the
// Shortcut itself after a pick or edit). Negated "not hands-free" / "isn't automatic" states the limit. Neither is a claim.
const USER_LEAD = /\b(?:after|when|once|whenever|if)\s+you\b|^\W*(?:pick|edit|choose|select|save|change|tap)\b|\b(?:pick|edit|choose|select|save)s?\s+(?:a|an|the|your|another|new|that|it)\b[^.;]{0,40}\b(?:and|then)\b|\byou\s+(?:might\s+|may\s+|can\s+)?(?:pick|edit|choose|select|save)\b/i;
const NEGATED_AUTO = /\b(?:is\s+not|isn['’]t|not|never|far\s+from)\s+(?:fully\s+|completely\s+|totally\s+)?(?:hands[- ](?:free|off)|automatic(?:ally)?|automated|set[- ]and[- ]forget)\b/gi;
const weakAuto = (c) => {
  let t = c.replace(NEGATED_AUTO, ' ');
  if (USER_LEAD.test(t)) t = t.replace(/\bautomatic(?:ally)?\b/gi, ' ');
  return AUTO_WEAK.test(t);
};
// Brandless claims (CTA titles, "the app", "your lock screen"): the lock screen or wallpaper verse is the subject of a change
// verb with a time phrase, or gets a new verse on a timer. Skipped when the user acts first, an opt-in is stated, or another app is named.
const WP_SUBJ = String.raw`(?:lock[- ]?screen|wallpaper)(?:\s+verses?)?`;
const CHG_V = String.raw`(?:changes?|updates?|shuffles?|cycles?|rotates?|refreshes|switches|swaps?|renews?|replaces?)`;
const BARE_TIMED = new RegExp(String.raw`\b(?:the\s+)?verse\s+on\s+(?:your|the)\s+${WP_SUBJ}\s+(?:is|gets)\s+(?:automatically\s+)?(?:updated|refreshed|changed|swapped|replaced|renewed|rotated)\b[^.;]{0,30}\b(?:${TIME_S})|\b${WP_SUBJ}\s+(?:(?:is|gets?)\s+(?:automatically\s+)?)?(?:${CHG_V}|updated|refreshed|changed|swapped|replaced|renewed|rotated)\b[^.;]{0,40}\b(?:${TIME_S})|\b(?:${CHG_V})\s+(?:your|the)\s+${WP_SUBJ}\b[^.;]{0,40}\b(?:${TIME_S})|\b(?:${TIME_S})[^.;]{0,50}\b${WP_SUBJ}\s+(?:is|looks|feels)\s+(?:different|new|fresh)\b|\b${WP_SUBJ}\s+(?:gets?|receives?)\s+(?:a\s+|an\s+)?${NEW_V}s?\b[^.;]{0,30}\b(?:${TIME_S})`, 'i');
const bareTimed = (s) => BARE_TIMED.test(s) && !USER_ACTS.test(s) && !USER_LEAD.test(s) && !/\b(?:lets?|allows?|helps?)\s+you\b/i.test(s) && !hasOptIn(s) && !OTHER_APPS_RE.test(s) && !/\bwidgets?\b/i.test(s);
// FaithWall 3.0: on iOS 27 the wallpaper can bring a new verse every morning, after the user switches it on. A sentence that
// names iOS 27 or the app's own switch is the true form of the claim; hourly and per-unlock wallpaper changes stay wrong.
const DAILY_26 = /\biOS 27\b|\bA new verse each day\b|\bdaily (?:time|verse) (?:is )?on\b|\bfirst (?:update|tap)\b[^.]{0,40}\b(?:each|the|of the) day\b/i;
const dailyOk = (s) => DAILY_26.test(s) && !/\b(?:every|each)\s+(?:hour|unlock|time you (?:unlock|look|wake))|\bhourly\b|\brandom\b/i.test(s);
const NEG_ROT = /\b(?:cannot|can['’]?t|can not|won['’]?t|will not|doesn['’]?t|does not|never)\s+(?:\w+\s+){0,2}?(?:rotat\w*|cycle\w*|change|swap|bring|deliver|push)\b/i;
const AUTO_SKIP = /\b(?:renew\w*\b(?!\s+(?:your|the|a)\s+(?:\w+\s+)?(?:wallpaper|lock|verse))|subscri\w+|billed|billing|cancel\w*|trial|sync\w*|iCloud|backup|terminat\w*|licen[sc]e\w*)\b/i;
// wallpaper-widget-combo: a FaithWall sentence recommending a wallpaper plus a rotating or daily widget in one setup.
// The setups are alternatives (Settings > Change Setup Mode switches between them).
const WP_WIDGET_COMBO = /\b(?:run|runs|running|use|using|pair|combine|stack|layer)\s+both\b|\b(?:wallpaper|widget)s?\b[^.;]{0,30}\b(?:and|with|alongside)\b[^.;]{0,20}\b(?:widget|wallpaper)s?\b[^.;]{0,40}\b(?:together|at the same time|side by side|both|simultaneously)\b|\balongside\s+(?:its|the|a|your)\s+(?:widget|wallpaper)\b|\bpairs?\s+(?:a|the|your)\s+wallpaper\s+with\s+(?:a|the|its)\s+widget\b|\bboth together\b|\b(?:widget|wallpaper)\s*\+\s*(?:widget|wallpaper)\b|\bcombo\b[^.;]{0,40}\b(?:wallpaper|widget)s?\b|\b(?:wallpaper|widget)s?\b[^.;]{0,40}\bcombo\b|\bwallpaper\b[^.;]{0,100}\b(?:plus|with|and|alongside|together with|as well as)\s+(?:a\s+|an\s+|its\s+|the\s+)?(?:small\s+|lock[- ]screen\s+|rotating\s+|daily\s+)*widget\b[^.;]{0,50}\b(?:rotat\w*|daily|fresh|random|new verses?|different verses?|every day)\b|\banchor\b[^.;]{0,60}\bwallpaper\b[^.;]{0,80}\b(?:daily|rotat\w*|fresh|random)\b[^.;]{0,50}\bwidget\b|\bwidget\b[^.;]{0,60}\b(?:on top of|above|over)\s+(?:the\s+|your\s+)?(?:wallpaper|anchor)\b|\bwidgets?\b[^.;]{0,60}\b(?:rotat\w*|fresh|daily|random)\b[^.;]{0,60},?\s+(?:and|plus|with)\s+(?:a\s+|an\s+|the\s+)?(?:Shortcuts?[- ](?:applied|based)\s+)?wallpaper\b/i;

// facts.json counts: a "<N> translations" / "<N> languages" claim about FaithWall must match.
const COUNT_CLAIMS = [
  ['translations', /(?<![\d,.])(\d{1,3})\+?\s+(?:Bible\s+)?translations\b/gi, facts.translationCount],
  ['languages', /(?<![\d,.])(\d{1,3})\+?\s+(?:interface\s+|app\s+|display\s+)?languages\b/gi, facts.uiLanguageCount],
  // the proof line's number (2026-12-29): a bare "<N> believers" (four digits or more) is the exact number of the home page
  ['count', /(?<![\d,.])(?<!\b(?:over|than)\s)(\d{1,3}(?:,\d{3})+|\d{4,})\s+believers\b/gi, userCount()], // without the plus; with it, see below,
  // users floor (2026-11-17): "<N>+ people/users/…" or "over <N> people" about FaithWall must equal the number the build shows (user-count.mjs)
  ['users', /(?:\b(?:over|more than)\s+(\d{1,3}(?:,\d{3})+|\d+)|(?<![\d,.])(\d{1,3}(?:,\d{3})+|\d+)\+)\s+(?:\w+\s+)?(?:people|users|believers|Christians|downloads|installs|customers)\b/gi, userFloor()],
];
const COUNT_KEY = { translations: 'translationCount', languages: 'uiLanguageCount', users: 'userFloor', count: 'userCount' };

// subscription-mention (2026-11-17, Karol): the site never says FaithWall needs a subscription, costs money, has a trial,
// an in-app purchase or a paywall. HARD rule in --all, --diff, --dist and --prompts. Brand or no brand.
// Exempt: (a) a sentence that names a competitor and not FaithWall, (b) NEG sentences ("never mention the subscription"),
// (c) the legal pages (LEGAL_PAGES below), which must keep Apple's subscription text.
// Brand-agnostic patterns: these are the install-line and fine-print shapes ("a subscription is required", "see price in app"),
// so they FAIL even when no app is named. Generic words (subscription, paywall, $ amounts, per month ...) fail only when the
// sentence names FaithWall, because competitor facts are allowed to keep them (the tree has many, and --dist must stay at 0).
const SUBSCRIPTION_MENTION_ANY = new RegExp([
  String.raw`\bsubscri\w*\s+(?:is\s+|are\s+)?(?:required|needed|necessary)\b`,
  String.raw`\bsubscription\s+unlocks?\s+(?:it|the\s+app|Faith ?Wall|everything)\b`,
  String.raw`\bwith\s+an?\s+(?:in-?app\s+)?subscription\b`,
  String.raw`\bsee\s+(?:the\s+|today['’]s\s+)?pric(?:e|es|ing)\s+in\s+(?:the\s+)?(?:app|App Store)\b`,
  String.raw`\bshows?\s+(?:you\s+)?(?:the\s+)?pric(?:e|es|ing)\b`,
  String.raw`\btoday['’]s\s+terms\b`,
].join('|'), 'i');
// Patterns that fail only in a sentence that names FaithWall.
const SUBSCRIPTION_MENTION_FW = new RegExp([
  String.raw`\bsubscri\w+`,
  String.raw`\bin-?app\s+purchases?\b`,
  String.raw`\bfree[- ]trials?\b`,
  String.raw`\b\d+[- ]days?\s+(?:free\s+)?trial\b`,
  String.raw`\bauto-?renew\w*`,
  String.raw`\bpaywalls?\b`,
  String.raw`\bpremium\b`,
  String.raw`\bFaith ?Wall\s+(?:is\s+(?:a\s+)?paid|costs?\b)`,
  String.raw`\bcosts?\s+money\b`,
  String.raw`\b(?:pay|paid|paying|payment|purchase|upgrade)\w*\b[^.]{0,40}\bunlock\w*`,
  String.raw`\bunlock\w*\s+(?:it|Faith ?Wall|everything)\b[^.]{0,40}\b(?:pay|paid|payment|purchase)\w*`,
  String.raw`\b(?:costs?|prices?|priced|pricing|billed|billing|charged?|pay|pays|paid|paying)\b[^.]{0,40}\bper\s+(?:week|month|year)\b`,
  String.raw`[$€£]\s?\d`,
].join('|'), 'i');
const subscriptionHit = (s, fwDoc) => SUBSCRIPTION_MENTION_ANY.test(s) || ((/Faith ?Wall/i.test(s) || fwDoc) && SUBSCRIPTION_MENTION_FW.test(s));

// Legal pages keep their subscription, billing and auto-renew text (Apple requires it). The rule skips them.
const LEGAL_PAGES = [
  'src/pages/TermsOfUse.tsx', 'src/pages/PrivacyPolicy.tsx', 'src/pages/EULA.tsx',   // source modes
  'dist/terms-of-use/', 'dist/privacy-policy/', 'dist/eula/',                         // --dist mode
];
const isLegalPage = (relPath) => LEGAL_PAGES.some((p) => relPath === p || (p.endsWith('/') && relPath.startsWith(p)));

// true while linting a legal page (set by lintFile / runDist from the path; subscription-mention is skipped then)
let LEGAL_PAGE = false;

// prose-download-line (2026-11-17, Karol: "in the blogs, we should not mention that explicitly"): post, pillar and compare PROSE never
// says "free to download" (or "free download", "download it for free"). The download wording lives only at the download point: the end card
// the renderer draws (facts.installLine), a section of type "cta" and the compare CTA box (ctaTitle/ctaDescription). Those are exempt.
// SOURCE modes only (--all, --diff): the prerendered pages mix the install cards into the visible text and the held-page and compare CTA
// boxes carry no marker, so --dist cannot tell prose from download point without markup changes. Competitor-only sentences are skipped.
const PROSE_DL = /\bfree\s+to\s+(?:download|install|get)\b|\bfree\s+download\b|\bdownload(?:ing)?\s+(?:it|Faith ?Wall|the app)\s+(?:for\s+)?free\b|\bFaith ?Wall\b[^.?]{0,40}\bdownload(?:s|ed)?\s+for\s+free\b/i;
const PROSE_DL_FILE = /^src\/data\/(?:posts\/[^/]+\.json|pillars\.json|comparisons\.json|blogPosts\.json)$/;
// A sentence that names some other app (a capitalised name that is not a sentence opener) and not FaithWall is a competitor fact; the web wallpaper maker keeps its own wording.
const OTHER_NAMED = /(?<=[a-z,;:)]\s)(?:[A-Z][\w.&-]+)(?:\s+[A-Z][\w.&-]+)*[^.]{0,80}\bfree\s+(?:to\s+download|download)\b|^\W*(?!(?:It|It's|The|This|That|Both|Download|Install|Get|Free|Faith)\b)[A-Z][\w.&-]+(?:\s+[A-Z][\w.&-]+)*(?:,[^.]{0,80},)?\s+(?:is|are)\s+free\b|\*\*Freemium\*\*/;
const WEB_TOOL = /\b(?:wallpaper gallery|wallpaper maker|web maker)\b/i;
let PROSE_DL_ON = false;   // set by lintFile for the files above
let PROSE_DL_EXEMPT = false; // set by walkJson inside cta sections and ctaTitle/ctaDescription

// true while linting a file that is wholly about FaithWall (public/*.txt|md), where bullets need no brand name
let FW_DOC = false;

/** Lint one piece of text. Pushes { id, s } into `out`. */
function lintText(text, out) {
  const aboutOtherApp = OTHER_APP_ITEM.test(text) && !/Faith ?Wall/i.test(text);
  for (const s of text.split(/(?<=[.!?])["']?\s+/)) {
    if (!LEGAL_PAGE && subscriptionHit(s, FW_DOC) && !NEG.test(s) && !(OTHER_APPS_RE.test(s) && !/Faith ?Wall/i.test(s))) {
      out.push({ id: 'subscription-mention', s: s.replace(/\s+/g, ' ').slice(0, 190) });
    }
    if (PROSE_DL_ON && !PROSE_DL_EXEMPT && PROSE_DL.test(s) && !(OTHER_APPS_RE.test(s) && !/Faith ?Wall/i.test(s)) && !(!/Faith ?Wall/i.test(s) && OTHER_NAMED.test(s)) && !WEB_TOOL.test(s)) {
      out.push({ id: 'prose-download-line', s: s.replace(/\s+/g, ' ').slice(0, 190) });
    }
    for (const [id, re, , allow] of rules) {
      if (aboutOtherApp && BARE_RULES.has(id)) continue;
      if (LEGAL_PAGE && (id === 'free-claim' || id === 'free-use-claim')) continue;
      if (id === 'free-use-claim' && ((OTHER_APPS_RE.test(s) && !/Faith ?Wall/i.test(s)) || (!/Faith ?Wall|\bour app\b/i.test(s) && /\b(?:the listing|listing says|seller|developer|the other app|that app)\b/i.test(s)))) continue;
      if (!re.test(s)) continue;
      if (id === 'wallpaper-automatic' && dailyOk(s)) continue;
      if (allow && allow.test(s)) continue;
      if ((id === 'free-claim' || id === 'free-use-claim' ? NEG_FREE : NEG).test(s)) continue;
      out.push({ id, s: s.replace(/\s+/g, ' ').slice(0, 190) });
    }
    if (!aboutOtherApp && !dailyOk(s) && !/\?\s*["']?\s*$/.test(s) && !NEG.test(s) && bareTimed(s) && !out.some((h) => h.id === 'wallpaper-automatic' && h.s === s.replace(/\s+/g, ' ').slice(0, 190))) {
      out.push({ id: 'wallpaper-automatic', s: s.replace(/\s+/g, ' ').slice(0, 190) });
    }
    // facts.json counts
    const aboutFw = /Faith ?Wall/i.test(s) || FW_DOC;
    if (aboutFw && !OTHER_APPS.test(s) && !NEG.test(s) && !/\bone of\s+\d/i.test(s)) {
      for (const [what, re, want] of COUNT_CLAIMS) {
        if (want === undefined) continue;
        for (const m of s.matchAll(re)) {
          const n = Number((m[1] ?? m[2]).replace(/,/g, ''));
          // the proof line's own form, "6,437+ believers", is as true as the floor "6,400+"
          if (what === 'users' && n === userCount() && /\+\s+(?:\w+\s+)?believers$/i.test(m[0])) continue;
          if (n !== want) out.push({ id: 'count-mismatch', s: `${m[0]} (facts.json ${COUNT_KEY[what]} is ${want}): ${s.replace(/\s+/g, ' ').slice(0, 150)}` });
        }
      }
    }
    // wallpaper update flow: no automatic change (a), no wallpaper-plus-rotating-widget in one setup (b)
    if (aboutFw && !(aboutOtherApp && !FW_DOC) && !/\?\s*["']?\s*$/.test(s) && !NEG.test(s) && !/\b(?:another|other) apps?\b/i.test(s)) {
      for (const c of s.split(/;\s+/)) {
        const fwClause = /Faith ?Wall/i.test(c) || FW_DOC;
        if (!fwClause || (OTHER_APPS.test(c) && !/Faith ?Wall/i.test(c)) || AUTO_SKIP.test(c)) continue;
        // A widget clause is exempt from the weak phrases only when it is a genuine opt-in sentence or does not
        // talk about the wallpaper ("FaithWall updates your wallpaper every morning, and the widget is nice" is not exempt).
        const widgetClause = /\bwidgets?\b/i.test(c) && (hasOptIn(c) || !/\bwallpapers?\b/i.test(c));
        if (dailyOk(s)) continue;
        if (AUTO_STRONG.test(c) || (!widgetClause && (weakAuto(c) || timedClaim(c)))) {
          const hs = s.replace(/\s+/g, ' ').slice(0, 190);
          if (!out.some((h) => h.id === 'wallpaper-automatic' && h.s === hs)) out.push({ id: 'wallpaper-automatic', s: hs });
          break;
        }
      }
      const comboWords = /\bcombo\b|\bboth together\b|\brun both\b|\bat the same time\b|\byou get both\b|\bside by side\b|\bsimultaneously\b|\balongside\b|\btogether\b/i;
      const bothNamed = /\bwallpapers?\b/i.test(s) && /\bwidgets?\b/i.test(s) && /\b(?:at the same time|you get both|side by side|simultaneously)\b/i.test(s);
      if ((WP_WIDGET_COMBO.test(s) || bothNamed) && !OTHER_APPS.test(s) && !(hasOptIn(s) && !comboWords.test(s))) {
        out.push({ id: 'wallpaper-widget-combo', s: s.replace(/\s+/g, ' ').slice(0, 190) });
      }
    }
    // widget rotation default
    if (aboutFw && !(aboutOtherApp && !FW_DOC) && !OTHER_APPS.test(s) && !/\?\s*["']?\s*$/.test(s) && !/\b(?:another|other) apps?\b/i.test(s) && WIDGET_ROTATION.test(s) && !dailyOk(s) && !hasOptIn(s) && !NEG_ROT.test(s)) {
      out.push({ id: 'widget-rotation-default', soft: true, s: s.replace(/\s+/g, ' ').slice(0, 190), full: s.replace(/\s+/g, ' ').trim() });
    }
  }
}

/** Walk a parsed JSON value, linting every prose string. */
function walkJson(node, loc, file, out) {
  if (typeof node === 'string') {
    const found = [];
    lintText(node, found);
    for (const h of found) out.push({ ...h, loc });
    return;
  }
  if (Array.isArray(node)) {
    node.forEach((n, i) => walkJson(n, `${loc}[${i}]`, file, out));
    return;
  }
  if (node && typeof node === 'object') {
    // A comparison row's FaithWall cell may describe a competitor-relative feature; only lint it when
    // the feature is about FaithWall itself or a generic one.
    const compRow = 'feature' in node && 'faithwall' in node && node.feature !== 'FaithWall' &&
      !/^(Pricing model|Lock-screen format|Wallpaper)/.test(node.feature);
    // seo-priorities.json: only pending items are future copy; done/closed items are history.
    if (file.endsWith('seo-priorities.json') && 'status' in node && node.status !== 'pending') return;
    const ctaNode = node.type === 'cta';
    for (const k of Object.keys(node)) {
      if (k.startsWith('_')) continue;
      if (SKIPKEYS.has(k)) continue;
      if (compRow && k === 'faithwall' && !PROSE_DL_ON) continue;
      const prev = PROSE_DL_EXEMPT;
      if (ctaNode || k === 'ctaTitle' || k === 'ctaDescription') PROSE_DL_EXEMPT = true;
      walkJson(node[k], `${loc}.${k}`, file, out);
      PROSE_DL_EXEMPT = prev;
    }
  }
}

/** Lint a whole file. Returns hits { id, loc, s, lines: number[] | null } (lines: 1-based candidate lines). */
function lintFile(abs) {
  const txt = readFileSync(abs, 'utf8');
  const hits = [];
  FW_DOC = /^public\/[^/]+\.(txt|md)$/.test(rel(abs));
  LEGAL_PAGE = isLegalPage(rel(abs));
  PROSE_DL_ON = PROSE_DL_FILE.test(rel(abs));
  PROSE_DL_EXEMPT = false;
  try {
  if (abs.endsWith('.json')) {
    let data;
    try { data = JSON.parse(txt); } catch (e) {
      return [{ id: 'json-parse', loc: '', s: `JSON does not parse: ${e.message}`, lines: null }];
    }
    const found = [];
    walkJson(data, '', abs, found);
    for (const h of found) hits.push({ ...h, lines: jsonLines(txt, h.s) });
  } else {
    txt.split('\n').forEach((ln, i) => {
      const found = [];
      lintText(ln, found);
      for (const h of found) hits.push({ ...h, loc: `L${i + 1}`, lines: [i + 1] });
    });
  }
  } finally { PROSE_DL_ON = false; PROSE_DL_EXEMPT = false; }
  return hits;
}

/** Candidate 1-based line numbers where a JSON string value containing `sentence` sits in the raw file. */
function jsonLines(raw, sentence) {
  const needles = [JSON.stringify(sentence).slice(1, -1)];
  // The hit text was whitespace-collapsed and truncated; also try a prefix without risky characters.
  const safe = sentence.slice(0, 60).replace(/[^\x20-\x7e]/g, '\0').split('\0')[0].trim();
  if (safe.length >= 12) needles.push(JSON.stringify(safe).slice(1, -1));
  const lines = new Set();
  for (const n of needles) {
    let from = 0;
    for (;;) {
      const at = raw.indexOf(n, from);
      if (at < 0) break;
      lines.add(raw.slice(0, at).split('\n').length);
      from = at + n.length;
    }
    if (lines.size) break;
  }
  return lines.size ? [...lines] : null; // null: could not locate, treat as overlapping
}

// ---------------------------------------------------------------- file sets

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const LINTABLE = /\.(tsx?|json|html|md|txt)$/;
const rel = (abs) => relative(ROOT, abs).split(sep).join('/');

function isLintable(relPath) {
  if (!LINTABLE.test(relPath)) return false;
  if (relPath.startsWith('src/') || relPath.startsWith('.claude/skills/')) return true;
  if (relPath === 'index.html') return true;
  return /^public\/[^/]+\.(txt|md)$/.test(relPath);
}

// The product-fact rules below are English patterns. On a translated text file they see nothing, or by accident
// a look-alike word (French "rotation" next to "widget") without being able to read the qualifier beside it. So
// the files of the translated languages are left to their own rule (--i18n, the no-price rule per language) and
// to the independent second read each language gets before it ships (docs/languages-handover.md, section 4).
const TRANSLATED_TEXT = new RegExp(`^src/data/i18n/(?:${TRANSLATED.map((l) => l.code).join('|') || '-'})/`);

function allFiles() {
  return [
    ...walk(join(ROOT, 'src')),
    join(ROOT, 'index.html'),
    ...walk(join(ROOT, 'public')).filter((f) => /^public\/[^/]+\.(txt|md)$/.test(rel(f))),
    ...walk(join(ROOT, '.claude/skills')),
  ].filter((f) => existsSync(f) && isLintable(rel(f)) && !TRANSLATED_TEXT.test(rel(f)));
}

// ---------------------------------------------------------------- diff mode

function git(args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

/** Parse `git diff -U0` output into Map<relPath, Array<[start, end]>> of added line ranges. */
function parseAdded(diffText, into) {
  let file = null;
  for (const ln of diffText.split('\n')) {
    if (ln.startsWith('+++ ')) {
      file = ln === '+++ /dev/null' ? null : ln.replace(/^\+\+\+ b\//, '');
    } else if (file && ln.startsWith('@@')) {
      const m = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/.exec(ln);
      if (!m) continue;
      const start = Number(m[1]);
      const count = m[2] === undefined ? 1 : Number(m[2]);
      if (count === 0) continue;
      if (!into.has(file)) into.set(file, []);
      into.get(file).push([start, start + count - 1]);
    }
  }
}

function addedRanges(base, worktree) {
  const map = new Map();
  parseAdded(git(['diff', `${base}...HEAD`, '-U0', '--no-color', '--no-ext-diff']), map);
  if (worktree) {
    parseAdded(git(['diff', 'HEAD', '-U0', '--no-color', '--no-ext-diff']), map);
    for (const f of git(['ls-files', '--others', '--exclude-standard']).split('\n').filter(Boolean)) {
      if (!isLintable(f)) continue;
      const n = readFileSync(join(ROOT, f), 'utf8').split('\n').length;
      if (!map.has(f)) map.set(f, []);
      map.get(f).push([1, n]);
    }
  }
  return map;
}

// ---------------------------------------------------------------- reporting

const results = []; // { level: 'FAIL' | 'WARN', rule, where, msg }
const fail = (rule, where, msg) => results.push({ level: 'FAIL', rule, where, msg });
const warn = (rule, where, msg) => results.push({ level: 'WARN', rule, where, msg });

function report() {
  const byRule = new Map();
  for (const r of results) {
    const k = `${r.level} ${r.rule}`;
    if (!byRule.has(k)) byRule.set(k, []);
    byRule.get(k).push(r);
  }
  for (const [k, list] of [...byRule].sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`\n## ${k} (${list.length})`);
    for (const r of list) console.log(`${r.where}${r.where ? '  ' : ''}${r.msg}`);
  }
  const nFail = results.filter((r) => r.level === 'FAIL').length;
  const nWarn = results.length - nFail;
  console.log(`\nlint-facts: ${nFail} FAIL, ${nWarn} WARN`);
  process.exit(nFail > 0 ? 1 : 0);
}

// ---------------------------------------------------------------- text modes

// --diff: a soft rule fails only NEW claims. A sentence that merely moved to another file (the whole sentence is
// already in the base tree, for example English template text moved from a component into
// src/data/i18n/en/*.json) is old text in a new place: it stays the WARN it already is in --all.
let DIFF_BASE = null;
function movedFromBase(h) {
  if (!DIFF_BASE || !h.full || h.full.length < 60) return false;
  try {
    git(['grep', '-q', '-F', '-e', h.full, DIFF_BASE, '--', 'src', 'index.html', 'public']);
    return true;
  } catch {
    return false; // not found (git grep exits 1), or any git error: treat as new text
  }
}

function runText(files, rangesByFile) {
  for (const abs of files) {
    const r = rel(abs);
    const ranges = rangesByFile ? rangesByFile.get(r) : null;
    if (rangesByFile && !ranges) continue; // not changed
    for (const h of lintFile(abs)) {
      if (ranges) {
        const inAdded = h.lines === null || h.lines.some((l) => ranges.some(([a, b]) => l >= a && l <= b));
        if (!inAdded) continue;
      }
      // soft rules: WARN in --all, FAIL on added lines in --diff (WARN when the sentence only moved)
      if (h.soft && !ranges) warn(h.id, `${r} ${h.loc}`, h.s);
      else if (h.soft && movedFromBase(h)) warn(`${h.id} (moved text, already on ${DIFF_BASE})`, `${r} ${h.loc}`, h.s);
      else fail(h.id, `${r} ${h.loc}`, h.s);
    }
  }
}

function runPrompts(files) {
  for (const f of files) {
    const abs = f.startsWith('/') ? f : join(process.cwd(), f);
    if (!existsSync(abs)) { fail('prompt-missing', f, 'file not found'); continue; }
    const txt = readFileSync(abs, 'utf8');
    FW_DOC = false;
    LEGAL_PAGE = false;
    txt.split('\n').forEach((ln, i) => {
      const found = [];
      lintText(ln, found);
      for (const h of found) fail(h.id, `${f} L${i + 1}`, h.s);
    });
  }
}

// ---------------------------------------------------------------- dist mode

function readHeldSlugs() {
  const src = readFileSync(join(ROOT, 'src/data/conversionHold.ts'), 'utf8');
  const block = /HOLD_BLOG_SLUGS[^=]*=\s*new Set\(\[([\s\S]*?)\]\)/.exec(src);
  if (!block) return [];
  return [...block[1].replace(/\/\/.*$/gm, '').matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] || m[2]);
}

/** HOLD_ALL_PILLARS / HOLD_ALL_COMPARE from conversionHold.ts (true unless the file sets the flag to false). */
function readHoldFlag(name) {
  const src = readFileSync(join(ROOT, 'src/data/conversionHold.ts'), 'utf8');
  const m = new RegExp(`export const ${name}\\s*=\\s*(true|false)`).exec(src);
  return m ? m[1] === 'true' : true;
}

function* walkJsonLdNodes(v) {
  if (Array.isArray(v)) { for (const x of v) yield* walkJsonLdNodes(x); return; }
  if (v && typeof v === 'object') {
    yield v;
    for (const k of Object.keys(v)) yield* walkJsonLdNodes(v[k]);
  }
}

const typesOf = (n) => [].concat(n['@type'] || []);

const SITE_LANGS = JSON.parse(readFileSync(join(ROOT, 'src/data/i18n/site.json'), 'utf8')).languages;

/** The proof line of a language's home page (Hero and final card) shows today's number and no other. Null when it does. */
function proofLineProblem(lang, html, count = userCount()) {
  const number = SITE_LANGS[lang].number; // English has none and keeps its own format
  const shown = !number ? count.toLocaleString('en-US')
    : count >= (number.groupFrom ?? 1000) ? String(count).replace(/\B(?=(\d{3})+(?!\d))/g, number.group) : String(count);
  const copy = JSON.parse(readFileSync(join(ROOT, `src/data/i18n/${lang}/home.json`), 'utf8'));
  const want = copy.usedBy.replace('{users}', `${shown}+`);
  const text = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, '\u00a0');
  const times = [...text.matchAll(new RegExp(`(?<!\\d[.,\\u00a0]?)${want.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'g'))].length;
  return times >= 2 ? null : `the proof line "${want}" is on the page ${times} of 2 times`;
}

function runDist() {
  const DIST = join(ROOT, 'dist');
  if (!existsSync(DIST)) { fail('dist-missing', 'dist/', 'dist/ does not exist: run `npm run build` first'); return; }

  // dist/embed/ holds frames other sites put in an iframe (public/embed, docs at /bible-verse-of-the-day/embed): noindex,
  // no site chrome, no WebSite node, no app link. They are not site pages, so the page rules below skip them.
  const htmlFiles = walk(DIST).filter((f) => f.endsWith('.html') && !rel(f).startsWith('dist/embed/'));
  const apps = []; // { file, node }
  const mid = new Map(); // file -> count of data-install-card="mid"
  let linkCount = 0;

  for (const abs of htmlFiles) {
    const r = rel(abs);
    const pageLang = langOfDist(r);
    const buf = readFileSync(abs);
    // (3) NUL bytes: React 18.3.1 writeStringChunk bug, stripped in prerender.mjs.
    if (buf.includes(0)) fail('dist-nul', r, 'contains NUL bytes');
    const html = buf.toString('utf8');

    // (1) App Store links
    for (const m of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/gi)) {
      const href = m[1].replace(/&amp;/g, '&');
      if (!href.includes(`/id${APP_ID}`)) continue;
      linkCount += 1;
      if (href.includes('apps.apple.com/account/')) continue;
      let u;
      try { u = new URL(href, 'https://faithwall.app'); } catch { fail('dist-link', r, `unparseable App Store link: ${href}`); continue; }
      if (u.searchParams.get('pt') !== PT) fail('dist-link-pt', r, `pt != ${PT}: ${href}`);
      const ct = u.searchParams.get('ct');
      if (!ct) fail('dist-link-ct', r, `no ct: ${href}`);
      else if (tokenProblem(ct, pageLang)) fail('dist-link-ct', r, `${tokenProblem(ct, pageLang)}: ${href}`);
    }
    // Smart App Banner carries a campaign too.
    const banner = /<meta\s+name="apple-itunes-app"\s+content="([^"]*)"/i.exec(html);
    if (banner) {
      const content = banner[1].replace(/&amp;/g, '&');
      const ct = /[?&,\s]ct=([^&,\s]+)/.exec(content)?.[1];
      const pt = /(?:^|[?&,\s=])pt=([^&,\s]+)/.exec(content)?.[1];
      if (pt !== PT) fail('dist-link-pt', r, `apple-itunes-app pt != ${PT}: ${content}`);
      if (!ct) fail('dist-link-ct', r, 'apple-itunes-app has no ct');
      else if (tokenProblem(ct, pageLang)) fail('dist-link-ct', r, `apple-itunes-app ${tokenProblem(ct, pageLang)}`);
    }

    // (7) subscription-mention over the visible text, meta content and JSON-LD strings (legal pages exempt)
    {
      const decode = (t) => t.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const metas = [...html.matchAll(/<meta\b[^>]*\bcontent="([^"]*)"[^>]*>/gi)].map((m) => decode(m[1]));
      const ld = [];
      for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
        try { for (const n of walkJsonLdNodes(JSON.parse(m[1]))) for (const v of Object.values(n)) if (typeof v === 'string') ld.push(v); } catch { /* reported below */ }
      }
      const visible = decode(html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
      LEGAL_PAGE = isLegalPage(r);
      FW_DOC = false;
      const found = [];
      for (const t of [visible, ...metas, ...ld]) lintText(t, found);
      LEGAL_PAGE = false;
      const seen = new Set();
      for (const h of found) if (h.id === 'subscription-mention' && !seen.has(h.s)) { seen.add(h.s); fail(h.id, r, h.s); }
    }

    // (2) JSON-LD
    let websites = 0;
    for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
      let data;
      try { data = JSON.parse(m[1]); } catch (e) { fail('dist-jsonld', r, `JSON-LD does not parse: ${e.message}`); continue; }
      for (const node of walkJsonLdNodes(data)) {
        const types = typesOf(node);
        if (types.includes('MobileApplication') || types.includes('SoftwareApplication')) apps.push({ file: r, node });
        if (types.includes('WebSite')) {
          websites += 1;
          const alt = node.alternateName;
          if (!alt || (Array.isArray(alt) && alt.length === 0)) fail('dist-website', r, 'WebSite node has no alternateName');
        }
        if ('aggregateRating' in node || types.includes('AggregateRating')) fail('dist-aggregate-rating', r, 'aggregateRating in JSON-LD');
      }
    }
    if (websites !== 1) fail('dist-website', r, `expected exactly one WebSite node, found ${websites}`);

    // (6) install card counts
    mid.set(r, (html.match(/data-install-card="mid"/g) || []).length);
  }

  // (2) one app node per language: the English one on dist/index.html, one on each translated home page, none elsewhere
  const langHomes = new Map(TRANSLATED.map((l) => [`dist${l.path}/index.html`, l]));
  const enApps = apps.filter((a) => !langHomes.has(a.file));
  if (enApps.length !== 1) fail('dist-app-node', 'dist/', `expected exactly one MobileApplication/SoftwareApplication node outside the translated home pages, found ${enApps.length}${enApps.length ? ` (${enApps.map((a) => a.file).join(', ')})` : ''}`);
  for (const a of enApps) {
    if (a.file !== 'dist/index.html') fail('dist-app-node', a.file, 'app node must be on a home page only');
    if (a.node.operatingSystem !== facts.minIOSText) fail('dist-app-node', a.file, `operatingSystem "${a.node.operatingSystem}" != "${facts.minIOSText}"`);
    if (a.node.downloadUrl !== facts.storeUrl) fail('dist-app-node', a.file, `downloadUrl "${a.node.downloadUrl}" != "${facts.storeUrl}"`);
  }
  for (const [file, lang] of langHomes) {
    if (!existsSync(join(ROOT, file))) continue; // the language is held or its home page is
    const own = apps.filter((a) => a.file === file);
    if (own.length !== 1) { fail('dist-app-node', file, `expected exactly one app node on the ${lang.code} home page, found ${own.length}`); continue; }
    const { node } = own[0];
    const store = LANG_SITE[lang.code]?.store?.url;
    if (node.inLanguage !== lang.htmlLang) fail('dist-app-node', file, `inLanguage "${node.inLanguage}" != "${lang.htmlLang}"`);
    if (node.downloadUrl !== store) fail('dist-app-node', file, `downloadUrl "${node.downloadUrl}" != "${store}" (site.json)`);
    if (!String(node.operatingSystem ?? '').includes(`iOS ${facts.minIOS}`)) fail('dist-app-node', file, `operatingSystem "${node.operatingSystem}" does not name iOS ${facts.minIOS}`);
  }

  // (4) 404.html
  const nf = join(DIST, '404.html');
  if (!existsSync(nf)) fail('dist-404', 'dist/404.html', 'missing');
  else {
    const html = readFileSync(nf, 'utf8');
    if (!/<div id="root" data-not-found="1">/.test(html)) fail('dist-404', 'dist/404.html', 'root is not <div id="root" data-not-found="1">');
    const robots = [...html.matchAll(/<meta\b[^>]*\bname="robots"[^>]*>/gi)].map((m) => m[0]);
    if (robots.length !== 1) fail('dist-404', 'dist/404.html', `expected exactly one robots meta, found ${robots.length}`);
    else if (!/noindex/i.test(robots[0])) fail('dist-404', 'dist/404.html', `robots meta is not noindex: ${robots[0]}`);
    if (/<link\b[^>]*rel="canonical"/i.test(html)) fail('dist-404', 'dist/404.html', 'has a canonical link');
  }

  // (5) every sitemap <loc> maps to a dist file
  const distSitemap = join(DIST, 'sitemap.xml');
  const sitemapPaths = new Set();
  if (!existsSync(distSitemap)) fail('dist-sitemap', 'dist/sitemap.xml', 'missing');
  else {
    const xml = readFileSync(distSitemap, 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const u = new URL(m[1].trim());
      const p = u.pathname.replace(/\/$/, '') || '/';
      sitemapPaths.add(p);
      const file = p === '/' ? join(DIST, 'index.html') : join(DIST, p.slice(1), 'index.html');
      if (!existsSync(file)) fail('dist-sitemap', m[1], `no dist file (${rel(file)})`);
    }
  }
  // Prerendered pages that the sitemap does not list (informational).
  for (const abs of htmlFiles) {
    const r = rel(abs);
    if (r === 'dist/404.html') continue;
    const p = r === 'dist/index.html' ? '/' : '/' + r.replace(/^dist\//, '').replace(/\/index\.html$/, '');
    if (sitemapPaths.size && !sitemapPaths.has(p)) warn('dist-not-in-sitemap', r, `${p} is prerendered but not in the sitemap`);
  }

  // (6) held pages carry no mid card; no page carries more than one
  const held = [];
  for (const slug of readHeldSlugs()) held.push(`dist/blog/${slug}/index.html`);
  const pillars = JSON.parse(readFileSync(join(ROOT, 'src/data/pillars.json'), 'utf8'));
  if (readHoldFlag('HOLD_ALL_PILLARS')) for (const slug of Object.keys(pillars)) held.push(`dist/${slug}/index.html`);
  const comps = JSON.parse(readFileSync(join(ROOT, 'src/data/comparisons.json'), 'utf8'));
  if (readHoldFlag('HOLD_ALL_COMPARE')) for (const c of Object.values(comps)) held.push(`dist/${c.slug}/index.html`);
  for (const f of held) {
    if (!mid.has(f)) { fail('dist-held', f, 'held page not found in dist'); continue; }
    if (mid.get(f) > 0) fail('dist-held', f, 'held page carries a mid install card');
  }
  for (const [f, n] of mid) if (n > 1) fail('dist-mid-count', f, `${n} mid install cards (max 1)`);

  // (8) the proof line of the home pages
  for (const lang of Object.keys(SITE_LANGS)) {
    const r = lang === 'en' ? 'dist/index.html' : `dist/${lang}/index.html`;
    const why = existsSync(join(ROOT, r)) ? proofLineProblem(lang, readFileSync(join(ROOT, r), 'utf8')) : 'home page not in dist';
    if (why) fail('dist-proof-line', r, why);
  }

  console.log(`dist: ${htmlFiles.length} html files, ${linkCount} App Store links, ${apps.length} app node(s), ${held.length} held pages checked`);
}

// ---------------------------------------------------------------- self-test

/** Each case: [text, ruleId, shouldHit, fwDoc?]. Exits 0 when every case behaves, 1 otherwise. */
function selfTest() {
  const cases = [
    // the daily verse of FaithWall 3.0: true with iOS 27 or the app's own switch named, wrong without
    ['On iOS 27, FaithWall can bring a new verse to your wallpaper every morning.', 'wallpaper-automatic', false],
    ['FaithWall updates your wallpaper with a new verse every morning.', 'wallpaper-automatic', true],
    ['On iOS 27 FaithWall changes your wallpaper automatically every hour.', 'wallpaper-automatic', true],
    ['On iOS 16 to 26 the first update of each day brings the next verse in FaithWall.', 'wallpaper-automatic', false],
    // bible-reader-denial
    ['FaithWall is not a Bible reader.', 'bible-reader-denial', true],
    ["It isn't a Bible reader, so it complements either one.", 'bible-reader-denial', true],
    ['- Not a Bible reader', 'bible-reader-denial', true],
    ['No (not a Bible reader)', 'bible-reader-denial', true],
    ['The app is not a Bible-reading app.', 'bible-reader-denial', true],
    ['FaithWall has a built-in Bible browser (all books and chapters), but it is not a study app.', 'bible-reader-denial', false],
    ["FaithWall doesn't try to be a Bible-reading app, a journal, or a community.", 'bible-reader-denial', false],
    ['- **Pray.com** isn\'t a Bible reader.', 'bible-reader-denial', false],
    ['Free to download. Not a Bible-reading app — a verse you pick', 'bible-reader-denial', true],
    ['FaithWall is not a Bible app.', 'bible-reader-denial', true],
    ['FaithWall is not really a Bible reader.', 'bible-reader-denial', true],
    ["FaithWall isn't a Bible app for reading.", 'bible-reader-denial', true],
    ['FaithWall is no Bible reader.', 'bible-reader-denial', true],
    // count-mismatch
    ['FaithWall offers 40 translations of the Bible.', 'count-mismatch', true],
    ['The FaithWall interface comes in 12 languages.', 'count-mismatch', true],
    ['- Pick your own verse in 20 translations', 'count-mismatch', true, true],
    ['FaithWall offers 34 translations and a 10-language interface in 10 languages.', 'count-mismatch', false],
    ['YouVersion has 2,000 translations; FaithWall has 34 translations.', 'count-mismatch', false],
    ['The Bible has been translated into 3,000 languages.', 'count-mismatch', false],
    ['FaithWall quotes the KJV, one of 500 translations of the Bible.', 'count-mismatch', false],
    ['- App interface in 10 languages', 'count-mismatch', false, true],
    // widget-rotation-default (soft)
    ['FaithWall has a widget that starts with your verse and then shows random verses.', 'widget-rotation-default', true],
    ['FaithWall\'s lock-screen widget rotates fresh verses every hour.', 'widget-rotation-default', true],
    ['- **Widget**: a lock-screen widget that rotates random verses.', 'widget-rotation-default', true, true],
    ['FaithWall\'s widget shows the verse you picked; an optional setting (off by default) shows random verses instead.', 'widget-rotation-default', false],
    ['If you turn on rotation, the FaithWall widget shows random verses.', 'widget-rotation-default', false],
    ['YouVersion has a widget that rotates a new verse every day.', 'widget-rotation-default', false],
    ['- **Fighter Verses** has a widget that rotates random verses.', 'widget-rotation-default', false, true],
    ['FaithWall shows the verse you picked in a lock-screen widget.', 'widget-rotation-default', false],
    ["FaithWall's widget will change to a different verse each hour.", 'widget-rotation-default', true],
    ['Does the FaithWall widget rotate verses?', 'widget-rotation-default', false],
    ['FaithWall pairs well with a rotating-verse widget from another app.', 'widget-rotation-default', false],
    // widget-rotation-default: widened phrasings
    ['FaithWall brings a fresh verse on its own.', 'widget-rotation-default', true],
    ['FaithWall cycles a fresh verse onto your lock screen automatically.', 'widget-rotation-default', true],
    ['The direct answer: FaithWall is the only option here that rotates itself.', 'widget-rotation-default', true],
    ['| FaithWall | Wallpaper plus widget | Rotates automatically | Free download |', 'widget-rotation-default', true],
    ["FaithWall's widget brings a fresh verse on its own, hourly, every 8 hours or daily.", 'widget-rotation-default', true],
    ['FaithWall rotates verses only if you turn on the optional Auto-rotate verses setting.', 'widget-rotation-default', false],
    ['Auto-rotate verses exists only in the widget setup.', 'widget-rotation-default', false, true],
    ['The Bible App brings a fresh verse on its own.', 'widget-rotation-default', false],
    // wallpaper-automatic
    ["FaithWall puts today's verse on your lock screen automatically.", 'wallpaper-automatic', true],
    ['FaithWall runs in the background, nothing to open.', 'wallpaper-automatic', true],
    ['FaithWall applies the wallpaper through an Apple Shortcut you can automate — nothing to tap.', 'wallpaper-automatic', true],
    ['The FaithWall wallpaper changes every morning.', 'wallpaper-automatic', true],
    ['FaithWall is the app that makes that lock screen change automatically.', 'wallpaper-automatic', true],
    ['Hallow is what you open intentionally; FaithWall is what you see automatically.', 'wallpaper-automatic', true],
    ["- Puts today's verse on your lock screen", 'wallpaper-automatic', true, true],
    ['FaithWall changes your wallpaper while the app is closed.', 'wallpaper-automatic', true],
    ['A Shortcuts automation in FaithWall swaps the verse each day.', 'wallpaper-automatic', true],
    ['FaithWall asks for 60 seconds once, then works on its own.', 'wallpaper-automatic', true],
    ['The wallpaper never changes by itself.', 'wallpaper-automatic', false, true],
    ['FaithWall runs the Shortcut for you after you pick a verse.', 'wallpaper-automatic', false],
    ['If you turn on Auto-rotate verses, the FaithWall widget shows a fresh verse every day.', 'wallpaper-automatic', false],
    ["Hallow sends today's verse automatically; FaithWall keeps the verse you picked.", 'wallpaper-automatic', false],
    ['YouVersion puts the verse of the day on your lock screen automatically.', 'wallpaper-automatic', false],
    ['Does FaithWall change the wallpaper automatically?', 'wallpaper-automatic', false],
    ['FaithWall renews automatically unless you cancel in Settings.', 'wallpaper-automatic', false],
    ["- **Fighter Verses** shows today's verse automatically.", 'wallpaper-automatic', false, true],
    ['- Wallpaper: applied with an Apple Shortcut; it stays until you pick another verse.', 'wallpaper-automatic', false, true],
    ['FaithWall keeps the verse you picked on your lock screen until you pick another.', 'wallpaper-automatic', false],
    ['FaithWall changes your lock screen every morning.', 'wallpaper-automatic', true],
    ['FaithWall changes your wallpaper every day.', 'wallpaper-automatic', true],
    ['FaithWall updates your lock screen daily.', 'wallpaper-automatic', true],
    ['FaithWall swaps your wallpaper verse daily without you opening the app.', 'wallpaper-automatic', true],
    ['FaithWall rotates your wallpaper each morning.', 'wallpaper-automatic', true],
    ['Set it once and FaithWall keeps your wallpaper fresh every day.', 'wallpaper-automatic', true],
    ['Your FaithWall lock screen updates itself overnight.', 'wallpaper-automatic', true],
    ['FaithWall updates your wallpaper in the background.', 'wallpaper-automatic', true],
    ['FaithWall changes the verse in the background.', 'wallpaper-automatic', true],
    ['FaithWall works behind the scenes to update your wallpaper.', 'wallpaper-automatic', true],
    ["FaithWall's widget changes your wallpaper in the background, and the setting is easy to find.", 'wallpaper-automatic', true],
    ['FaithWall does not update your wallpaper in the background.', 'wallpaper-automatic', false],
    ['If you turn on Auto-rotate verses, the FaithWall widget rotates verses every day.', 'wallpaper-automatic', false],
    ['If you install FaithWall, the widget rotates fresh verses every hour.', 'widget-rotation-default', true],
    ['If you use FaithWall, the widget rotates random verses.', 'widget-rotation-default', true],
    ['The FaithWall widget shows random verses, and the setting is easy to find.', 'widget-rotation-default', true],
    ['If you turn on Auto-rotate verses, the FaithWall widget shows random verses.', 'widget-rotation-default', false],
    // wallpaper-widget-combo
    ["FaithWall's widget and wallpaper work together.", 'wallpaper-widget-combo', true],
    ["Run FaithWall's wallpaper alongside its widget.", 'wallpaper-widget-combo', true],
    ["Use FaithWall's wallpaper and widget at the same time.", 'wallpaper-widget-combo', true],
    ['FaithWall pairs a wallpaper with a widget so you get both.', 'wallpaper-widget-combo', true],
    ['FaithWall sits on your lock screen as a wallpaper, with a widget that rotates fresh verses.', 'wallpaper-widget-combo', true],
    ['Most people run both together: FaithWall for the wallpaper and its widget.', 'wallpaper-widget-combo', true],
    ['With FaithWall, use an anchor verse as the wallpaper and a daily rotation in a small widget.', 'wallpaper-widget-combo', true],
    ['FaithWall lets you run a wallpaper for one anchor verse plus a widget for daily rotation.', 'wallpaper-widget-combo', true],
    ["FaithWall's widget + wallpaper combo is the strongest setup.", 'wallpaper-widget-combo', true],
    ['FaithWall: a lock-screen widget that rotates fresh verses, and a Shortcuts-applied wallpaper.', 'wallpaper-widget-combo', true],
    ['FaithWall has two setups: a wallpaper or a widget.', 'wallpaper-widget-combo', false],
    ['FaithWall has two separate setups: the wallpaper setup keeps one verse until you pick another, and the widget setup shows your verse in a small widget.', 'wallpaper-widget-combo', false],
    ['FaithWall puts it on your lock screen as a wallpaper, or shows it in a widget with an optional Auto-rotate verses setting.', 'wallpaper-widget-combo', false],
    ['YouVersion offers a widget and a wallpaper with fresh verses daily.', 'wallpaper-widget-combo', false],
    ['- Wallpaper and widget are separate setups; you switch between them in Settings.', 'wallpaper-widget-combo', false, true],
    // round 7 probe battery (see probe-final.txt): timing, passive, hands-off, brandless, negated modals
    ['Every morning FaithWall puts a new verse on your lock screen.', 'wallpaper-automatic', true],
    ['Get a lock screen that refreshes itself daily', 'wallpaper-automatic', true],
    ['A lock screen that updates itself every morning.', 'wallpaper-automatic', true],
    ['FaithWall gives you a wallpaper that changes itself each night.', 'wallpaper-automatic', true],
    ['FaithWall changes your wallpaper every few hours.', 'wallpaper-automatic', true],
    ['FaithWall updates your lock screen once a day.', 'wallpaper-automatic', true],
    ['FaithWall swaps the verse at night.', 'wallpaper-automatic', true],
    ['FaithWall refreshes your wallpaper overnight.', 'wallpaper-automatic', true],
    ['FaithWall changes your verse every 30 minutes.', 'wallpaper-automatic', true],
    ['FaithWall updates your lock screen while your phone is locked.', 'wallpaper-automatic', true],
    ['FaithWall changes your wallpaper while you sleep.', 'wallpaper-automatic', true],
    ['A new verse appears on your FaithWall lock screen every morning.', 'wallpaper-automatic', true],
    ['With FaithWall, your wallpaper is refreshed each day.', 'wallpaper-automatic', true],
    ['A fresh verse shows up on your lock screen with FaithWall every day.', 'wallpaper-automatic', true],
    ['Your FaithWall wallpaper gets updated every night.', 'wallpaper-automatic', true],
    ['FaithWall is fully automated: the verse on your lock screen changes without you.', 'wallpaper-automatic', true],
    ['FaithWall runs your lock screen on autopilot.', 'wallpaper-automatic', true],
    ['FaithWall puts your lock screen on auto-pilot.', 'wallpaper-automatic', true],
    ['The FaithWall SEO autopilot drafts one post a day (faithwall-seo-autopilot-local).', 'wallpaper-automatic', false],
    ['FaithWall is set and forget: your wallpaper keeps changing.', 'wallpaper-automatic', true],
    ['Set it and forget it: FaithWall handles your lock screen verse.', 'wallpaper-automatic', true],
    ['FaithWall is hands-free, so your wallpaper updates itself.', 'wallpaper-automatic', true],
    ['Each morning, FaithWall delivers a different verse to your lock screen.', 'wallpaper-automatic', true],
    ['FaithWall brings you a new verse on your lock screen daily.', 'wallpaper-automatic', true],
    ['At night FaithWall swaps in a new wallpaper verse.', 'wallpaper-automatic', true],
    ['Every hour FaithWall refreshes the verse on your wallpaper.', 'wallpaper-automatic', true],
    ['Every evening FaithWall sends a new verse to your lock screen.', 'wallpaper-automatic', true],
    ['FaithWall automatically updates your lock screen verse.', 'wallpaper-automatic', true],
    ['Your FaithWall verse updates by itself.', 'wallpaper-automatic', true],
    ['FaithWall rotates your wallpaper nightly.', 'wallpaper-automatic', true],
    ['FaithWall keeps your lock screen fresh every day.', 'wallpaper-automatic', true],
    ['FaithWall puts a different verse on your wallpaper each morning.', 'wallpaper-automatic', true],
    ['FaithWall renews your wallpaper verse every day.', 'wallpaper-automatic', true],
    ['The FaithWall wallpaper replaces the verse every 8 hours.', 'wallpaper-automatic', true],
    ['You won\'t need to open anything: FaithWall changes your wallpaper every morning.', 'wallpaper-automatic', true],
    ['FaithWall works in the background to change your verse daily.', 'wallpaper-automatic', true],
    ['FaithWall runs behind the scenes so your verse is always new.', 'wallpaper-automatic', true],
    ['FaithWall\'s Shortcuts automation swaps the verse for you each day.', 'wallpaper-automatic', true],
    ['FaithWall changes your lock screen verse even when the app is closed, while you sleep.', 'wallpaper-automatic', true],
    ['FaithWall\'s wallpaper updates every day, plus a widget for quick access.', 'wallpaper-automatic', true],
    ['Your lock screen verse is replaced every morning by FaithWall.', 'wallpaper-automatic', true],
    ['FaithWall makes your wallpaper a self-updating lock screen.', 'wallpaper-automatic', true],
    ['Wake up to a new verse on your FaithWall lock screen every day.', 'wallpaper-automatic', true],
    ['FaithWall sets a new wallpaper verse every night while you sleep.', 'wallpaper-automatic', true],
    ['Choose your verse once, and FaithWall refreshes it daily.', 'wallpaper-automatic', true],
    ['Get a wallpaper that changes itself every morning.', 'wallpaper-automatic', true],
    ['Looking for a lock screen that updates itself?', 'wallpaper-automatic', true],
    ['The FaithWall widget rotates random verses.', 'widget-rotation-default', true],
    ['FaithWall puts a widget and a rotating wallpaper on your lock screen at the same time.', 'wallpaper-widget-combo', true],
    ['FaithWall is hands off: it changes the wallpaper for you every day.', 'wallpaper-automatic', true],
    ['FaithWall cannot change your wallpaper while the app is closed.', 'wallpaper-automatic', false],
    ['FaithWall can\'t update the wallpaper by itself; you pick a verse and it runs the Shortcut.', 'wallpaper-automatic', false],
    ['Pick a new verse and FaithWall runs the Shortcut for you.', 'wallpaper-automatic', false],
    ['Edit your verse and the app re-applies it.', 'wallpaper-automatic', false],
    ['The wallpaper stays until you pick another verse.', 'wallpaper-automatic', false],
    ['Style changes need Update Wallpaper Now.', 'wallpaper-automatic', false],
    ['A Shortcuts automation can only re-apply the last image; it cannot change the verse.', 'wallpaper-automatic', false],
    ['FaithWall will not change your wallpaper on its own.', 'wallpaper-automatic', false],
    ['FaithWall puts the verse you picked on your lock screen.', 'wallpaper-automatic', false],
    ['If you turn on Auto-rotate verses, the FaithWall widget shows a random verse every hour.', 'wallpaper-automatic', false],
    ['The FaithWall widget shows your verse; the optional Auto-rotate verses setting then shows random Bible verses every 8 hours or once a day.', 'wallpaper-automatic', false],
    ['FaithWall\'s widget can rotate verses every day if you enable Auto-rotate verses.', 'wallpaper-automatic', false],
    ['Every morning you can pick a new verse and FaithWall puts it on your lock screen.', 'wallpaper-automatic', false],
    ['When you pick a new verse, FaithWall applies it to your wallpaper within seconds.', 'wallpaper-automatic', false],
    ['FaithWall keeps the verse you picked on your lock screen until you pick another.', 'wallpaper-automatic', false],
    ['Setup takes 60 seconds, and the wallpaper stays until you change it.', 'wallpaper-automatic', false],
    ['Nothing runs in the background: FaithWall only changes the wallpaper when you pick a verse.', 'wallpaper-automatic', false],
    ['FaithWall does not update your wallpaper overnight.', 'wallpaper-automatic', false],
    ['Deleting the verse blanks the wallpaper.', 'wallpaper-automatic', false],
    ['Settings > Change Setup Mode switches between the wallpaper setup and the widget setup.', 'wallpaper-automatic', false],
    ['FaithWall has two setups: the wallpaper setup and the widget setup.', 'wallpaper-automatic', false],
    ['You won\'t need to open the Shortcuts app to set the wallpaper.', 'wallpaper-automatic', false],
    ['Does FaithWall change your wallpaper every morning?', 'wallpaper-automatic', false],
    ['Hallow sends a new verse every morning; FaithWall keeps the verse you picked.', 'wallpaper-automatic', false],
    ['YouVersion has a lock screen that refreshes itself daily.', 'wallpaper-automatic', false],
    ['Read the verse you picked every day on your FaithWall lock screen.', 'wallpaper-automatic', false],
    ['FaithWall renews automatically unless you cancel in Settings.', 'wallpaper-automatic', false],
    ['Free to download.', 'wallpaper-automatic', false],
    // free-use-claim (2026-11-17): the app is never called free to use; download points, competitors, the web maker tool and legal text are fine
    ['Use FaithWall for free.', 'free-any', true],
    ['You can use FaithWall for free to get access to all the features.', 'free-any', true],
    ['All features for free.', 'free-any', true],
    ['FaithWall is a free app.', 'free-any', true],
    ['FaithWall is free.', 'free-any', true],
    ["FaithWall's free version shows one verse.", 'free-any', true],
    ['The free tier of FaithWall includes widgets.', 'free-any', true],
    ['FaithWall costs nothing.', 'free-any', true],
    ['Try FaithWall at no cost.', 'free-any', true],
    ['FaithWall has a free trial.', 'free-any', true],
    ["Get FaithWall's free widgets.", 'free-any', true],
    ['The app is free to use.', 'free-any', true],
    ['Make a free wallpaper here and get the free app.', 'free-any', true],
    ['FaithWall is free and never shows ads.', 'free-any', true],
    ['Try FaithWall free.', 'free-any', true],
    ['Get the free FaithWall app.', 'free-any', true],
    ['FaithWall (free) shows the verse.', 'free-any', true],
    ['FaithWall is gratis for everyone.', 'free-any', true],
    ["FaithWall doesn't cost anything.", 'free-any', true],
    ['Free to use, no sign-up.', 'free-any', true],
    ['| FaithWall | Lock screen | Free |', 'free-any', true],
    ['This free web maker exports PNGs, and FaithWall is free.', 'free-any', true],
    ['Olive Tree has a free version and FaithWall has a lock screen.', 'free-any', false],
    ['Make a free wallpaper here, then get the app.', 'free-any', false],
    ['Use this free maker, then download FaithWall.', 'free-any', false],
    ['The free wallpaper maker on faithwall.app is free to use in your browser.', 'free-any', false],
    ['Free to download.', 'free-any', false],
    ['Download for free', 'free-any', false],
    ['Download FaithWall for free', 'free-any', false],
    ['FaithWall is free to download.', 'free-any', false],
    ['Free download on the App Store', 'free-any', false],
    ['YouVersion is free with no ads.', 'free-any', false],
    ['YouVersion is completely free.', 'free-any', false],
    ['Hallow offers a free trial before the subscription starts.', 'free-any', false],
    ['Design it in this free web maker, then set it as your wallpaper.', 'free-any', false],
    ['Exports from this page are free.', 'free-any', false],
    ['This free Bible verse wallpaper maker turns any verse into an image in your browser.', 'free-any', false],
    ['Never call the app free.', 'free-any', false],
    // subscription-mention (hard rule, 2026-11-17): our subscription, price, trial and paywall are never mentioned
    ['A subscription is required to use FaithWall.', 'subscription-mention', true],
    ['Free to download; a subscription unlocks it.', 'subscription-mention', true],
    ['See price in app.', 'subscription-mention', true],
    ["Prices and terms: see today's terms in the App Store.", 'subscription-mention', true],
    ['FaithWall is free to download, with an in-app subscription.', 'subscription-mention', true],
    ['Start a 7-day free trial of FaithWall Premium.', 'subscription-mention', true],
    ['Hallow is a subscription app with a free trial.', 'subscription-mention', false],
    ['Free to download.', 'subscription-mention', false],
    ['Never mention the subscription or the price on the site.', 'subscription-mention', false],
    ['FaithWall shows the verse you picked on a lock screen you check 186 times a day.', 'wallpaper-automatic', false],
    ['You can change your FaithWall verse whenever you like.', 'wallpaper-automatic', false],
    ['FaithWall\'s Update Wallpaper Now button applies your new colours.', 'wallpaper-automatic', false],
    // round 8: subject-first change verbs, brandless, invented style, trailing hands-off
    ['Your wallpaper verse changes every day.', 'wallpaper-automatic', true],
    ['Your lock screen verse changes every day automatically.', 'wallpaper-automatic', true],
    ['FaithWall shuffles your lock screen verse daily.', 'wallpaper-automatic', true],
    ['The app updates your lock screen every 24 hours with a new passage.', 'wallpaper-automatic', true],
    ['The verse on your wallpaper is updated daily by the app.', 'wallpaper-automatic', true],
    ['FaithWall cycles through your verses so your wallpaper never gets stale.', 'wallpaper-automatic', true],
    ['FaithWall refreshes the wallpaper verse whenever your phone is locked.', 'wallpaper-automatic', true],
    ['You will get a new lock screen verse each day from FaithWall.', 'wallpaper-automatic', true],
    ['FaithWall lets you schedule your wallpaper to switch verses overnight.', 'wallpaper-automatic', true],
    ['FaithWall lock screen verse: new one every morning, no taps needed.', 'wallpaper-automatic', true],
    ['An app that changes your lock screen verse every day automatically.', 'wallpaper-automatic', true],
    ['Your lock screen gets a brand new Bible verse each day, hands-off.', 'wallpaper-automatic', true],
    ['FaithWall keeps rotating the wallpaper so each unlock shows a new verse.', 'wallpaper-automatic', true],
    ['Every morning your lock screen is different thanks to FaithWall.', 'wallpaper-automatic', true],
    ['FaithWall keeps your lock screen verse current without you lifting a finger.', 'wallpaper-automatic', true],
    ['FaithWall delivers a verse to your lock screen daily.', 'wallpaper-automatic', true],
    ['Every morning FaithWall puts a new passage on your lock screen.', 'wallpaper-automatic', true],
    ["Schedule it 6:30-7:00am, silence notifications, and let FaithWall's contemplative style auto-activate.", 'wallpaper-automatic', true],
    ['Tap Set Lock Screen in FaithWall.', 'no-set-lockscreen-button', true],
    ['Edit the verse and FaithWall re-applies the wallpaper automatically.', 'wallpaper-automatic', false],
    ['Once a day you might pick a new verse, and FaithWall applies it right away.', 'wallpaper-automatic', false],
    ['FaithWall is not hands-free: you pick the verse yourself.', 'wallpaper-automatic', false],
    ["FaithWall can't rotate the lock screen verse automatically, but you can swap it any time.", 'widget-rotation-default', false],
    ['Your wallpaper verse changes when you pick another one.', 'wallpaper-automatic', false],
    ['The verse stays until you change it.', 'wallpaper-automatic', false],
    ['Hallow lets you schedule a lock screen that changes every day.', 'wallpaper-automatic', false],
    ['Give that Focus its own lock screen in iOS, and your lock screen switches when the Focus starts.', 'wallpaper-automatic', false],
  ];
  // the proof line's number: only the exact one passes, "N+" stays the floor
  const exact = userCount().toLocaleString('en-US');
  cases.push(
    [`FaithWall has ${exact} believers.`, 'count-mismatch', false],
    ['FaithWall has 7,001 believers.', 'count-mismatch', true],
    ['FaithWall has 6,438 believers.', 'count-mismatch', true],
    ['FaithWall has over 6,400 believers.', 'count-mismatch', userFloor() !== 6400],
    ['About 3,000 believers were added that day.', 'count-mismatch', false],
    [`FaithWall has ${exact}+ believers.`, 'count-mismatch', false],
    ['FaithWall has 6,400+ believers.', 'count-mismatch', userFloor() !== 6400],
    ['FaithWall has 7,001+ believers.', 'count-mismatch', true],
    ['FaithWall has 6,438+ believers.', 'count-mismatch', true],
    [`FaithWall has ${exact}+ downloads.`, 'count-mismatch', userCount() !== userFloor()],
  );
  let bad = 0;
  const page = (line) => `<span>${line}</span><p><span>${line}</span></p>`;
  const proof = [
    ['en', page('6,437+ believers'), 6437, true], ['de', page('6.437+ Gläubige'), 6437, true], ['fr', page('6\u00a0437+ croyants'), 6437, true],
    ['pl', page('6437+ wierzących'), 6437, true], ['ru', page('6441+ верующих'), 6441, true], ['ko', page('성도 6,437+명'), 6437, true],
    ['en', page('6,437 believers'), 6437, false], ['en', page('7,001+ believers'), 6437, false], ['en', page('16,437+ believers'), 6437, false],
    ['en', page('6,438+ believers'), 6437, false], ['en', page('6,400+ downloads'), 6437, false], ['de', page('6.439+ Gläubige'), 6437, false],
  ];
  if (SITE_LANGS.fr.number.group !== '\u00a0') proof[2][1] = page(`6${SITE_LANGS.fr.number.group}437+ croyants`);
  for (const [lang, html, count, ok] of proof) {
    if ((proofLineProblem(lang, html, count) === null) !== ok) { bad++; console.log(`SELF-TEST FAIL proof line ${lang} expected ${ok ? 'pass' : 'fail'}: ${html}`); }
  }
  const odd = [[6437, 6437], [6438, 6437], [6400, 6399], [0, 0], ['6437', 0]];
  for (const [n, want] of odd) if (oddOf(n) !== want) { bad++; console.log(`SELF-TEST FAIL oddOf(${n}) is ${oddOf(n)}, not ${want}`); }
  if (floorOf(6399) !== 6300 || userCount() % 2 !== 1) { bad++; console.log('SELF-TEST FAIL floorOf / userCount'); }
  for (const [text, id, want, doc] of cases) {
    FW_DOC = !!doc;
    const found = [];
    lintText(text, found);
    const got = id === 'free-any' ? found.some((h) => ['free-claim', 'free-use-claim', 'price-or-trial', 'subscription-mention'].includes(h.id)) : found.some((h) => h.id === id);
    if (got !== want) { bad++; console.log(`SELF-TEST FAIL [${id}] expected ${want ? 'hit' : 'no hit'}: ${text}`); }
  }
  // soft hits must be WARN in --all (no ranges) and FAIL in --diff (ranges)
  FW_DOC = false;
  const soft = []; lintText('FaithWall has a widget that shows random verses.', soft);
  if (!soft.some((h) => h.id === 'widget-rotation-default' && h.soft === true)) { bad++; console.log('SELF-TEST FAIL widget-rotation-default is not soft'); }
  const hard = []; lintText('FaithWall is not a Bible reader.', hard);
  if (hard.some((h) => h.soft)) { bad++; console.log('SELF-TEST FAIL bible-reader-denial must not be soft'); }
  for (const [txt, id] of [["FaithWall puts today's verse on your lock screen automatically.", 'wallpaper-automatic'], ['FaithWall sits on your lock screen as a wallpaper, with a widget that rotates fresh verses.', 'wallpaper-widget-combo']]) {
    const h = []; lintText(txt, h);
    if (!h.some((x) => x.id === id) || h.some((x) => x.id === id && x.soft)) { bad++; console.log(`SELF-TEST FAIL ${id} must be a hard rule`); }
  }
  // subscription-mention is skipped on the legal pages (path exemption), and only there
  for (const [path, want] of [['src/pages/TermsOfUse.tsx', false], ['src/pages/PrivacyPolicy.tsx', false], ['src/pages/EULA.tsx', false], ['dist/terms-of-use/index.html', false], ['dist/eula/index.html', false], ['src/pages/Home.tsx', true], ['dist/blog/x/index.html', true]]) {
    LEGAL_PAGE = isLegalPage(path);
    const h = []; lintText('FaithWall subscriptions auto-renew unless cancelled.', h);
    if (h.some((x) => x.id === 'subscription-mention') !== want) { bad++; console.log(`SELF-TEST FAIL legal-page exemption for ${path} expected ${want ? 'hit' : 'no hit'}`); }
  }
  // legal pages keep their free-trial sentence (Apple requires it); free-use-claim skips them
  LEGAL_PAGE = true;
  { const h = []; lintText('Any unused portion of a free trial is forfeited when you buy a FaithWall subscription, and the app is free of charge to try.', h); if (h.length) { bad++; console.log('SELF-TEST FAIL legal-page sentence hit: ' + h.map((x) => x.id).join(',')); } }
  LEGAL_PAGE = false;
  // prose-download-line: prose fails, the cta section / compare CTA box / competitor sentences / other file kinds pass
  const proseCases = [
    [{ sections: [{ type: 'paragraph', text: 'Install FaithWall (free to download) and pick a verse.' }] }, true, 1],
    [{ sections: [{ type: 'list', items: ['FaithWall — free to download, keeps your verse on the lock screen'] }] }, true, 1],
    [{ sections: [{ type: 'cta', title: 'Get FaithWall', description: 'Install FaithWall (free to download) and pick a verse.' }] }, false, 0],
    [{ ctaTitle: 'Get FaithWall', ctaDescription: 'Free to download. Scripture on the lock screen.', quickAnswer: 'Use both.' }, false, 0],
    [{ ctaDescription: 'Free to download.', quickAnswer: 'FaithWall is free to download.' }, true, 1],
    [{ sections: [{ type: 'paragraph', text: 'Glorify is free to download but locks guided audio behind Glorify+.' }] }, false, 0],
  ];
  for (const [node, want, n] of proseCases) {
    for (const on of [true, false]) {
      PROSE_DL_ON = on; PROSE_DL_EXEMPT = false; LEGAL_PAGE = false; FW_DOC = false;
      const o = []; walkJson(node, '', 'src/data/x.json', o);
      const got = o.filter((h) => h.id === 'prose-download-line').length;
      if (got !== (on ? n : 0)) { bad++; console.log(`SELF-TEST FAIL prose-download-line (${on ? 'source file' : 'other file'}) expected ${on ? n : 0}, got ${got}: ${JSON.stringify(node).slice(0, 100)}`); }
    }
  }
  PROSE_DL_ON = false; PROSE_DL_EXEMPT = false;
  console.log(`lint-facts self-test: ${cases.length + 4 + 7 + 1 + proseCases.length * 2 + proof.length + odd.length + 1} checks, ${bad} failed`);
  process.exit(bad ? 1 : 0);
}

// ---------------------------------------------------------------- main

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) selfTest();

// --probe <file>: lines "FALSE<TAB>sentence" (must be flagged) or "TRUE<TAB>sentence" (must pass); prints the misses.
if (argv.includes('--probe')) {
  const f = argv[argv.indexOf('--probe') + 1];
  let caught = 0, missed = 0, flagged = 0, okTrue = 0;
  for (const ln of readFileSync(f, 'utf8').split('\n')) {
    const m = /^(FALSE|TRUE)\t(.+)$/.exec(ln);
    if (!m) continue;
    FW_DOC = false;
    const found = [];
    lintText(m[2], found);
    const hit = found.length > 0;
    if (process.env.PROBE_IDS) console.log(`${m[1]}\t${[...new Set(found.map((h) => h.id))].join(',')}\t${m[2]}`);
    if (m[1] === 'FALSE') { if (hit) caught++; else { missed++; console.log(`MISSED false: ${m[2]}`); } }
    else if (hit) { flagged++; console.log(`FLAGGED true: ${m[2]}  [${found.map((h) => h.id).join(',')}]`); } else okTrue++;
  }
  console.log(`probe: false caught ${caught}, false missed ${missed}, true flagged ${flagged}, true passed ${okTrue}`);
  process.exit(missed || flagged ? 1 : 0);
}

if (argv.length === 0 || argv.includes('--help') || argv.includes('-h')) {
  console.log('Usage: node scripts/lint-facts.mjs [--all] [--diff <base> [--worktree]] [--dist] [--i18n] [--prompts <files...>]');
  process.exit(argv.length === 0 ? 1 : 0);
}

const flag = (n) => argv.includes(n);
const valueOf = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };

// Translated text: the no-price rule in every language of the site. Always over all files, a diff too:
// one translated line is cheap to check and a word list can change without the text changing.
if (flag('--i18n') || flag('--all') || flag('--diff')) {
  const hits = lintI18n(ROOT);
  for (const h of hits) fail(h.id, `src/data/i18n/${h.file}`, `${h.where}: ${h.text}`);
  console.log(`i18n: ${TRANSLATED.length} translated language(s), ${hits.length} hit(s) of the no-price rule`);
}

if (flag('--all')) runText(allFiles(), null);

if (flag('--diff')) {
  const base = valueOf('--diff');
  if (!base || base.startsWith('--')) { console.error('--diff needs a base ref'); process.exit(1); }
  try {
    git(['rev-parse', '--verify', '--quiet', `${base}^{commit}`]);
    const ranges = addedRanges(base, flag('--worktree'));
    DIFF_BASE = base;
    runText(allFiles(), ranges);
  } catch (e) {
    fail('diff-base', base, `cannot diff against "${base}": ${String(e.message).split('\n')[0]}`);
  }
}

if (flag('--prompts')) {
  const i = argv.indexOf('--prompts');
  const files = [];
  for (const a of argv.slice(i + 1)) { if (a.startsWith('--')) break; files.push(a); }
  if (files.length === 0) { console.error('--prompts needs at least one file'); process.exit(1); }
  runPrompts(files);
}

if (flag('--dist')) runDist();

report();
