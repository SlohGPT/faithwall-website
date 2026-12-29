/**
 * Compares src/data/facts.json with the live App Store listing (iTunes lookup API, public data): title and minimum iOS
 * from the US listing; the rating from every country together (Karol, 2026-12-29: the site says "4.6 on the App Store"
 * and names no country), the average of all ratings rounded to one decimal as the App Store shows it.
 *
 *   node scripts/check-facts.mjs                 print a short diff
 *   node scripts/check-facts.mjs --write-rating  also rewrite facts.json rating.* when, and only when,
 *                                                the 1-decimal rating value or rating.show flips
 *
 * Exit codes: 0 = in sync (or only the rating moved), 1 = lookup failed,
 *             2 = trackName or minimumOsVersion differ (a human decision: copy depends on them).
 *
 * No dependencies. Node 18+.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FACTS_PATH = process.env.FACTS_PATH || join(dirname(fileURLToPath(import.meta.url)), '..', 'src/data/facts.json');
const facts = JSON.parse(readFileSync(FACTS_PATH, 'utf8'));
const writeRating = process.argv.includes('--write-rating');

const country = 'us';
const url = `https://itunes.apple.com/lookup?id=${facts.appId}&country=${country}`;

let app;
try {
  const res = await fetch(url, { headers: { 'User-Agent': 'faithwall-check-facts' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  app = (await res.json()).results?.[0];
  if (!app) throw new Error('no result for this app id/storefront');
} catch (e) {
  console.error(`check-facts: lookup failed (${e.message})`);
  process.exit(1);
}

// Every App Store country. One that does not answer (three tries) stops the run: a part of the world is not the rating.
const COUNTRIES = ('ae ag ai al am ao ar at au az ba bb be bf bg bh bj bm bn bo br bs bt bw by bz ca cd cg ch ci cl cm cn co cr cv cy cz ' +
  'de dk dm do dz ec ee eg es fi fj fm fr ga gb gd ge gh gm gr gt gw gy hk hn hr hu id ie il in iq is it jm jo jp ke kg kh kn kr kw ky kz ' +
  'la lb lc lk lr lt lu lv ly ma md me mg mk ml mm mn mo mr ms mt mu mv mw mx my mz na ne ng ni nl no np nr nz om pa pe pg ph pk pl pt pw ' +
  'py qa ro rs ru rw sa sb sc se sg si sk sl sn sr st sv sz tc td th tj tm tn to tr tt tw tz ua ug us uy uz vc ve vg vn vu xk ye za zm zw').split(' ');

async function ratingOf(cc) {
  for (let tries = 1; ; tries++) {
    try {
      const res = await fetch(`https://itunes.apple.com/lookup?id=${facts.appId}&country=${cc}`, {
        headers: { 'User-Agent': 'faithwall-check-facts' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const found = (await res.json()).results?.[0];
      return { count: found?.userRatingCount ?? 0, average: found?.averageUserRating ?? 0 };
    } catch (e) {
      if (tries === 3) throw new Error(`${cc}: ${e.message}`);
      await new Promise((done) => setTimeout(done, 2000 * tries));
    }
  }
}

let liveCount = 0;
let stars = 0;
try {
  for (let i = 0; i < COUNTRIES.length; i += 6) {
    for (const r of await Promise.all(COUNTRIES.slice(i, i + 6).map(ratingOf))) {
      liveCount += r.count;
      stars += r.count * r.average;
    }
  }
} catch (e) {
  console.error(`check-facts: rating lookup failed (${e.message})`);
  process.exit(1);
}
if (!liveCount) {
  console.error('check-facts: no ratings found');
  process.exit(1);
}
const liveValue = (Math.round((stars / liveCount) * 10) / 10).toFixed(1);
const liveShow = Number(liveValue) >= 4.5 && liveCount >= 20;

const rows = [
  ['storeName', facts.storeName, app.trackName, 'human'],
  ['minIOS', facts.minIOS, app.minimumOsVersion, 'human'],
  ['rating.value', facts.rating.value, liveValue, 'rating'],
  ['rating.count', String(facts.rating.count), String(liveCount), 'info'],
  ['rating.show', String(facts.rating.show), String(liveShow), 'rating'],
];

let needsHuman = false;
let ratingFlipped = false;
const pad = (s, n) => String(s).padEnd(n);
console.log(`${pad('field', 14)} ${pad('facts.json', 26)} ${pad('App Store', 26)} status`);
for (const [field, ours, live, kind] of rows) {
  const same = ours === live;
  let status = 'ok';
  if (!same) {
    if (kind === 'human') { status = 'DIFFERS (needs a human)'; needsHuman = true; }
    else if (kind === 'rating') { status = 'DIFFERS (rating flipped)'; ratingFlipped = true; }
    else status = 'moved (no rewrite)';
  }
  console.log(`${pad(field, 14)} ${pad(ours, 26)} ${pad(live, 26)} ${status}`);
}

if (ratingFlipped) {
  if (writeRating) {
    facts.rating.value = liveValue;
    facts.rating.count = liveCount;
    facts.rating.asOf = new Date().toISOString().slice(0, 10);
    facts.rating.show = liveShow;
    writeFileSync(FACTS_PATH, JSON.stringify(facts, null, 2) + '\n');
    console.log('\nfacts.json rating.* rewritten (value, count, asOf, show).');
  } else {
    console.log('\nRating flipped. Run with --write-rating to update facts.json rating.*.');
  }
} else if (writeRating) {
  console.log('\nRating value and show unchanged: facts.json not touched.');
}

if (needsHuman) {
  console.log('\nstoreName or minIOS differ from the live listing: copy depends on them, so a human decides.');
  process.exit(2);
}
