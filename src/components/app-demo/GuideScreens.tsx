import { useEffect, useState, type ReactNode } from 'react';
import DeviceMockup, { type UiTone } from '../DeviceMockup';
import copy from '../../data/appDemo/guide-en.json';
import { APP_PHOTOS } from '../../data/appPhotos';
import { useIsLocalized, useLang } from '../../i18n/LangContext';
import type { DemoVerse } from './useAppDemo';
import './app-demo.css';
import './guide-screens.css';

/**
 * The set-up guide of FaithWall 3.0, one still picture per screen, drawn in HTML/CSS/SVG. No screenshots. Modelled on the
 * app's code (SetupGuide/, FaithWallGuide, OnboardingEnhanced, FaithfulWallpaperPicker, VersesForRow, app commit 7f65848):
 * the same words, order, sizes in points (`--p` = 1 pt on a 393 pt wide iPhone), corners and colours. Pages of the app hold
 * a drawn iPhone, as they do in the app; Apple's own pages fill the whole iPhone. iOS 27, WidgetAdd: iOS 16 to 18.
 * When a screen changes in the app, change it here too. The words are in src/data/appDemo/guide-en.json.
 */
interface ScreenProps {
  className?: string;
}
interface VerseScreenProps extends ScreenProps {
  /** Default: Psalm 23:1 (KJV), the app demo's first verse. */
  verse?: DemoVerse;
}

const w = copy.words;
const apple = copy.apple;
const ICON = '/icon-app-80.webp';
const photo = (file: string) => `/app/photos/${file}.webp`;
const SHORE = photo('evening-shore');
/** The first pictures of the app's list (FaithfulWallpaper.allCases), Evening Shore in front. */
const FIRST_PHOTOS: { file: string; name: string }[] = [
  { file: 'evening-shore', name: 'Evening Shore' },
  APP_PHOTOS['three-crosses'],
  APP_PHOTOS['evening-prayer'],
  APP_PHOTOS.steadfast,
  { file: 'morning-light', name: w.gallery.morningLight },
  APP_PHOTOS['unto-the-hills'],
];

/** Points of the drawn iPhone. */
const pt = (n: number) => `calc(${n}*var(--p))`;

type DateKind = 'short' | 'long' | 'medium';
const DATE_FORMAT: Record<DateKind, Intl.DateTimeFormatOptions> = {
  short: { weekday: 'short', month: 'short', day: 'numeric' },
  long: { weekday: 'long', month: 'long', day: 'numeric' },
  medium: { dateStyle: 'medium' },
};
/** The visitor's date, as the drawn Lock Screens write it. Empty until the client knows it; its room is kept. */
function useDate(kind: DateKind, daysAhead = 0): string {
  const [text, setText] = useState('');
  const localized = useIsLocalized();
  const { htmlLang } = useLang();
  const locale = localized ? htmlLang : 'en-US';
  useEffect(() => {
    const day = new Date();
    day.setDate(day.getDate() + daysAhead);
    setText(new Intl.DateTimeFormat(locale, DATE_FORMAT[kind]).format(day));
  }, [kind, daysAhead, locale]);
  return text;
}

