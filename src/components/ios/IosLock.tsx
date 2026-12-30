/**
 * The furniture of an iPhone screen: island, status icons, date, clock, the two Lock Screen buttons and the home line.
 * Every drawn iPhone on the site uses these pieces, so they look the same everywhere. Shapes and places were measured
 * on an iPhone 17 Pro Lock Screen (402 x 874 pt); the status icons match it to within one pixel at 3x.
 * Geometry is in src/index.css (.ios-*), in cqw of the SCREEN width: put them inside a screen with
 * container-type: inline-size. Colour comes from the parent (white, or dark on a light wallpaper).
 */

/** Cellular bars, Wi-Fi and battery. 1 viewBox unit = 1 px of the 3x screen. */
export function IosStatusIcons() {
  return (
    <svg viewBox="0 -1 235 39" fill="currentColor" aria-hidden="true">
      <rect x="0" y="23" width="10" height="14" rx="3" />
      <rect x="16" y="16" width="10" height="21" rx="3" />
      <rect x="32" y="8" width="10" height="29" rx="3" />
      <rect x="48" y="0" width="10" height="37" rx="3" />
      <path d="M79.73 10.56A36.88 36.88 0 0 1 131.15 10.56L125.92 15.93A29.38 29.38 0 0 0 84.96 15.93ZM88.63 19.71A24.12 24.12 0 0 1 122.25 19.71L117.03 25.08A16.63 16.63 0 0 0 93.85 25.08ZM105.44 37L97.51 28.85A11.37 11.37 0 0 1 113.37 28.85Z" />
      <rect x="154.5" y=".5" width="72" height="36" rx="12" fill="none" stroke="currentColor" strokeWidth="3" opacity=".4" />
      <rect x="159" y="5" width="63" height="27" rx="9" />
      <path d="M231 12c2.4 1 4 3.6 4 6.5s-1.6 5.5-4 6.5z" opacity=".4" />
    </svg>
  );
}

/** The icons at the right of the island; `time`: 9:41 at the left (Home Screen and apps, not the Lock Screen). */
export function IosStatusBar({ time = false }: { time?: boolean }) {
  return (
    <>
      {time && <span className="ios-time">9:41</span>}
      <span className="ios-status">
        <IosStatusIcons />
      </span>
    </>
  );
}

/**
 * Date and clock. `solid`: flat digits (before iOS 26, or on a flat picture) instead of glass. `generated`: the words
 * are drawn by CSS, for figures inside a text, where they must not count as part of it.
 */
export function IosClock({ date, time = '9:41', solid = false, generated = false }: { date: string; time?: string; solid?: boolean; generated?: boolean }) {
  return (
    <>
      <p className="ios-date" data-gen={generated ? date : undefined}>
        {generated ? null : date}
      </p>
      <p className={solid ? 'ios-clock is-solid' : 'ios-clock'} data-gen={generated ? time : undefined}>
        {generated ? null : time}
      </p>
    </>
  );
}

/** The Lock Screen's flashlight and camera buttons. */
export function IosQuickButtons() {
  return (
    <>
      <span className="ios-quick is-left">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M7 2.5h10v2.2H7zM7 6h10v1.2c0 1.1-.5 2-1.3 2.9-.6.7-.9 1.3-.9 2.2V20a1.6 1.6 0 0 1-1.6 1.6h-2.4A1.6 1.6 0 0 1 9.2 20v-7.7c0-.9-.3-1.5-.9-2.2C7.5 9.2 7 8.3 7 7.2z" />
        </svg>
      </span>
      <span className="ios-quick is-right">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M9.3 4.5h5.4c.6 0 1 .3 1.3.8l.9 1.5h2.4A2.2 2.2 0 0 1 21.5 9v8.3a2.2 2.2 0 0 1-2.2 2.2H4.7a2.2 2.2 0 0 1-2.2-2.2V9a2.2 2.2 0 0 1 2.2-2.2h2.4L8 5.3c.3-.5.7-.8 1.3-.8zM12 8.8a4.1 4.1 0 1 0 0 8.2 4.1 4.1 0 0 0 0-8.2zm0 1.5a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2z" />
        </svg>
      </span>
    </>
  );
}

/** `low`: where it sits on the Home Screen; the Lock Screen holds it higher. */
export function IosHome({ low = false }: { low?: boolean }) {
  return <span aria-hidden="true" className={low ? 'ios-home is-low' : 'ios-home'} />;
}

export function IosIsland() {
  return <span aria-hidden="true" className="ios-island" />;
}
