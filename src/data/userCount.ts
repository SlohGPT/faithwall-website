import facts from './facts.json';

// Today's number of first downloads, rounded down to the hundred. vite.config.ts puts it in at build time
// (scripts/user-count.mjs); it is never a request from the server or the browser.
declare const __USER_FLOOR__: number | undefined;

export const USER_FLOOR: number = typeof __USER_FLOOR__ === 'number' ? __USER_FLOOR__ : facts.userFloor;
/** As English pages write it: "6,300+". */
export const USER_FLOOR_TEXT = `${USER_FLOOR.toLocaleString('en-US')}+`;
