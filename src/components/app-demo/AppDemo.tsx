import { createContext, useContext, useState, type ReactNode } from 'react';
import DeviceMockup from '../DeviceMockup';
import { IosClock } from '../ios/IosLock';
import en from '../../data/i18n/en/app-demo.json';
import { useCopy } from '../../i18n/LangContext';
import { useLockDate } from '../showcase/utils';
import type { AppDemoState, DemoVerse, Page } from './useAppDemo';
import { keepEnd } from '../../lib/keepEnd';
import './app-demo.css';

/**
 * FaithWall 3.0 drawn in HTML/CSS/SVG and usable on the page: Home, "Change your verse", a feeling list, the picked verse
 * and the Lock Screen it lands on. No screenshots. Modelled on the app's code (CalmVersePage, CalmVerseBrowse, CalmParts,
 * CalmVersePicked, ContentView, MainTabView, WallpaperRenderer, app commit 7f65848): the same words, order, sizes in
 * points (`--p` = 1 pt on a 393 pt wide iPhone), corners and colours. When a screen changes in the app, change it here too.
 * The words are the app's own strings in each language, the verses come from that language's Bible (i18n/<lang>/app-demo.json).
 * What only the app can do (search, all books, text style, settings) answers a tap with one line under the phones.
 */
const SHORE = '/app/photos/evening-shore.webp';
/** Another of the app's photographs for the drawn Lock Screens from 744px (the home page sets it). */
export const WidePhoto = createContext<string | undefined>(undefined);

function LockPhoto({ className }: { className?: string }) {
  const wide = useContext(WidePhoto);
  const img = <img src={SHORE} alt="" width={540} height={1173} className={className} decoding="async" />;
  if (!wide) return img;
  return (
    <picture>
      <source media="(min-width:744px)" srcSet={`/app/photos/${wide}.webp 540w, /app/scenes/wp-${wide}.webp 760w`} sizes="340px" />
      {img}
    </picture>
  );
}
const useWords = () => useCopy('app-demo', en).words;

