import { Fragment } from 'react';
import type { CSSProperties } from 'react';
import { pickLockPalette, lockVerseSize } from '../lib/lockScreenPalettes';
import { IosClock, IosIsland, IosStatusBar } from './ios/IosLock';
import { useLockDate } from './showcase/utils';
import en from '../data/i18n/en/ui.json';
import { useCopy } from '../i18n/LangContext';
import { useVerseFont } from '../data/showcaseVerses';
import { splitAt } from '../i18n/format';
import { keepEnd } from '../lib/keepEnd';

/**
 * A verse block drawn as the top of an iPhone lock screen, in the same look as
 * the blog covers (see scripts/build-blog-thumbnails.mjs). Only the clock and
 * the verse show; the lower edge fades into the page. The date and the 9:41
 * clock are CSS-generated decoration (./ios/IosLock), so the only real text is the verse, the
 * reference and the caption. Geometry lives in src/index.css (.lockfig-*).
 */
export default function LockScreenVerse({ text, reference }: { text: string; reference: string }) {
  const [captionBefore, captionAfter] = splitAt(useCopy('ui', en).lockfig.caption, 'reference');
  const pal = pickLockPalette(reference);
  const size = lockVerseSize(text);
  const date = useLockDate();

  const screenStyle: CSSProperties = { background: pal.bg, color: pal.time };
  const verseStyle: CSSProperties = {
    color: pal.text,
    fontSize: `calc(var(--u) * ${size})`,
    fontFamily: pal.serif ? "'Gelasio', Georgia, serif" : "'DM Sans', system-ui, sans-serif",
    fontWeight: pal.weight,
    fontStyle: pal.italic ? 'italic' : 'normal',
    textShadow: pal.shadow ? `0 2px 18px ${pal.shadow}` : undefined,
  };
  const refStyle: CSSProperties = {
    color: pal.ref,
    letterSpacing: pal.upper ? 'calc(var(--u) * 4)' : 'calc(var(--u) * 1)',
    textTransform: pal.upper ? 'uppercase' : undefined,
  };

  return (
    <figure className="lockfig">
      <div className="lockfig-phone">
        <div className="lockfig-screen" data-phone-screen="" style={screenStyle}>
          <span className="lockfig-top" aria-hidden="true">
            <IosStatusBar />
            <IosClock date={date} solid generated />
            <IosIsland />
          </span>
          <blockquote className="lockfig-verse">
            <p style={verseStyle}>{text}</p>
          </blockquote>
          <cite className="lockfig-ref" style={refStyle}>{reference}</cite>
        </div>
      </div>
      <figcaption className="lockfig-caption">{captionBefore}{reference}{captionAfter}</figcaption>
    </figure>
  );
}

/**
 * The verse block as the FaithWall app draws it on the wallpaper, for the homepage mockups.
 * Everything is in container-query units, so it must sit inside a DeviceMockup screen (or any
 * positioned box that is a size container). Measurements come from the app's renderer:
 * block top at 30% of the screen height, side margins 12%, bottom reserve 21%, Lora SemiBold (served as
 * "FW Verse Serif", see index.css)
 * (the serif the app bundles; its default, Apple's New York, cannot ship on the web), white,
 * centred, line spacing 0.15 x size, the reference on its own line.
 */
export const APP_VERSE_MAX = 5.6;
export const APP_VERSE_MIN = 2.0;

/** Verse size in cqw of the screen width: 5.6 (the app's 72 pt) for short verses, stepping down as the text grows, never below 2.0. */
export function appVerseSize(text: string): number {
  // A Chinese or Korean character is about twice as wide as a Latin letter, so it counts twice.
  let n = text.length;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) >= 0x2e80) n++;
  if (n <= 80) return APP_VERSE_MAX;
  if (n <= 120) return 4.8;
  if (n <= 180) return 4.2;
  if (n <= 260) return 3.6;
  if (n <= 360) return 3.0;
  if (n <= 500) return 2.5;
  return APP_VERSE_MIN;
}

/**
 * The verse cut after its own commas and colons, the text untouched: a .verse-phrase can be held together by CSS
 * (the wide hero does), elsewhere the spans are plain inline text.
 */
function phrases(text: string) {
  return (text.match(/[^;,:，；：]+[;,:，；：]?\s*/g) ?? [text]).map((part, i) => {
    const words = part.trimEnd();
    return (
      <Fragment key={i}>
        <span className="verse-phrase">{words}</span>
        {part.slice(words.length)}
      </Fragment>
    );
  });
}

export function AppLockVerse({
  text,
  reference,
  size,
  color = '#fff',
  onPhoto = false,
  bold = false,
}: {
  text: string;
  reference: string;
  /** Override the fitted size (cqw). */
  size?: number;
  color?: string;
  /** The verse as FaithWall 3.0 sets it on a photograph: larger, with a deeper shadow and the reference without a dash. */
  onPhoto?: boolean;
  /** The hero's verse: higher under the clock, larger, the reference in full white too. */
  bold?: boolean;
}) {
  const s = size ?? appVerseSize(text) * (onPhoto || bold ? 7.256 / APP_VERSE_MAX : 1);
  // 'FW Verse Serif' (Latin only) where the language's verses fit it, system serifs otherwise.
  const fontFamily = useVerseFont();
  return (
    <div
      data-lock-verse=""
      className="absolute text-center"
      style={{
        top: bold ? '28.6%' : '30%',
        left: bold ? 'var(--verse-side,9%)' : '12%',
        right: bold ? 'var(--verse-side,9%)' : '12%',
        bottom: '21%',
        color,
        fontFamily,
        fontWeight: 600,
        textShadow: onPhoto ? '0 0 .33em rgba(0,0,0,.72)' : `0 0.16cqw ${(0.12 * s).toFixed(3)}cqw rgba(0,0,0,0.8)`,
      }}
    >
      {/* the hero holds its verse twice: phones get one unbroken run of text, from 744px it is cut into phrases */}
      <p className={bold ? 'min-[744px]:hidden' : undefined} style={{ margin: 0, fontSize: `${s}cqw`, lineHeight: 1.3 }}>{keepEnd(text)}</p>
      {bold && (
        <p className="hidden min-[744px]:block" style={{ margin: 0, fontSize: `calc(${s}cqw * var(--verse-scale, 1))`, lineHeight: 1.3 }}>
          {phrases(text)}
        </p>
      )}
      <p
        style={{
          margin: 0,
          marginTop: `calc(${(0.3 * s).toFixed(3)}cqw * var(--verse-scale, 1))`,
          fontSize: `calc(${(0.78 * s).toFixed(3)}cqw * var(--verse-scale, 1))`,
          lineHeight: 1.3,
          opacity: onPhoto || bold ? 1 : 0.78,
        }}
      >
        {onPhoto ? reference : `— ${reference}`}
      </p>
    </div>
  );
}
