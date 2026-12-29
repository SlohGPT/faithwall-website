/*
 * Which app icons an article shows (data: src/data/appIcons.json). Icons are drawn from the article's own words:
 * a table head or first cell, a ranked item's name, a list row's label. The text itself never changes.
 */
import data from '../data/appIcons.json';

export interface AppEntry {
  name: string;
  icon: string;
  appStoreId: number;
  developer: string;
  match: string[];
  exact?: boolean;
}

export const APPS = data.apps as Record<string, AppEntry>;
const VERSUS = data.versus as unknown as Record<string, [string, string]>;
const LISTS = data.lists as Record<string, string[]>;

/** Icons are all or none: a row of them is left out when its text also names one of these. */
export const namesAppWithoutIcon = (text: string): boolean => data.noIcon.some((name) => text.includes(name));

/** The two apps of a versus article, or undefined. */
export const versusApps = (slug: string): [string, string] | undefined => VERSUS[slug];

/** An article that lists several apps. */
export const isAppList = (slug: string): boolean => slug in LISTS;

/** The icons on the article's blog card. */
export const cardApps = (slug: string): string[] => VERSUS[slug] ?? LISTS[slug] ?? [];

/** Longest first, so "Olive Tree Bible App" is taken before "Bible App" can match inside it. */
const ALIASES = Object.entries(APPS)
  .flatMap(([key, app]) => (app.exact ? [] : app.match.map((alias) => ({ key, alias }))))
  .sort((a, b) => b.alias.length - a.alias.length);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The apps a piece of text names, in the order it names them. Case matters ("Abide", not "abide"). */
export function appsIn(text: string): string[] {
  let rest = text.replace(/\]\([^)]*\)/g, ']');
  const found: { key: string; at: number }[] = [];
  for (const { key, alias } of ALIASES) {
    // Latin letters and digits only as word edges, so a name followed by Korean or Chinese text still matches.
    const re = new RegExp(`(?<![A-Za-z0-9])${escape(alias)}(?![A-Za-z0-9])`, 'g');
    rest = rest.replace(re, (hit: string, at: number) => {
      found.push({ key, at });
      return ' '.repeat(hit.length);
    });
  }
  return [...new Set(found.sort((a, b) => a.at - b.at).map((f) => f.key))];
}

/** The apps a label is about: a cell, a row label or an item name, with any "(developer)" part left out. */
export function appsInLabel(label: string): string[] {
  const clean = label
    .replace(/\*\*/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s*\([^)]*\)/g, '')
    .trim()
    .replace(/[.:,]+$/, '');
  const exact = Object.keys(APPS).find((key) => APPS[key].exact && APPS[key].match.includes(clean));
  return exact ? [exact] : appsIn(clean);
}
