/**
 * The real number of first downloads, the one the FaithWall app shows: https://notewall.info/user-counts.json (field
 * faithwall). Two forms of it: userCount(), the number of the home page's proof line ("6,437 believers", Karol
 * 2026-12-29: the real number, always odd, so one less when it is even, never above the truth), and userFloor(),
 * rounded down to the hundred, which texts may quote as "6,400+". facts.userCount and facts.userFloor are the last
 * numbers known when they were committed. Run as a script (first step of the build) it asks once and keeps a bigger
 * number in node_modules/.cache, so no tracked file changes. The numbers never go down, a failed request changes nothing.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, 'node_modules/.cache/faithwall-user-count.json');
const SOURCE = 'https://notewall.info/user-counts.json';

const read = (path) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return {};
  }
};

/** A believable downloads figure, else 0. */
const believable = (n) => (Number.isInteger(n) && n > 0 && n <= 10_000_000 ? n : 0);
/** Rounded down to the hundred. */
export const floorOf = (n) => Math.floor(believable(n) / 100) * 100;
/** The number itself when it is odd, one less when it is even. */
export const oddOf = (n) => (believable(n) ? n - (n % 2 === 0 ? 1 : 0) : 0);

const facts = () => read(join(ROOT, 'src/data/facts.json'));

export function userFloor() {
  return Math.max(facts().userFloor ?? 0, floorOf(read(CACHE).downloads), floorOf(facts().userCount));
}

export function userCount() {
  return Math.max(facts().userCount ?? 0, oddOf(read(CACHE).downloads));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    const res = await fetch(SOURCE, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const downloads = believable((await res.json())?.faithwall?.downloads);
    if (downloads > (read(CACHE).downloads ?? 0)) {
      mkdirSync(dirname(CACHE), { recursive: true });
      writeFileSync(CACHE, JSON.stringify({ downloads }) + '\n');
    }
  } catch (e) {
    console.warn(`user-count: ${SOURCE} not read (${e.message}), keeping the last known number`);
  }
  console.log(`user-count: ${userCount()} (floor ${userFloor()}+)`);
}
