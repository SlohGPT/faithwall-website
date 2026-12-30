import facts from './facts.json';

// Today's number of first downloads, one less when it is even. vite.config.ts puts it in at build time
// (scripts/user-count.mjs); it is never a request from the server or the browser.
declare const __USER_COUNT__: number | undefined;

export const USER_COUNT: number = typeof __USER_COUNT__ === 'number' ? __USER_COUNT__ : facts.userCount;
/** As English pages write it: "6,437". */
export const USER_COUNT_TEXT = USER_COUNT.toLocaleString('en-US');
