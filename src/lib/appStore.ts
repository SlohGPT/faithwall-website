import facts from '../data/facts.json';
import { defaultLang } from '../data/i18n/languages.json';
import { languages as ppidLanguages, pages as ppidPages } from '../data/i18n/ppid.json';

export const APP_STORE_BASE = facts.storeUrl;

// Apple provider token for App Store campaign links (App Store Connect -> App Analytics -> Campaigns).
export const APPLE_PROVIDER_TOKEN = facts.providerToken;

/** Apple's campaign token limit. Apple shows a campaign only with 5+ first-time downloads, so tokens stay coarse. */
const MAX_CT_LENGTH = 30;

/**
 * Short App Store link for the desktop handoff (QR code and "Copy link"). Apple answers it with a 301 to the
 * US listing and keeps pt and ct. The same URL is encoded in public/qr/web-handoff.svg.
 */
export const HANDOFF_URL = `https://apps.apple.com/app/id${facts.appId}?pt=${facts.providerToken}&ct=web-handoff&mt=8`;

/** Language and page of the link. Left out (or the default language) = the English link, exactly as before. */
export interface AppStoreLinkOptions {
  /** Language code from src/data/i18n/languages.json. */
  lang?: string;
  /** The language's storefront URL (src/data/i18n/site.json `store.url`). */
  storeUrl?: string;
  /** Page id from src/data/i18n/routes.json, for a page-level ppid. */
  page?: string;
}

const PPID = {
  languages: ppidLanguages as Record<string, string>,
  pages: ppidPages as Record<string, Record<string, string>>,
};

/**
 * App Store URL tagged with a campaign token so installs can be attributed per placement.
 * Pure and deterministic (safe for SSR). Returns the plain base URL while the provider token is empty.
 * A token longer than 30 characters throws while building or developing (so it is caught before shipping)
 * and is cut to 30 in the browser.
 *
 * Other languages: the link goes to that language's storefront (site.json `store.url`), the token gets
 * the language code as a suffix (`web-maker-es`), and a custom product page id is added as `ppid` when
 * src/data/i18n/ppid.json has one for the page or the language.
 */
export function appStoreUrl(campaign: string, options: AppStoreLinkOptions = {}): string {
  const code = options.lang ?? defaultLang;
  const local = code !== defaultLang;
  const base = (local && options.storeUrl) || APP_STORE_BASE;
  if (!APPLE_PROVIDER_TOKEN) return base;
  const clean = `${campaign}${local ? `-${code}` : ''}`
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '');
  let ct = clean.replace(/-+$/, '');
  if (ct.length > MAX_CT_LENGTH) {
    if (import.meta.env.SSR || import.meta.env.DEV) {
      throw new Error(`App Store campaign token "${ct}" is longer than ${MAX_CT_LENGTH} characters`);
    }
    ct = ct.slice(0, MAX_CT_LENGTH).replace(/-+$/, '');
  }
  const ppid = (options.page && PPID.pages[options.page]?.[code]) || PPID.languages[code] || '';
  return `${base}?pt=${APPLE_PROVIDER_TOKEN}&ct=${ct}&mt=8${ppid ? `&ppid=${encodeURIComponent(ppid)}` : ''}`;
}
