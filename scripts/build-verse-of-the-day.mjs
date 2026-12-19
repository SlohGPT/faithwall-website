#!/usr/bin/env node
/**
 * Builds src/data/verseOfTheDay.json: the curated list behind /bible-verse-of-the-day.
 *
 * The REFERENCES below are the only hand-written part. Every verse TEXT is read from the KJV files the site already
 * ships (public/bible/kjv, built by scripts/build-bible-data.mjs), never typed by hand. Fails loudly (non-zero exit,
 * nothing written) when a reference does not exist, appears twice, or is longer than MAX_WORDS.
 *
 * The page picks a verse as (days since `epoch`) mod (list length), so ADDING OR REORDERING entries changes which verse
 * every date shows. Append at the end only, and do it knowing that the verse of the day shifts on the next deploy.
 *
 * Usage: node scripts/build-verse-of-the-day.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_WORDS = 28;
const EPOCH = '2026-01-01';

const REFS = `
Psalm 23:1; Psalm 27:1; Psalm 27:14; Psalm 29:11; Psalm 30:5; Psalm 31:24; Psalm 32:8;
Psalm 34:4; Psalm 34:8; Psalm 34:18; Psalm 37:4; Psalm 37:5; Psalm 46:1; Psalm 46:10; Psalm 55:22;
Psalm 56:3; Psalm 62:1; Psalm 73:26; Psalm 84:11; Psalm 86:5; Psalm 91:1; Psalm 91:2; Psalm 94:19; Psalm 100:4;
Psalm 103:1; Psalm 107:1; Psalm 118:6; Psalm 118:24; Psalm 119:11; Psalm 119:105; Psalm 119:114; Psalm 119:165;
Psalm 121:2; Psalm 121:8; Psalm 126:3; Psalm 138:3; Psalm 139:14; Psalm 145:18; Psalm 147:3;
Psalm 16:8; Psalm 4:8; Psalm 9:10; Psalm 33:20; Psalm 51:10; Psalm 90:12; Psalm 116:1; Psalm 130:5;
Proverbs 3:5; Proverbs 3:6; Proverbs 3:24; Proverbs 4:23; Proverbs 11:25; Proverbs 12:25; Proverbs 15:1;
Proverbs 16:3; Proverbs 16:9; Proverbs 17:22; Proverbs 18:10; Proverbs 22:6; Proverbs 27:17; Proverbs 31:25;
Isaiah 26:3; Isaiah 40:29; Isaiah 41:13; Jeremiah 29:11; Jeremiah 29:13; Jeremiah 17:7; Jeremiah 31:3; Jeremiah 33:3;
Lamentations 3:22; Lamentations 3:23; Lamentations 3:25;
Nahum 1:7; Deuteronomy 33:27; Exodus 14:14; Exodus 33:14;
Numbers 6:24; Numbers 6:25; Numbers 6:26; 1 Chronicles 16:34; Ecclesiastes 3:1; Ecclesiastes 4:9; Genesis 1:1;
Genesis 1:27; Job 19:25; Matthew 5:3; Matthew 5:4; Matthew 5:6; Matthew 5:7; Matthew 5:8; Matthew 5:9; Matthew 5:14; Matthew 5:16;
Matthew 6:21; Matthew 6:33; Matthew 7:7; Matthew 11:28; Matthew 19:26; Matthew 28:20; Matthew 22:37;
Mark 9:23; Mark 10:27; Mark 12:31; Luke 1:37; Luke 1:45; Luke 6:31; Luke 11:9; Luke 12:7; Luke 12:32;
John 1:5; John 1:12; John 3:16; John 8:32; John 14:1; John 14:6; John 15:13; Romans 5:8; Romans 8:1; Romans 8:28; Romans 8:31; Romans 12:12; Romans 12:21; Romans 15:13;
1 Corinthians 13:13; 1 Corinthians 16:13; 1 Corinthians 16:14; 2 Corinthians 5:7; 2 Corinthians 5:17;
Galatians 6:9; Ephesians 2:8; Ephesians 4:32; Ephesians 6:10; Philippians 4:4;
Philippians 4:7; Philippians 4:13; Philippians 4:19; Philippians 1:6; Colossians 3:2; Colossians 3:15;
Colossians 3:23; 1 Thessalonians 5:11; 1 Thessalonians 5:16; 1 Thessalonians 5:17; 1 Thessalonians 5:18;
2 Timothy 1:7; 2 Timothy 4:7; Hebrews 11:1; Hebrews 13:5; Hebrews 13:8; Hebrews 4:16; Hebrews 10:23;
James 1:5; James 1:17; James 4:8; 1 Peter 5:7; 1 Peter 4:8; 1 John 1:9; 1 John 4:8; 1 John 4:18; 1 John 4:19;

`
  .split(';')
  .map((s) => s.replace(/\s+/g, ' ').trim())
  .filter(Boolean);

const index = JSON.parse(readFileSync(path.join(ROOT, 'public/bible/index.json'), 'utf8'));
const bookFor = (name) => index.books.find((b) => b.name === (name === 'Psalm' ? 'Psalms' : name));
const cache = new Map();

const problems = [];
const seen = new Set();
const verses = [];
for (const ref of REFS) {
  const m = /^((?:[1-3] )?[A-Za-z ]+?) (\d+):(\d+)$/.exec(ref);
  if (!m) { problems.push(`${ref}: cannot parse`); continue; }
  const [, name, c, v] = m;
  const book = bookFor(name);
  if (!book) { problems.push(`${ref}: unknown book`); continue; }
  if (seen.has(ref)) { problems.push(`${ref}: duplicate`); continue; }
  seen.add(ref);
  if (!cache.has(book.file)) cache.set(book.file, JSON.parse(readFileSync(path.join(ROOT, 'public/bible/kjv', `${book.file}.json`), 'utf8')));
  const text = cache.get(book.file)[Number(c) - 1]?.[Number(v) - 1];
  if (!text) { problems.push(`${ref}: not in the KJV data`); continue; }
  const words = text.trim().split(/\s+/).length;
  if (words > MAX_WORDS) { problems.push(`${ref}: ${words} words (max ${MAX_WORDS})`); continue; }
  verses.push({ reference: ref, text: text.trim() });
}

// The list is written in Bible order; days should not walk through one book in a row, so the order is a fixed
// shuffle (seeded, same output every run). Appending a reference to REFS still reshuffles: append, rebuild, and
// accept that dates after the change get new verses.
let seed = 20261219;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
for (let i = verses.length - 1; i > 0; i--) {
  const j = Math.floor(rand() * (i + 1));
  [verses[i], verses[j]] = [verses[j], verses[i]];
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

const out = {
  _note:
    'Written by scripts/build-verse-of-the-day.mjs; verse text is read from public/bible/kjv, never typed. /bible-verse-of-the-day shows verses[(days since epoch) mod verses.length]. The order is a fixed seeded shuffle of the script list; any change to the list changes later dates.',
  translation: 'KJV',
  epoch: EPOCH,
  verses,
};
writeFileSync(path.join(ROOT, 'src/data/verseOfTheDay.json'), JSON.stringify(out, null, 2) + '\n');
console.log(`verseOfTheDay.json: ${verses.length} verses`);

// The embed: one static page other sites put in an iframe (docs: /bible-verse-of-the-day/embed). It carries the
// same list and the same day rule as the page, inline, so it makes no request after it loads: no fetch, no font,
// no cookie, no analytics. ?theme=dark switches colours. Written here so the list and the embed never differ.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const first = verses[0];
const data = JSON.stringify({ epoch: EPOCH, verses: verses.map((v) => [v.reference, v.text]) }).replace(/</g, '\\u003c');
const embed = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Bible verse of the day (KJV)</title>
<link rel="canonical" href="https://faithwall.app/bible-verse-of-the-day">
<style>
html,body{margin:0;height:100%}
body{font-family:Georgia,"Times New Roman",serif;background:#fff;color:#1a1a1a;box-sizing:border-box;padding:16px 18px;display:flex;flex-direction:column;justify-content:center;overflow:hidden}
body.dark{background:#111;color:#f2f2f2}
.label{font:600 11px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;letter-spacing:.08em;text-transform:uppercase;opacity:.6;margin:0 0 8px}
.text{font-size:17px;line-height:1.45;margin:0}
.ref{font:600 13px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:8px 0 0}
.credit{font:12px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:10px 0 0;opacity:.65}
.credit a{color:inherit}
</style>
</head>
<body>
<p class="label" id="d">Verse of the day</p>
<p class="text" id="t">${esc(first.text)}</p>
<p class="ref" id="r">${esc(first.reference)} (KJV)</p>
<p class="credit">Daily verse by <a href="https://faithwall.app/bible-verse-of-the-day" target="_blank" rel="nofollow noopener">FaithWall</a></p>
<script>
(function(){
var D=${data};
if(/[?&]theme=dark/.test(location.search))document.body.className='dark';
var n=new Date(),p=function(x){return x<10?'0'+x:''+x};
var e=D.epoch.split('-'),days=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(+e[0],e[1]-1,+e[2]))/864e5);
var L=D.verses.length,v=D.verses[((days%L)+L)%L];
document.getElementById('t').textContent=v[1];
document.getElementById('r').textContent=v[0]+' (KJV)';
try{document.getElementById('d').textContent='Verse of the day \\u00b7 '+n.toLocaleDateString('en-US',{month:'long',day:'numeric'});}catch(x){}
})();
</script>
</body>
</html>
`;
mkdirSync(path.join(ROOT, 'public/embed'), { recursive: true });
writeFileSync(path.join(ROOT, 'public/embed/verse-of-the-day.html'), embed);
console.log(`public/embed/verse-of-the-day.html: ${(embed.length / 1024).toFixed(1)} KB`);