/* ---------- symbols, drawn after the app's ---------- */
const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
function Sym({ size, box: side = 20, children }: { size: number; box?: number; children: ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${side} ${side}`} style={{ width: pt(size), height: pt(size), flex: 'none', display: 'block' }}>
      {children}
    </svg>
  );
}
const Back = ({ size = 17, weight = 2.9 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="M12.5 3 5.5 10l7 7" /></Sym>;
const Forward = ({ size = 13, weight = 3 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="m7 3 7 7-7 7" /></Sym>;
const Down = ({ size = 9, weight = 3.4 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="m3 7 7 7 7-7" /></Sym>;
const UpDown = () => <Sym size={13}><path {...line} strokeWidth="1.9" d="m5.6 7.4 4.4-4.6 4.4 4.6M5.6 12.6l4.4 4.6 4.4-4.6" /></Sym>;
const Cross = ({ size = 10, weight = 2.8 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="M3 3l14 14M17 3 3 17" /></Sym>;
const Check = ({ size = 15, weight = 2.4 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="m3 11 5 5.5L17 3.5" /></Sym>;
const Plus = ({ size = 19, weight = 2 }) => <Sym size={size}><path {...line} strokeWidth={weight} d="M10 2.5v15M2.5 10h15" /></Sym>;
const PlusCircle = () => <Sym size={20}><circle cx="10" cy="10" r="9.4" fill="#fff" /><path stroke="#0088ff" strokeWidth="2.1" strokeLinecap="round" d="M10 5.6v8.8M5.6 10h8.8" /></Sym>;
const PhotoPlus = () => (
  <Sym size={23} box={24}>
    <path {...line} strokeWidth="2" d="M12.4 4.8H4.6A2.6 2.6 0 0 0 2 7.4v9.2a2.6 2.6 0 0 0 2.6 2.6h12.2a2.6 2.6 0 0 0 2.6-2.6v-3.2M18.5 2.4v7.2M14.9 6h7.2" />
    <circle cx="7.3" cy="9.6" r="1.6" fill="currentColor" />
    <path fill="currentColor" d="m4 17.3 4.2-4 2.3 2 3.6-3.7 3.6 3.7v1c0 .8-.4 1-1 1z" />
  </Sym>
);
const PhotoStack = () => (
  <Sym size={46} box={46}>
    <defs>
      <linearGradient id="fwg-stack" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e86638" /><stop offset="1" stopColor="#e86638" stopOpacity=".7" /></linearGradient>
    </defs>
    <g fill="none" stroke="url(#fwg-stack)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12.5 6.5h21M9 12h28" />
      <rect x="4.5" y="17.5" width="37" height="24" rx="4.5" />
      <path d="m6 37 9-8.5 6 5 8-9 11.5 11" />
      <circle cx="15" cy="24" r="1.6" />
    </g>
  </Sym>
);
const HandTap = () => (
  <Sym size={14}>
    <path {...line} strokeWidth="1.5" d="M8 11.5V6.3a1.3 1.3 0 0 1 2.6 0v4.2l4 .9c1.3.3 2 1.2 1.8 2.5l-.6 4.6H9.2l-3.9-4.4c-.9-1.1.5-2.3 1.5-1.5zM5.3 8.3a4.5 4.5 0 1 1 8 0" />
  </Sym>
);
const Torch = () => (
  <Sym size={22}>
    <path fill="currentColor" d="M6.2 1.5h7.6v1.9H6.2zM6.2 4.6h7.6c0 2.3-1.7 2.8-1.7 4.8v7.7c0 .9-.5 1.4-1.3 1.4H9.2c-.8 0-1.3-.5-1.3-1.4V9.4c0-2-1.7-2.5-1.7-4.8z" />
    <circle cx="10" cy="11" r="1.1" fill="#000" opacity=".55" />
  </Sym>
);
const Cam = () => (
  <Sym size={24}>
    <path fill="currentColor" fillRule="evenodd" d="M7.3 3.6h5.4l1.3 1.9h2.5c1.1 0 1.8.7 1.8 1.8v7.4c0 1.1-.7 1.8-1.8 1.8h-13c-1.1 0-1.8-.7-1.8-1.8V7.3c0-1.1.7-1.8 1.8-1.8H6zM10 7a3.9 3.9 0 1 0 0 7.8A3.9 3.9 0 0 0 10 7m0 1.5a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 0 1 0-4.8" />
  </Sym>
);
const Clock = () => <Sym size={17}><circle cx="10" cy="10" r="9" fill="#ff8c29" /><path {...line} stroke="#fff" strokeWidth="1.7" d="M10 5v5H6.3" /></Sym>;
const ClockOff = () => (
  <Sym size={19}>
    <path {...line} strokeWidth="1.5" d="M16.7 8.4a7.3 7.3 0 1 0-6.9 9M9.4 5.2v4.7l-3 1.7" />
    <circle cx="14.8" cy="14.8" r="4.3" fill="currentColor" /><path stroke="#efeff4" strokeWidth="1.3" strokeLinecap="round" d="m13.3 13.3 3 3m0-3-3 3" />
  </Sym>
);
const CircleDown = () => <Sym size={21}><circle {...line} strokeWidth="1.5" cx="10" cy="10" r="8.7" /><path {...line} strokeWidth="1.7" d="m6.5 8.5 3.5 3.7 3.5-3.7" /></Sym>;
const Knot = () => <Sym size={24} box={24}>{[0, 60, 120].map((a) => <rect key={a} {...line} strokeWidth="1.1" x="4.5" y="2" width="15" height="20" rx="7" transform={`rotate(${a} 12 12)`} />)}</Sym>;
const Flower = () => <Sym size={17}>{[0, 45, 90, 135].map((a) => <ellipse key={a} fill="none" stroke="#fff" strokeWidth="1.2" cx="10" cy="10" rx="3.8" ry="9.2" transform={`rotate(${a} 10 10)`} />)}</Sym>;
const Glass = () => <Sym size={18}><circle {...line} strokeWidth="2" cx="8.3" cy="8.3" r="6" /><path {...line} strokeWidth="2" d="m12.8 12.8 5 5" /></Sym>;
const Mic = () => <Sym size={18}><rect {...line} strokeWidth="1.6" x="7" y="1.5" width="6" height="10.5" rx="3" /><path {...line} strokeWidth="1.6" d="M4 9.5a6 6 0 0 0 12 0M10 15.5v3M7 18.5h6" /></Sym>;
const Undo = ({ flip = false }) => <Sym size={22}><path {...line} strokeWidth="1.7" d="M6.5 3 2.5 7l4 4M2.7 7h9.5a4.8 4.8 0 0 1 0 9.6H9" transform={flip ? 'matrix(-1 0 0 1 20 0)' : undefined} /></Sym>;
const Info = () => <Sym size={22}><circle {...line} strokeWidth="1.5" cx="10" cy="10" r="8.5" /><circle cx="10" cy="6.1" r="1.1" fill="currentColor" /><path {...line} strokeWidth="1.5" d="M8.5 9.2H10v4.9M8.3 14.2h3.5" /></Sym>;
const Share = () => <Sym size={23}><path {...line} strokeWidth="1.5" d="M10 12.5V1.7M6.7 4.7 10 1.5l3.3 3.2M7 7.5H4.7c-.8 0-1.2.4-1.2 1.2v8.1c0 .8.4 1.2 1.2 1.2h10.6c.8 0 1.2-.4 1.2-1.2V8.7c0-.8-.4-1.2-1.2-1.2H13" /></Sym>;
const Play = () => <Sym size={21}><path fill="currentColor" d="M4 3.3v13.4c0 1 .9 1.5 1.8 1L17 11c.9-.5.9-1.5 0-2L5.8 2.3c-.9-.5-1.8 0-1.8 1" /></Sym>;
const Globe = () => <Sym size={20}><circle {...line} strokeWidth="1.4" cx="10" cy="10" r="8.5" /><ellipse {...line} strokeWidth="1.4" cx="10" cy="10" rx="3.9" ry="8.5" /><path {...line} strokeWidth="1.4" d="M1.5 10h17M3 5.5h14M3 14.5h14M10 1.5v17" /></Sym>;
const Tools = () => (
  <Sym size={21}>
    <path {...line} strokeWidth="2.6" d="m4 16.3 7.5-7.5" />
    <path fill="currentColor" d="M17.7 5.2a4.3 4.3 0 0 1-5.9 5L9.7 8.1a4.3 4.3 0 0 1 5.2-5.7l-2.3 2.4.4 2.1 2.2.5z" />
    <path {...line} strokeWidth="1.7" d="m3 3 1.9 3L10 11" /><path {...line} strokeWidth="3.6" d="m12.5 13 3.3 3.3" />
  </Sym>
);
const Cycle = () => <Sym size={20}><path {...line} strokeWidth="1.7" d="M3.3 8.5a7 7 0 0 1 13-1.7M16.7 11.5a7 7 0 0 1-13 1.7M1 6.5l2.3 2.7 2.8-2M19 13.5l-2.3-2.7-2.8 2" /></Sym>;
const Watch = () => <Sym size={19}><path fill="currentColor" d="M6.7 1h6.6l.6 3H6.1zM6.1 16h7.8l-.6 3H6.7z" /><rect {...line} strokeWidth="1.6" x="4.6" y="4" width="10.8" height="12" rx="3.2" /></Sym>;
const LockPhone = () => <Sym size={19}><rect {...line} strokeWidth="1.6" x="5" y="1.5" width="10" height="17" rx="2.6" /><rect x="7.6" y="9" width="4.8" height="4" rx=".9" fill="currentColor" /><path {...line} strokeWidth="1.1" d="M8.6 9V8a1.4 1.4 0 0 1 2.8 0v1" /></Sym>;
const LinkSign = () => <Sym size={14}><path {...line} strokeWidth="2.1" d="M8.3 11.7a3.6 3.6 0 0 0 5.1 0l3-3a3.6 3.6 0 0 0-5.1-5.1L10 4.9M11.7 8.3a3.6 3.6 0 0 0-5.1 0l-3 3a3.6 3.6 0 0 0 5.1 5.1l1.3-1.3" /></Sym>;
const Moon = () => <Sym size={15}><path fill="currentColor" d="M7.2 1.7a.6.6 0 0 1 .8.8 7.8 7.8 0 0 0 9.6 10c.5-.2 1 .3.8.8A9 9 0 1 1 7.2 1.7" /></Sym>;
const Book = () => (
  <Sym size={27} box={28}>
    <path fill="currentColor" d="M13.2 7.1C11.4 5.4 8.9 4.6 5.9 4.6c-1.4 0-2.6.2-3.6.6-.5.2-.8.6-.8 1.1v14.6c0 .7.6 1.1 1.3.9 1-.3 2-.4 3.1-.4 2.8 0 5.2.8 7.3 2.4zM14.8 7.1c1.8-1.7 4.3-2.5 7.3-2.5 1.4 0 2.6.2 3.6.6.5.2.8.6.8 1.1v14.6c0 .7-.6 1.1-1.3.9-1-.3-2-.4-3.1-.4-2.8 0-5.2.8-7.3 2.4z" />
  </Sym>
);
/** house and gearshape: filled for the tab one is on. */
const House = ({ on }: { on: boolean }) => (
  <Sym size={26} box={28}>
    <path {...line} strokeWidth="1.9" d="M2.8 13.6 13 4.7a1.5 1.5 0 0 1 2 0l10.2 8.9M21.5 9.8V4.6" />
    {on ? (
      <path fill="currentColor" fillRule="evenodd" d="M14 7.6 5.7 14.8v7.6c0 1.2.8 2 2 2h12.6c1.2 0 2-.8 2-2v-7.6zM11.3 17.3h5.4v7.1h-5.4z" />
    ) : (
      <><path {...line} strokeWidth="1.7" d="M5.9 12.5v9.7c0 .9.6 1.4 1.4 1.4h13.4c.8 0 1.4-.5 1.4-1.4v-9.7" /><path fill="currentColor" d="M11.3 16.5h5.4v7.1h-5.4z" /></>
    )}
  </Sym>
);
const GEAR = 'M11.9 6.1L12.2 2.8L15.8 2.8L16.1 6.1L18.1 6.9L20.6 4.9L23.1 7.4L21.1 9.9L21.9 11.9L25.2 12.2L25.2 15.8L21.9 16.1L21.1 18.1L23.1 20.6L20.6 23.1L18.1 21.1L16.1 21.9L15.8 25.2L12.2 25.2L11.9 21.9L9.9 21.1L7.4 23.1L4.9 20.6L6.9 18.1L6.1 16.1L2.8 15.8L2.8 12.2L6.1 11.9L6.9 9.9L4.9 7.4L7.4 4.9L9.9 6.9z';
const Gear = ({ on }: { on: boolean }) => (
  <Sym size={26} box={28}>
    {on ? <path fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" fillRule="evenodd" d={`${GEAR}M14 9.7a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6`} />
      : <><path {...line} strokeWidth="1.6" d={GEAR} /><circle {...line} strokeWidth="1.6" cx="14" cy="14" r="3.3" /></>}
  </Sym>
);

/* ---------- the iPhone around a screen ---------- */
/** `chrome`: the time, signal and home line of DeviceMockup. Pages on which the app draws none, or its own, go without. */
function Screen({ label, tone = 'dark', chrome = true, className, children }: { label: string; tone?: UiTone; chrome?: boolean; className?: string; children: ReactNode }) {
  return (
    <div role="img" aria-label={label} className={className}>
      <DeviceMockup device="iphone" width={1290} height={2796} showUi={chrome} ui="home" uiTone={tone} dateLabel="" variant="showcase">
        <div className="fwd fwg" aria-hidden="true">{children}</div>
      </DeviceMockup>
    </div>
  );
}
const Pic = ({ src }: { src: string }) => <img src={src} alt="" width={540} height={1173} loading="lazy" decoding="async" />;

/** The wallpaper's words, as the app's renderer sets them (the rules are in app-demo.css). `low`: with room for widgets. On a drawn iPhone the reference is not dimmed. */
function Verse({ verse, low = false }: { verse: DemoVerse; low?: boolean }) {
  return (
    <div className={`fwd-verse fwg-verse ${low ? 'is-low' : ''}`}>
      <p>{verse.text}</p>
      <p className="fwd-verse-ref">{verse.ref}</p>
    </div>
  );
}
/** GuideLockClock: date, time, torch, camera and the line at the foot. `glass`: since iOS 26 the picture shows through the digits. */
function LockUi({ date, time = '9:41', glass = true }: { date: string; time?: string; glass?: boolean }) {
  return (
    <div className="fwg-lock">
      <p className="fwg-lock-day">{date}</p>
      <p className={`fwg-lock-time ${glass ? 'is-glass' : ''}`}>{time}</p>
      <span className="fwg-corner" style={{ left: pt(45) }}><Torch /></span>
      <span className="fwg-corner" style={{ right: pt(45) }}><Cam /></span>
      <i className="fwg-foot-line" />
    </div>
  );
}
function LockScreen({ verse, date, time }: { verse: DemoVerse; date: string; time?: string }) {
  return (
    <>
      <div className="fwg-fill fwd-shore"><Pic src={SHORE} /></div>
      <Verse verse={verse} />
      <LockUi date={date} time={time} />
    </>
  );
}
/** The drawn iPhone inside a page. `near`: larger than its room, running out softly at the bottom; otherwise whole and centred. */
function InnerPhone({ near = false, lit = false, children }: { near?: boolean; lit?: boolean; children: ReactNode }) {
  return (
    <div className={`fwg-stage ${near ? 'is-near' : ''}`}>
      <div className="fwg-inner">
        {lit && <i className="fwg-halo" />}
        <div className="fwg-body">
          <i className="fwg-key" style={{ left: 0, top: '14.2%', height: '7.4%' }} /><i className="fwg-key" style={{ left: 0, top: '22.5%', height: '22%' }} />
          <i className="fwg-key" style={{ right: 0, top: '26%', height: '13.3%' }} />
          <div className="fwg-bezel"><div className="fwg-screen">{children}<i className="fwg-island" /></div></div>
        </div>
      </div>
    </div>
  );
}
/** GuidePhone's fingertip, in points of the screen it lies on. */
const Finger = ({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) => (
  <i className="fwg-finger" style={{ left: pt(x), top: pt(y), transform: `translate(-50%,-50%) scale(${scale})` }} />
);

/* ---------- a page of the guide ---------- */
const RoundButton = ({ children }: { children: ReactNode }) => <span className="fwg-round">{children}</span>;
const HelpMark = () => <RoundButton><b>?</b></RoundButton>;
function Page({ night = false, back = false, help = false, progress, title, words, children, foot }: {
  night?: boolean; back?: boolean; help?: boolean; progress?: number; title: string; words: ReactNode; children: ReactNode; foot: ReactNode;
}) {
  return (
    <div className={`fwg-page ${night ? 'is-night' : ''}`}>
      <div className={`fwg-head ${progress === undefined ? 'is-help' : ''}`}>
        {back ? <RoundButton><Back /></RoundButton> : <i />}
        {progress !== undefined && <span className="fwg-steps"><i style={{ width: `${progress * 100}%` }} /></span>}
        {help ? <HelpMark /> : <i />}
      </div>
      <div className="fwg-words"><p className="fwg-title">{title}</p>{words}</div>
      {children}
      <div className="fwg-foot">{foot}</div>
    </div>
  );
}
const Main = ({ children }: { children: ReactNode }) => <p className="fwg-main">{children}</p>;

/** 1. "Pick your look", the first page of the set-up. */
export function PickYourLook({ verse = copy.verse, className }: VerseScreenProps) {
  const date = useDate('short');
  return (
    <Screen label={copy.labels.pickYourLook} className={className}>
      <Page
        help
        progress={1 / 5}
        title={w.look.title}
        words={<p className="fwg-line">{w.look.line}</p>}
        foot={
          <>
            <div className="fwg-strip">
              <span className="fwg-thumb"><PhotoPlus /></span>
              {FIRST_PHOTOS.map((one, i) => <span key={one.file} className={`fwg-thumb ${i === 0 ? 'is-chosen' : ''}`}><Pic src={photo(one.file)} /></span>)}
            </div>
            <p className="fwg-room"><i />{w.look.widgets}</p>
            <Main>{w.look.button}</Main>
            {/* The app keeps this room for "Later", which comes after a while. */}
            <p className="fwg-quiet" />
          </>
        }
      >
        <InnerPhone near><LockScreen verse={verse} date={date} /></InnerPhone>
      </Page>
    </Screen>
  );
}

const StatusIcons = () => (
  <span className="fwg-signal">
    <svg viewBox="0 0 18 12" fill="currentColor" style={{ width: pt(18) }}><rect y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" width="3" height="12" rx=".8" /></svg>
    <svg viewBox="0 0 17 12" {...line} strokeWidth="1.6" style={{ width: pt(17) }}><path d="M5.89 7.5a3.9 3.9 0 0 1 5.22 0M4.15 5.57a6.5 6.5 0 0 1 8.7 0M2.41 3.64a9.1 9.1 0 0 1 12.18 0" /><circle cx="8.5" cy="10.4" r="1.15" fill="currentColor" stroke="none" /></svg>
    <svg viewBox="0 0 26 12" fill="none" style={{ width: pt(27) }}><rect x=".5" y=".5" width="21" height="11" rx="3.4" stroke="currentColor" opacity=".5" /><rect x="2" y="2" width="18" height="8" rx="2.2" fill="currentColor" /><path d="M23.2 4.2v3.6c.9-.3 1.5-1.1 1.5-1.8s-.6-1.5-1.5-1.8z" fill="currentColor" opacity=".5" /></svg>
  </span>
);
/** The status bar with iPhone's way back to the app under the time. */
function LinkStatusBar() {
  return (
    <div className="fwg-status">
      <b>9:41</b>
      <StatusIcons />
      <small><Sym size={9}><path fill="currentColor" d="M17 2.5v15L2 10z" /></Sym>{w.appName}</small>
    </div>
  );
}
const Glyph = ({ scale = 1 }: { scale?: number }) => <span className="fwg-glyph" style={{ transform: `scale(${scale})` }}><i /><i /></span>;
function Tile({ children }: { children?: ReactNode }) {
  return <div className="fwg-tile"><Glyph />{children}<p>{w.shortcutName}</p></div>;
}

/** 2. Apple's page behind "Add it" (iOS 27), with the fingertip on the blue button. */
export function AddShortcut({ className }: ScreenProps) {
  const date = useDate('medium');
  return (
    <Screen label={copy.labels.addShortcut} chrome={false} className={className}>
      <div className="fwg-fill" style={{ background: '#c9c9ce' }} />
      <LinkStatusBar />
      <div className="fwg-add">
        <div className="fwg-add-bar"><span>{apple.cancel}</span><span>{apple.report}</span></div>
        <p className="fwg-add-name">{w.shortcutName}</p>
        <p className="fwg-add-date">{date && apple.shared.replace('{date}', date)}</p>
        <div className="fwg-add-tile"><Tile><span className="fwg-dots"><i /><i /><i /></span></Tile></div>
        <div className="fwg-about">
          <p>{apple.about}</p>
          <div><span style={{ background: '#1f1f1f' }}><Watch /></span>{apple.watch}</div>
          <div><span><LockPhone /></span>{apple.whenLocked}</div>
        </div>
        <p className="fwg-blue"><PlusCircle />{apple.add}</p>
      </div>
      <i className="fwg-foot-line is-dark" />
      <Finger x={334} y={811} />
    </Screen>
  );
}

const Rest = () => <div className="fwg-rest"><i /><i /></div>;
/** 3. The question iPhone asks at the top (iOS 27), over Apple's Shortcuts app, with the fingertip on "Allow". */
export function TapAllow({ className }: ScreenProps) {
  return (
    <Screen label={copy.labels.tapAllow} className={className}>
      <div className="fwg-library">
        <Tile>
          <svg className="fwg-runs" viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="#fff" opacity=".22" /><rect x="9.5" y="9.5" width="11" height="11" rx="2.5" fill="#fff" /><path d="M15 1.25a13.75 13.75 0 0 1 6.62 1.7" {...line} stroke="#fff" strokeWidth="2.5" /></svg>
        </Tile>
        {Array.from({ length: 11 }, (_, i) => <Rest key={i} />)}
      </div>
      <div className="fwg-ask">
        <p>{apple.question}</p>
        <div><span>{apple.deny}</span><span className="is-blue">{apple.allow}</span></div>
      </div>
      <Finger x={342} y={198.5} />
    </Screen>
  );
}

/** 4. "There it is", after the verse has been seen on the Lock Screen. */
export function ThereItIs({ verse = copy.verse, className }: VerseScreenProps) {
  const date = useDate('short');
  return (
    <Screen label={copy.labels.thereItIs} tone="light" className={className}>
      <Page night progress={1} title={w.there.title} words={<p className="fwg-line">{w.there.line}</p>} foot={<Main>{w.there.button}</Main>}>
        <InnerPhone lit><LockScreen verse={verse} date={date} /></InnerPhone>
      </Page>
    </Screen>
  );
}

/** 5. "A new verse every day?" (iOS 27), at the end of its small film: the next morning with the next verse. */
export function DailyVerse({ verse = copy.nextVerse, className }: VerseScreenProps) {
  const date = useDate('short', 1);
  return (
    <Screen label={copy.labels.dailyVerse} tone="light" className={className}>
      <Page
        night
        help
        progress={1}
        title={w.daily.title}
        words={<p className="fwg-line is-step">{w.daily.line}</p>}
        foot={<><Main>{w.daily.button}</Main><p className="fwg-quiet"><span>{w.daily.quiet}</span></p></>}
      >
        <InnerPhone><LockScreen verse={verse} date={date} time="6:00" /></InnerPhone>
      </Page>
    </Screen>
  );
}

const Close = () => <span className="fwg-x"><Cross /></span>;
const Bar = ({ width }: { width: number }) => <i className="fwg-bar" style={{ width: pt(width) }} />;
const Switch = ({ on = false }: { on?: boolean }) => <i className={`fwg-switch ${on ? 'is-on' : ''}`} />;
/** 6. The shortcut in Apple's Shortcuts app (iOS 27): the time is open, "Enabled" has just been switched on. */
export function DailyVerseEnabled({ className }: ScreenProps) {
  return (
    <Screen label={copy.labels.dailyVerseEnabled} className={className}>
      <div className="fwg-editor">
        <div className="fwg-editor-bar">
          <span className="fwg-glass"><Back size={20} weight={2.3} /></span>
          <p><span className="fwg-mini"><Glyph scale={0.62} /></span>{w.shortcutName}<span className="fwg-more"><Down /></span></p>
          <span className="fwg-glass"><Knot /></span>
        </div>
        <div className="fwg-time">
          <p className="fwg-off"><ClockOff />{apple.automationIsOff}</p>
          <div className="fwg-at"><Clock />{apple.at}<b>{apple.time}</b><CircleDown /><Close /></div>
          <div className="fwg-set"><p>{apple.event}<b>{apple.timeOfDay}</b></p><p>{apple.repeat}<b>{apple.everyDay}</b></p><p>{apple.enabled}<Switch on /></p></div>
        </div>
        <div className="fwg-do" style={{ marginTop: pt(20.6) }}><img src={ICON} alt="" width={80} height={80} />{w.firstStep}<Close /></div>
        <div className="fwg-do" style={{ marginTop: pt(20.6) }}><span className="fwg-flower"><Flower /></span><Bar width={143} /><Close /></div>
        <i className="fwg-joint" />
        <div className="fwg-do"><img src={ICON} alt="" width={80} height={80} /><Bar width={115} /><Close /></div>
        <i className="fwg-joint" />
        <div className="fwg-do"><span style={{ background: 'rgba(0,0,0,.4)' }} /><Bar width={161} /><Close /></div>
        <div className="fwg-tools">
          <p><Glass /><Mic /></p>
          <div><span style={{ opacity: 0.25 }}><Undo /></span><span style={{ opacity: 0.25 }}><Undo flip /></span><Info /><Share /><Play /></div>
        </div>
      </div>
      <Finger x={332} y={346} scale={0.544} />
    </Screen>
  );
}

function Tabs({ settings = false }: { settings?: boolean }) {
  return (
    <div className="fwd-tabs">
      <span className={settings ? undefined : 'is-on'}><House on={!settings} />{w.home.home}</span>
      <span className={settings ? 'is-on' : undefined}><Gear on={settings} />{w.home.settings}</span>
    </div>
  );
}
/** 7. Settings, Bible: "Your verses" with its lists. `open`: the menu is up (default). */
export function YourVerses({ open = true, className }: ScreenProps & { open?: boolean }) {
  const s = w.settings;
  return (
    <Screen label={copy.labels.yourVerses} className={className}>
      <div className="fwg-settings">
        <p className="fwg-settings-bar">{s.title}</p>
        <p className="fwg-section">{s.widget}</p>
        <div className="fwg-list"><div className="fwg-item" style={{ minHeight: pt(68) }}><span>{s.rotate}<small className="is-note">{s.rotateLine}</small></span><Switch /></div></div>
        <p className="fwg-under">{s.rotateNote}</p>
        <p className="fwg-section">{s.bible}</p>
        <div className="fwg-list">
          <div className="fwg-item" style={{ minHeight: pt(74) }}><span>{s.version}<small>{s.translation}<em><Check size={7} weight={4} /></em></small></span><Forward /></div>
          <i />
          <div className="fwg-item" style={{ minHeight: pt(112), flexWrap: 'wrap', alignContent: 'center' }}>
            <span>{s.yours}<small className="is-accent">{s.lists[0]}</small></span><UpDown />
            <small className="fwg-note">{s.note}</small>
          </div>
        </div>
        <p className="fwg-section">{s.language}</p>
        <div className="fwg-list"><div className="fwg-item"><em><Globe /></em><span>{s.language}</span><b>🇺🇸</b><Forward /></div></div>
        <p className="fwg-section">{s.actions}</p>
        <div className="fwg-list">
          <div className="fwg-item"><span className="is-accent">{s.notShowing}</span><em><Tools /></em></div>
          <i />
          <div className="fwg-item"><em><Cycle /></em><span>{s.mode}</span><Forward /></div>
        </div>
        {open && <div className="fwg-menu">{s.lists.map((one, i) => <p key={one}><span>{i === 0 && <Check />}</span>{one}</p>)}</div>}
        <Tabs settings />
      </div>
    </Screen>
  );
}

/** 8. "Faith Wallpapers", the first pictures of the app's list. */
export function FaithWallpapers({ className }: ScreenProps) {
  return (
    <Screen label={copy.labels.faithWallpapers} className={className}>
      <div className="fwg-fill" style={{ background: '#c9c9ce' }} />
      <div className="fwg-gallery">
        <i className="fwg-grab" />
        <span className="fwg-done">{w.gallery.done}</span>
        <PhotoStack />
        <p className="fwg-gallery-title">{w.gallery.title}</p>
        <p className="fwg-gallery-line">{w.gallery.line}</p>
        <p className="fwg-gallery-hint"><HandTap />{w.gallery.hint}</p>
        <div className="fwg-grid">{FIRST_PHOTOS.map((one) => <span key={one.file} title={one.name}><Pic src={photo(one.file)} /></span>)}</div>
      </div>
    </Screen>
  );
}

/** 9. Home: the line under the verse says that it is on the Lock Screen; the question mark opens help. */
export function HomeLine({ verse = copy.verse, className }: VerseScreenProps) {
  return (
    <Screen label={copy.labels.homeLine} className={className}>
      <div className="fwd-home">
        <span className="fwg-edit"><i /><i /><i /></span>
        <p className="fwd-home-title">{w.appName}</p>
        <div className="fwd-note"><p>{verse.text}</p><p className="fwd-note-ref">{verse.ref}</p></div>
        <div className="fwd-line"><span>{w.home.line}</span><span className="fwd-help">?</span></div>
        <div className="fwd-home-foot">
          <div className="fwd-change fwg-change"><Book /><span>{w.home.change}</span><Forward size={17} /></div>
          <Tabs />
        </div>
      </div>
    </Screen>
  );
}

/** GuideOtherPicture: some other Lock Screen, evening hills. */
const OtherPicture = () => (
  <svg className="fwg-fill" viewBox="0 0 393 852" preserveAspectRatio="none">
    <defs><linearGradient id="fwg-sky" x1="0" y1="0" x2="0" y2=".7"><stop stopColor="#6b99b3" /><stop offset="1" stopColor="#e0ccad" /></linearGradient></defs>
    <path fill="url(#fwg-sky)" d="M0 0h393v852H0z" />
    <circle cx="277" cy="434" r="33.4" fill="#fff2d1" />
    <ellipse cx="373.4" cy="903" rx="373.4" ry="426" fill="#70949c" />
    <ellipse cx="98.3" cy="988" rx="353.7" ry="426" fill="#476e7a" />
    <ellipse cx="353.7" cy="1099" rx="393" ry="426" fill="#2b4a59" />
  </svg>
);
/** A Lock Screen or Home Screen made small. `x`: how far its middle is from the middle, in widths of the screen. */
const Card = ({ scale, x = 0, y = 0, edge = false, dim = false, children }: { scale: number; x?: number; y?: number; edge?: boolean; dim?: boolean; children: ReactNode }) => (
  <div className={`fwg-card ${edge ? 'has-edge' : ''}`} style={{ width: `${scale * 100}%`, left: `${50 + x * 100}%`, top: `${50 + y * 100}%`, opacity: dim ? 0.55 : undefined }}>
    <div>{children}</div>
  </div>
);
/** 10. Help has found the reason: another Lock Screen is in front. */
export function HelpResult({ verse = copy.verse, className }: VerseScreenProps) {
  const date = useDate('short');
  const o = w.other;
  return (
    <Screen label={copy.labels.helpResult} tone="light" className={className}>
      <Page
        night
        back
        title={o.title}
        words={<p className="fwg-line">{o.line}<br />{o.line2}</p>}
        foot={<><Main>{o.button}</Main><p className="fwg-quiet"><span>{o.write}</span><span>{o.answers}</span></p><p className="fwg-who">{o.who}</p></>}
      >
        <InnerPhone>
          <div className="fwg-fill" style={{ background: '#121212' }} />
          <Card scale={0.679} x={-0.75} edge><OtherPicture /></Card>
          <Card scale={0.7} edge><LockScreen verse={verse} date={date} /></Card>
          <div className="fwg-around">
            <p style={{ top: '11.2%', fontSize: pt(15.5), fontWeight: 500 }}>{apple.photos}</p>
            <p className="fwg-focus"><LinkSign />{apple.focus}</p>
            <p className="fwg-pages"><i /><i className="is-on" /><i /></p>
            <p className="fwg-customize">{apple.customize}</p>
            <span className="fwg-plus"><Plus /></span>
          </div>
          <Finger x={165} y={477} />
        </InnerPhone>
      </Page>
    </Screen>
  );
}

const APPS = ['#fcfcff', '#33c773', '#338cfa', '#ff9933', '#fa5c6b', '#fcfcff', '#736beb', '#292b33', '#4dc2ed', '#ffcc40', '#fcfcff', '#ed6bb8', '#292b33', '#3d9efa', '#59cc7a', '#fcfcff'];
const HomeScreen = () => (
  <div className="fwg-fill fwg-apps">
    <div>{APPS.map((colour, i) => <span key={i}><i style={{ background: colour }} /><b style={{ width: pt(62.9 * [0.7, 0.55, 0.8, 0.62][i % 4]) }} /></span>)}</div>
    <div className="fwg-dock">{[1, 5, 2, 4].map((i) => <span key={i}><i style={{ background: APPS[i] }} /></span>)}</div>
  </div>
);
/**
 * 11. The widget on the Lock Screen, iOS 16 to 18. `pair` (default): the question which screen is meant, the fingertip on
 * "Lock Screen", not on "Home Screen". `customize`: the step before it, the held Lock Screen with "Customize".
 */
export function WidgetAdd({ step = 'pair', className }: ScreenProps & { step?: 'customize' | 'pair' }) {
  const date = useDate('long');
  const pair = step === 'pair';
  const lock = <><OtherPicture /><LockUi date={date} glass={false} /></>;
  return (
    <Screen label={pair ? copy.labels.widgetPair : copy.labels.widgetCustomize} chrome={false} className={className}>
      <div className="fwg-fill" style={{ background: '#000' }} />
      {pair ? (
        <>
          <Card scale={0.46} x={-0.245}>{lock}</Card>
          <Card scale={0.46} x={0.245} dim><HomeScreen /></Card>
          <p className="fwg-name" style={{ left: '50%', top: '20%', fontWeight: 600 }}>{apple.customizeWallpaper}</p>
          <p className="fwg-name" style={{ left: '25.5%', top: '77%', fontWeight: 700 }}>{apple.lockScreen}</p>
          <p className="fwg-name" style={{ left: '74.5%', top: '77%', fontWeight: 500, opacity: 0.6 }}>{apple.homeScreen}</p>
          <Finger x={98.3} y={426} />
        </>
      ) : (
        <>
          <Card scale={0.7} y={-0.02}>{lock}</Card>
          <div className="fwg-around"><p className="fwg-customize is-old">{apple.customize}</p><span className="fwg-plus"><Plus /></span></div>
          <Finger x={278.5} y={804} />
        </>
      )}
    </Screen>
  );
}

/** 12. "Your verse: big or small?", where the wallpaper or the widget is chosen. */
export function BigOrSmall({ verse = copy.verse, className }: VerseScreenProps) {
  const date = useDate('short').replace(',', '');
  const c = w.choice;
  return (
    <Screen label={copy.labels.bigOrSmall} className={className}>
      <div className="fwg-choice">
        <span className="fwg-choice-help"><HelpMark /></span>
        <p className="fwg-choice-title">{c.title}</p>
        <div className="fwg-big">
          <i style={{ left: 0, top: '20.2%', height: '4%' }} /><i style={{ left: 0, top: '27.5%', height: '7.5%' }} /><i style={{ left: 0, top: '37%', height: '7.5%' }} /><i style={{ right: 0, top: '30%', height: '12%' }} />
          <div className="fwg-big-bezel">
            <div className="fwg-screen">
              <div className="fwg-fill fwd-shore"><Pic src={SHORE} /></div>
              <Verse verse={verse} low />
              <div className="fwg-painted">
                <b>9:41</b><p>{date}</p><p>9:41</p><StatusIcons />
                <span className="fwg-dnd"><Moon />{apple.doNotDisturb}</span>
                <span className="fwg-corner" style={{ left: pt(45) }}><Torch /></span><span className="fwg-corner" style={{ right: pt(45) }}><Cam /></span>
                <i className="fwg-foot-line" />
              </div>
              <i className="fwg-island" />
            </div>
          </div>
        </div>
        <p className="fwg-way">{c.wallpaper}<span>{c.recommended}</span></p>
        <p className="fwg-way-line">{c.line}</p>
        <p className="fwg-main">{c.button}</p>
        <div className="fwg-small">
          <div className="fwg-widget fwd-shore"><Pic src={SHORE} /><b>9:41</b><p>{verse.text}<br />— {verse.ref}</p></div>
          <div><p>{c.small}</p><small>{c.widget}</small></div>
          <Forward size={13} weight={2.8} />
        </div>
        <p className="fwg-later">{c.later}</p>
      </div>
    </Screen>
  );
}
