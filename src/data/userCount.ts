import facts from './facts.json';

// Today's number of first downloads, one less when it is even. vite.config.ts puts it in at build time
// (scripts/user-count.mjs); it is never a request from the server or the browser.
declare const __USER_COUNT__: number | undefined;

export const USER_COUNT: number = typeof __USER_COUNT__ === 'number' ? __USER_COUNT__ : facts.userCount;
/** As English pages write it: "6,437". */
export const USER_COUNT_TEXT = USER_COUNT.toLocaleString('en-US');

/** The proof line's words. Russian says "верующий", not "верующих", after a number that ends in 1. */
export const proofLine = (copy: { usedBy: string; usedByOne: string }, lang: string) =>
  new Intl.PluralRules(lang).select(USER_COUNT) === 'one' ? copy.usedByOne : copy.usedBy;