/* ---------- symbols, drawn after the app's ---------- */
const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
function Sym({ size, children, box = 20 }: { size: number; children: ReactNode; box?: number }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${box} ${box}`} style={{ width: `calc(${size}*var(--p))`, height: `calc(${size}*var(--p))`, flex: 'none' }}>
      {children}
    </svg>
  );
}
const Close = () => <Sym size={17}><path {...stroke} strokeWidth="2.7" d="M3.5 3.5l13 13M16.5 3.5l-13 13" /></Sym>;
const Back = () => <Sym size={20}><path {...stroke} strokeWidth="2.7" d="M12.5 3 5.5 10l7 7" /></Sym>;
const Forward = ({ size = 13 }: { size?: number }) => <Sym size={size}><path {...stroke} strokeWidth="3" d="m7 3 7 7-7 7" /></Sym>;
const Down = () => <Sym size={11}><path {...stroke} strokeWidth="3.4" d="m3 7 7 7 7-7" /></Sym>;
const Search = () => <Sym size={18}><circle {...stroke} strokeWidth="1.9" cx="8.5" cy="8.5" r="6" /><path {...stroke} strokeWidth="1.9" d="m13 13 4.8 4.8" /></Sym>;
const Book = () => (
  <Sym size={27} box={28}>
    <path fill="currentColor" d="M13.2 7.1C11.4 5.4 8.9 4.6 5.9 4.6c-1.4 0-2.6.2-3.6.6-.5.2-.8.6-.8 1.1v14.6c0 .7.6 1.1 1.3.9 1-.3 2-.4 3.1-.4 2.8 0 5.2.8 7.3 2.4zM14.8 7.1c1.8-1.7 4.3-2.5 7.3-2.5 1.4 0 2.6.2 3.6.6.5.2.8.6.8 1.1v14.6c0 .7-.6 1.1-1.3.9-1-.3-2-.4-3.1-.4-2.8 0-5.2.8-7.3 2.4z" />
  </Sym>
);
const House = () => (
  <Sym size={26} box={28}>
    <path fill="currentColor" d="M12.7 3.6a2 2 0 0 1 2.6 0l10.2 8.8c.9.8.3 1.9-.7 1.9h-1.4v7.6c0 1.4-.9 2.3-2.3 2.3h-4.2v-6.6c0-.5-.3-.8-.8-.8h-4.2c-.5 0-.8.3-.8.8v6.6H6.9c-1.4 0-2.3-.9-2.3-2.3v-7.6H3.2c-1 0-1.6-1.1-.7-1.9z" />
  </Sym>
);
const Gear = () => (
  <Sym size={26} box={28}>
    <circle {...stroke} strokeWidth="1.8" cx="14" cy="14" r="8.2" />
    <circle {...stroke} strokeWidth="1.6" cx="14" cy="14" r="3" />
    <path {...stroke} strokeWidth="1.5" d="M15.6 11.4 18 7.1M17 14h5M15.6 16.6l2.4 4.3M12.4 11.4 10 7.1M11 14H6M12.4 16.6 10 20.9" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} {...stroke} strokeWidth="2.6" d="M14 4.1V3.4" transform={`rotate(${i * 30} 14 14)`} />
    ))}
  </Sym>
);

/* ---------- the parts of the app's pages ---------- */
function Bar({ title, onBack, onClose }: { title?: string; onBack: () => void; onClose: () => void }) {
  const t = useWords();
  return (
    <div className="fwd-bar">
      <button type="button" className="fwd-icon" onClick={onBack} aria-label={t.back}><Back /></button>
      <p className="fwd-bar-title">{title}</p>
      <button type="button" className="tap fwd-icon" onClick={onClose} aria-label={t.close}><Close /></button>
    </div>
  );
}
function VerseCard({ verse, onPick }: { verse: DemoVerse; onPick: (v: DemoVerse) => void }) {
  return (
    <button type="button" className="fwd-card" onClick={() => onPick(verse)}>
      <span className="fwd-card-ref">{verse.ref}</span>
      <span className="fwd-card-text">{keepEnd(verse.text)}</span>
    </button>
  );
}
function Row({ emoji, title, value, onTap }: { emoji: string; title: string; value?: string; onTap: () => void }) {
  return (
    <button type="button" className="fwd-row" onClick={onTap}>
      <span className="fwd-row-emoji" aria-hidden="true">{emoji}</span>
      <span className="fwd-row-title">{title}</span>
      {value && <span className="fwd-row-value">{value}</span>}
      <span className="fwd-row-more"><Forward /></span>
    </button>
  );
}

/** The words as the app's renderer sets them on the wallpaper: top at 30 %, sides 12 %, the reference at 0.78 of the size. */
function WallpaperVerse({ verse }: { verse: DemoVerse }) {
  return (
    <div className="fwd-verse">
      <p>{verse.text}</p>
      <p className="fwd-verse-ref">{verse.ref}</p>
    </div>
  );
}

/** Two layers, so the old wallpaper fades into the new one. The first render has one. */
function useFade(verse: DemoVerse) {
  const [pair, setPair] = useState<{ now: DemoVerse; was: DemoVerse | null; n: number }>({ now: verse, was: null, n: 0 });
  if (pair.now !== verse) setPair({ now: verse, was: pair.now, n: pair.n + 1 });
  return pair;
}

export function DemoLockPhone({ demo }: { demo: AppDemoState }) {
  const t = useWords();
  const date = useLockDate();
  const { now, was, n } = useFade(demo.verse);
  return (
    <div role="img" aria-label={`${t.onLock}: ${now.text} ${now.ref}`}>
      <DeviceMockup device="iphone" width={1290} height={2796} showUi uiTone="light" dateLabel={date} variant="showcase">
        <LockPhoto className="fwd-shore absolute inset-0 h-full w-full object-cover" />
        {was && <div key={`o${n}`} className="fwd-out"><WallpaperVerse verse={was} /></div>}
        <div key={n} className={was ? 'fwd-in' : undefined}><WallpaperVerse verse={now} /></div>
      </DeviceMockup>
    </div>
  );
}

function LockPicture({ verse, date }: { verse: DemoVerse; date: string }) {
  return (
    <div className="fwd-pic fwd-shore">
      <LockPhoto />
      <div className="ios-ui"><IosClock date={date} /></div>
      <WallpaperVerse verse={verse} />
    </div>
  );
}

function Home({ demo }: { demo: AppDemoState }) {
  const t = useWords();
  return (
    <div className="fwd-home">
      <span className="fwd-dots" aria-hidden="true"><i /><i /><i /></span>
      <p className="fwd-home-title">FaithWall</p>
      <div className="fwd-note">
        <p>{demo.verse.text}</p>
        <p className="fwd-note-ref">{demo.verse.ref}</p>
      </div>
      <div className="fwd-line">
        <span>{demo.justSet ? t.isSet : t.onLockToday}</span>
        <span className="fwd-help" aria-hidden="true">?</span>
      </div>
      <div className="fwd-home-foot">
        <button type="button" className="fwd-change" onClick={demo.change}>
          <Book />
          <span>{t.changeHome}</span>
          <Forward size={17} />
        </button>
        <div className="fwd-tabs">
          <span className="is-on"><House />{t.home}</span>
          <button type="button" onClick={demo.onlyInApp}><Gear />{t.settings}</button>
        </div>
      </div>
    </div>
  );
}

function Choose({ onPick, onList, onWrite, onOther, onClose }: { onPick: (v: DemoVerse) => void; onList: (i: number) => void; onWrite: () => void; onOther: () => void; onClose: () => void }) {
  const copy = useCopy('app-demo', en);
  const t = copy.words;
  return (
    <>
      <div className="fwd-top">
        <div className="fwd-title-row">
          <div>
            <p className="fwd-title">{t.change}</p>
            <p className="fwd-sub">{t.tapOne}</p>
          </div>
          <button type="button" className="tap fwd-icon fwd-icon-dark" onClick={onClose} aria-label={t.close}><Close /></button>
        </div>
        <div className="fwd-search">
          <button type="button" className="fwd-field" onClick={onOther}><Search /><span>{t.example}</span></button>
          <button type="button" className="fwd-version" onClick={onOther}>{t.version}<Down /></button>
        </div>
      </div>
      <div className="fwd-scroll">
        <p className="fwd-header">{t.wellLoved}</p>
        {copy.often.map((v) => <VerseCard key={v.ref} verse={v} onPick={onPick} />)}
        <p className="fwd-header">{t.howAreYou}</p>
        <div className="fwd-chips">
          {copy.lists.map((l, i) => (
            <button type="button" key={l.title} className="fwd-chip" onClick={() => onList(i)}>{l.emoji} {l.title}</button>
          ))}
        </div>
        <div className="fwd-group">
          <Row emoji="📚" title={t.allBooks} onTap={onOther} />
          <i />
          <Row emoji="✏️" title={t.writeOwn} onTap={onWrite} />
        </div>
      </div>
    </>
  );
}

/** "Write my own" and "Edit Verse Text" share the fields. What is typed stays on this page. */
function Fields({ value, onChange, withRef }: { value: DemoVerse; onChange: (v: DemoVerse) => void; withRef: boolean }) {
  const t = useWords();
  return (
    <div className="fwd-fields">
      <p className="fwd-header">{withRef ? t.reference : value.ref}</p>
      {withRef && <input className="fwd-input" value={value.ref} placeholder={t.refExample} aria-label={t.reference} maxLength={40} autoComplete="off" onChange={(e) => onChange({ ...value, ref: e.target.value })} />}
      {withRef && <p className="fwd-header">{t.verseText}</p>}
      <textarea className="fwd-input fwd-area" value={value.text} placeholder={t.typeHere} aria-label={t.verseText} maxLength={280} onChange={(e) => onChange({ ...value, text: e.target.value })} />
    </div>
  );
}

/** One page of the app that stands still, for the pictures in other sections. */
export function DemoStill({ show, children }: { show: 'choose' | 'picked'; children?: ReactNode }) {
  const copy = useCopy('app-demo', en);
  const date = useLockDate();
  const none = () => {};
  return (
    <DeviceMockup device="iphone" width={1290} height={2796} showUi ui="home" uiTone="dark" dateLabel="" variant="showcase">
      <div className="fwd" {...{ inert: '' }}>
        <div className="fwd-dim is-up" />
        <div className="fwd-sheet is-up">
          {show === 'choose' ? (
            <Choose onPick={none} onList={none} onWrite={none} onOther={none} onClose={none} />
          ) : (
            <Picked verse={copy.often[0]} date={date} onBack={none} onClose={none} onSave={none} onOther={none} onEdit={none} />
          )}
        </div>
        {children}
      </div>
    </DeviceMockup>
  );
}

function Picked({ verse, date, onBack, onClose, onSave, onOther, onEdit }: Record<'onBack' | 'onClose' | 'onSave' | 'onOther' | 'onEdit', () => void> & { verse: DemoVerse; date: string }) {
  const t = useWords();
  return (
    <div className="fwd-page">
      <Bar onBack={onBack} onClose={onClose} />
      <div className="fwd-picked">
        <LockPicture verse={verse} date={date} />
        <div className="fwd-group">
          <Row emoji="✍️" title={t.textStyle} value={t.classic} onTap={onOther} />
          <i />
          <Row emoji="✏️" title={t.editText} onTap={onEdit} />
        </div>
      </div>
      <button type="button" className="fwd-main" onClick={onSave}>{t.makeItMine}</button>
    </div>
  );
}

export function DemoAppPhone({ demo }: { demo: AppDemoState }) {
  const copy = useCopy('app-demo', en);
  const t = copy.words;
  const { page, setPage } = demo;
  const date = useLockDate();
  const sheet = page.name !== 'home';
  // The sheet keeps its last page while it slides away.
  const [last, setLast] = useState<Page>(page);
  if (sheet && last !== page) setLast(page);
  const shown = sheet ? page : last;
  const [own, setOwn] = useState<DemoVerse>({ ref: '', text: '' });
  const close = () => setPage({ name: 'home' });
  const pick = (verse: DemoVerse) => setPage({ name: 'picked', verse, from: page });

  return (
    <DeviceMockup device="iphone" width={1290} height={2796} showUi ui="home" uiTone="dark" dateLabel="" variant="showcase">
      <div className="fwd" role="group" aria-label={t.group}>
        <div {...(sheet ? { inert: '' } : {})} aria-hidden={sheet || undefined}><Home demo={demo} /></div>
        <div className={`fwd-dim ${sheet ? 'is-up' : ''}`} />
        <div className={`fwd-sheet ${sheet ? 'is-up' : ''}`} {...(sheet ? {} : { inert: '' })} aria-hidden={!sheet || undefined}>
          {shown.name === 'choose' && (
            <Choose onPick={pick} onList={(list) => setPage({ name: 'list', list })} onWrite={() => setPage({ name: 'write' })} onOther={demo.onlyInApp} onClose={close} />
          )}
          {shown.name === 'list' && (
            <div className="fwd-page">
              <Bar title={copy.lists[shown.list].title} onBack={() => setPage({ name: 'choose' })} onClose={close} />
              <div className="fwd-scroll">{copy.lists[shown.list].verses.map((v) => <VerseCard key={v.ref} verse={v} onPick={pick} />)}</div>
            </div>
          )}
          {shown.name === 'write' && (
            <div className="fwd-page">
              <Bar title={t.writeOwn} onBack={() => setPage({ name: 'choose' })} onClose={close} />
              <Fields value={own} onChange={setOwn} withRef />
              <button type="button" className="fwd-main" disabled={!own.text.trim() || !own.ref.trim()} onClick={() => pick({ ...own })}>{t.continue}</button>
            </div>
          )}
          {shown.name === 'picked' && (
            <Picked
              verse={shown.verse}
              date={date}
              onBack={() => setPage(shown.from)}
              onClose={close}
              onSave={() => demo.save(shown.verse)}
              onOther={demo.onlyInApp}
              onEdit={() => setPage({ name: 'edit', verse: shown.verse, draft: shown.verse, from: shown.from })}
            />
          )}
          {shown.name === 'edit' && (
            <div className="fwd-page">
              <div className="fwd-bar fwd-editbar">
                <button type="button" onClick={() => setPage({ name: 'picked', verse: shown.verse, from: shown.from })}>{t.cancel}</button>
                <p className="fwd-bar-title">{t.editText}</p>
                <button type="button" disabled={!shown.draft.text.trim()} onClick={() => setPage({ name: 'picked', verse: shown.draft, from: shown.from })}><b>{t.done}</b></button>
              </div>
              <Fields value={shown.draft} onChange={(draft) => setPage({ ...shown, draft })} withRef={shown.from.name === 'write'} />
            </div>
          )}
        </div>
      </div>
    </DeviceMockup>
  );
}
