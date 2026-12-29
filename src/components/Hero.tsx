import { useEffect, useState } from 'react';
import { BookOpen, ChevronRight, Languages, Smartphone } from 'lucide-react';
import AppStoreButton, { CTA_BUTTON_CLASS } from './AppStoreButton';
import { RatingLine } from './AppNudge';
import facts from '../data/facts.json';
import { USER_COUNT, USER_COUNT_TEXT } from '../data/userCount';
import en from '../data/i18n/en/home.json';
import { useShowcaseVerses } from '../data/showcaseVerses';
import { useAppStoreUrl, useCopy, useNumberFormat } from '../i18n/LangContext';
import { fill, localNumber, splitAt } from '../i18n/format';
import AppLockScreen from './showcase/AppLockScreen';
import HomeScreenPhone from './showcase/HomeScreen';
import { useMediaQuery, usePageVisible, usePrefersReducedMotion } from './showcase/utils';
import CrossPattern from './ui/CrossPattern';
import GlowDisc from './ui/GlowDisc';

/*
 * Layout. Two modes, chosen in CSS only (no JS, so the prerendered HTML is the final layout):
 *
 *  - "wide" (>= 1024px wide AND landscape-ish, aspect >= 1.1): text left, phones right, the hero is exactly one
 *    viewport tall (svh) with the content centred in the space under the nav. The stage height --H comes
 *    from the viewport height (and is width-limited so the text column is never squeezed), so the whole front
 *    phone is always visible.
 *  - "stacked" (phones, portrait tablets, narrow windows): text first, phones underneath. The stage takes the
 *    rest of the first screen (flex:1) and clips the phone at its bottom edge with a fade, so the top of the
 *    phone peeks in under the CTA (or shows whole when the screen is tall enough).
 *
 * Everything in the stage is sized from --H (stage height): front phone width .412 H (height .86 H, from
 * DeviceMockup's real aspect: screen 93.2 cqw wide x 202.0 tall + 6.8 frame = W/H 0.479), back phone .36 H.
 * Nav bottom edge measured in the browser (see report): 68px below 768px, 80px at md, 92px from 1024px,
 * plus env(safe-area-inset-top).
 */
const HERO_CSS = `
.hero{--svh:1vh;--inset:env(safe-area-inset-top,0px);--nav:calc(4.25rem + var(--inset));--gap:clamp(.875rem,calc(var(--svh)*2.4),1.25rem)}
@supports (height:1svh){.hero{--svh:1svh}}
@media (min-width:768px){.hero{--nav:calc(5rem + var(--inset));--gap:clamp(1rem,calc(var(--svh)*2.4),1.5rem)}}
@media (min-width:1024px){.hero{--nav:calc(5.75rem + var(--inset))}}

.hero-fold{display:flex;flex-direction:column;min-height:calc(var(--svh)*100);padding-top:calc(var(--nav) + .75rem)}
.hero-text{text-align:center}
.hero-text > * + *{margin-top:var(--gap)}
.hero-h1{font-size:clamp(1.9rem,8vw,2.75rem);line-height:1.1}
.hero-sub{font-size:1rem;line-height:1.55;margin-inline:auto}
.hero-ctas{justify-content:center}
.hero-rating{justify-content:center}

.hero-stage{--H:calc(clamp(14rem,66vw,18rem)/.412);position:relative;flex:1 1 0;min-height:9rem;margin-top:var(--gap);overflow:hidden;container-type:size}
.hero-comp{position:absolute;top:0;left:50%;width:calc(var(--H)*.412);height:var(--H);transform:translateX(-50%)}
.hero-front{position:absolute;z-index:20;right:0;top:calc(var(--H)*.03);width:calc(var(--H)*.412)}
.hero-back{position:absolute;z-index:10;left:0;top:calc(var(--H)*.14);width:calc(var(--H)*.36);transform:rotate(-6deg);display:none}
.hero-back-dim{filter:brightness(.86)}
.hero-label{display:none;position:absolute;z-index:30;font-size:clamp(.625rem,calc(var(--H)*.0185),.8125rem);line-height:1.3;white-space:nowrap;padding:.5em .85em;border-radius:.9em;border:1px solid rgba(255,255,255,.12);background:rgba(20,20,28,.88);box-shadow:0 12px 30px -10px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.06)}
.hero-label-widget{left:0;top:0}
.hero-label-lock{right:calc(var(--H)*.206);top:0;transform:translateX(50%)}
.hero-chips{display:none}
.hero-chip{display:inline-flex;align-items:center;gap:.55em;font-size:clamp(.75rem,calc(var(--H)*.0195),.9rem);font-weight:600;line-height:1;white-space:nowrap;color:rgba(255,255,255,.92);padding:.45em 1.05em .45em .5em;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(20,20,28,.9);box-shadow:0 12px 30px -10px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.07)}
.hero-chip-ico{display:inline-flex;align-items:center;justify-content:center;width:1.8em;height:1.8em;border-radius:999px;background:rgba(217,123,59,.2);color:#eea36b}
.hero-chip-ico svg{width:1em;height:1em}
.hero-fade{position:absolute;z-index:25;inset-inline:0;bottom:0;height:4.5rem;pointer-events:none}

/*
 * phones: a large title, spaces of 8 (inside a group), 16 and 32 (between groups), the drawn iPhone lower and narrower.
 * --H is the drawn iPhone's height, .412 H its width; the verse reference ends about .40 H under its top, so --H is also
 * held to the room that is left (100cqh of the stage) and the verse stays on the first screen in the longer languages.
 */
@media (max-width:767px){
  .hero-fold{padding-top:calc(var(--nav) + 4px)}
  .hero-h1{margin-top:16px;font-size:min(2.5rem,calc((100vw - 2rem) / (var(--chars) * .5)));line-height:1.08;letter-spacing:-.03em;white-space:nowrap}
  .hero-sub{margin-top:8px;font-size:15px;line-height:1.5;max-width:21rem}
  .hero-keep{white-space:nowrap}
  .hero-action{margin-top:32px}
  /* the two buttons stay side by side in the longer languages too */
  .hero-ctas > a:last-child{padding-inline:.75rem;font-size:1rem}
  .hero-stage{--H:calc(clamp(13rem,63vw,17.5rem)/.412);margin-top:32px}
  .hero-front{top:0}
  .hero-fade{height:.75rem}
}
@supports (height:1cqh){
  @media (max-width:767px){
    .hero-stage{--H:clamp(calc(min(56vw,15rem) / .412),calc((100cqh - 14px) / .4),calc(min(63vw,17.5rem) / .412))}
  }
}
/* tall phones: the extra height goes to the space above the iPhone and to the iPhone itself */
@media (max-width:767px) and (min-height:720px){
  .hero-stage{margin-top:48px}
  @supports (height:1cqh){.hero-stage{--H:clamp(calc(min(56vw,15rem) / .412),calc((100cqh - 14px) / .4),calc(min(64vw,18rem) / .412))}}
}
/* short phones (375 x 600): tighter, at least the verse's first two lines stay on the first screen */
@media (max-width:767px) and (max-height:620px){
  .hero-fold{padding-top:var(--nav)}
  .hero-h1{margin-top:8px}
  .hero-action,.hero-stage{margin-top:16px}
}

@media (min-width:768px){
  .hero-text{padding-inline:1rem}
  .hero-h1{font-size:clamp(2.75rem,1.4rem + 3.4vw,3.5rem)}
  .hero-sub{font-size:1.125rem}
  .hero-stage{--H:clamp(34rem,calc(100cqh - .5rem),50rem);min-height:18rem}
  .hero-comp{width:calc(var(--H)*.75)}
  .hero-front{top:calc(var(--H)*.09)}
  .hero-back{display:block}
  .hero-label{display:block}
}
/* longer words (translated pages): the widget's label ends before the front phone, so it never runs into the other one */
@media (min-width:768px){
  html:not([lang^='en']) .hero-label-widget{left:auto;right:calc(var(--H)*.43)}
}

@media (min-width:1024px) and (min-aspect-ratio:11/10){
  .hero-fold{flex-direction:row;align-items:center;justify-content:space-between;gap:clamp(2rem,3.5vw,4rem);padding-top:calc(var(--nav) + 1rem);padding-bottom:1.5rem}
  .hero-text{flex:1 1 0;min-width:0;padding-inline:0;text-align:left;container-type:inline-size}
  .hero-h1{font-size:max(2.25rem,min(8.4cqw,calc(var(--svh)*6.4),4.5rem))}
  .hero-sub{font-size:clamp(1rem,calc(.55rem + .55vw + var(--svh)*.4),1.3rem);margin-inline:0}
  .hero-ctas,.hero-rating{justify-content:flex-start}
  .hero-stage{--H:clamp(30rem,min(calc(var(--svh)*100 - var(--nav) - 2.5rem),calc(min(100vw,1600px)*.52)),49rem);flex:none;width:calc(var(--H)*.75);height:var(--H);min-height:0;margin-top:0;overflow:visible;container-type:normal}
  .hero-comp{inset:0;left:0;width:100%;height:100%;transform:none}
  .hero-fade{display:none}
}

/* the chip row needs room under the phones: tall enough viewports only */
@media (min-width:1024px) and (min-aspect-ratio:11/10) and (min-height:781px){
  .hero-chips{display:flex;position:absolute;z-index:30;left:0;right:0;bottom:calc(var(--H)*-.025);justify-content:space-between;gap:.5rem;left:auto;width:max-content;min-width:100%}
}
`;

// Widget demo loop: the Home Screen widget starts with the user's verse (Day 1 = the Lock Screen verse), then shows
// the next verses one at a time. First render (server and client) is day 1, verse 0.
const LOOP_MS = 4000;

const AVATARS = ['/assets/avatars/avatar-1-72.webp', '/assets/avatars/avatar-2-72.webp', '/assets/avatars/avatar-3-72.webp'];

function useWidgetLoop(count: number) {
  const reduced = usePrefersReducedMotion();
  const backShown = useMediaQuery('(min-width: 768px)');
  const visible = usePageVisible();
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);

  const running = backShown && visible && !reduced && !paused;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), LOOP_MS);
    return () => clearInterval(id);
  }, [running, count]);

  // Reduced motion: back to the static first state.
  useEffect(() => {
    if (reduced) setIndex(0);
  }, [reduced]);

  return { index, setPaused };
}

function DayCounter({ index, count }: { index: number; count: number }) {
  const t = useCopy('home', en).hero.labels;
  return (
    <span className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="col-start-1 row-start-1 text-brand transition-opacity duration-500"
          style={{ opacity: i === index ? 1 : 0 }}
        >
          {fill(i === 0 ? t.dayYourVerse : t.dayNextVerse, { n: i + 1 })}
        </span>
      ))}
    </span>
  );
}

function PhoneStage({ enter }: { enter: boolean }) {
  const t = useCopy('home', en).hero;
  const verses = useShowcaseVerses();
  const { index, setPaused } = useWidgetLoop(verses.length);
  const translations = splitAt(t.chips.translations, 'translations');
  const appLanguages = splitAt(t.chips.appLanguages, 'languages');
  const lockVerse = verses[0];

  return (
    <div
      role="img"
      aria-label={t.stageLabel}
      className={`hero-stage${enter ? ' enter enter-screen [--dy:20px] [--n:5]' : ''}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="hero-comp">
        {/* soft brand glow behind the phones */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[115%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(closest-side,rgba(217,123,59,0.22),rgba(217,123,59,0.07) 58%,transparent)' }}
        />

        {/* back phone: Home Screen with the medium widget (tablet width and up) */}
        <div className="hero-back" data-hero-back>
          <div className="hero-back-dim">
            <HomeScreenPhone verse={verses[index]} wallpaper="dawn" />
          </div>
        </div>

        {/* front phone: Lock Screen. The wallpaper is one verse the user picks, so it never changes here. */}
        <div className="hero-front" data-hero-front>
          <AppLockScreen verse={lockVerse} wallpaper="dawn" bold />
        </div>

        <div aria-hidden="true" className="hero-label hero-label-widget text-white/90">
          <div>
            <span className="font-semibold text-white">{t.labels.widget}</span>
            <span className="text-white/40">{' · '}</span>
            <span className="text-white/70">{t.labels.autoRotateOn}</span>
          </div>
          <DayCounter index={index} count={verses.length} />
        </div>
        <div aria-hidden="true" className="hero-label hero-label-lock text-white/90">
          <span className="font-semibold text-white">{t.labels.lockScreen}</span>
          <span className="text-white/40">{' · '}</span>
          <span className="text-white/70">{t.labels.verseYouPick}</span>
        </div>
        {/* feature chips: true facts from facts.json, in a row under the phones (wide layout only), never on a screen */}
        <div aria-hidden="true" className="hero-chips">
          <div className="hero-chip">
            <span className="hero-chip-ico"><BookOpen /></span>
            {translations[0]}{facts.translationCount}{translations[1]}
          </div>
          <div className="hero-chip">
            <span className="hero-chip-ico"><Languages /></span>
            {appLanguages[0]}{facts.uiLanguageCount}{appLanguages[1]}
          </div>
          <div className="hero-chip">
            <span className="hero-chip-ico"><Smartphone /></span>
            {t.chips.lockOrWidget}
          </div>
        </div>
      </div>

      {/* stacked layouts: the phone melts into the page where the first screen ends */}
      <div aria-hidden="true" className="hero-fade bg-gradient-to-t from-surface to-transparent" />
    </div>
  );
}

/** "Lock Screen" in each language (German is one word): on phones the two halves stay on one line. */
const LOCK_PHRASE = /(Lock Screen|pantalla de bloqueo|tela de bloqueio|écran verrouillé|schermata di blocco|экран блокировки|锁屏|ekranie blokady|잠금 화면)/;

/** The entrance plays on the first home page of a visit, not again when the visitor comes back to it. */
let entered = false;

export default function Hero() {
  const [enter] = useState(() => !entered);
  useEffect(() => {
    entered = true;
  }, []);
  const rise = (n: string) => (enter ? ` enter ${n}` : '');
  const home = useCopy('home', en);
  const t = home.hero;
  const nf = useNumberFormat();
  // the real number, odd, with a plus: more come every day
  const users = `${nf ? localNumber(USER_COUNT, 0, nf) : USER_COUNT_TEXT}+`;
  const [usedByBefore, usedByAfter] = splitAt(home.usedBy, 'users');
  const storeUrl = useAppStoreUrl()('web-home-hero');
  // the longer of the title's two lines sets its size on phones, so neither line wraps
  const chars = Math.max(t.title.lead.length, t.title.accent.length);
  return (
    <section data-hero style={{ '--chars': chars } as React.CSSProperties} className="hero relative overflow-hidden bg-surface">
      <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Static ambient glow - no GPU-heavy animations */}
        <div className="hidden md:block">
          <GlowDisc className="left-1/4 top-1/4 h-[600px] w-[600px] animate-[pulse_20s_ease-in-out_infinite]" rx={300} sigma={100} alpha={0.05} />
          <GlowDisc className="bottom-1/3 right-1/3 h-[500px] w-[500px] animate-[pulse_15s_ease-in-out_infinite_2s]" rx={250} sigma={100} alpha={0.03} />
        </div>
        <GlowDisc className="left-1/2 top-1/4 h-[400px] w-full -translate-x-1/2 md:hidden" rx={195} ry={200} sigma={80} alpha={0.05} />
        <CrossPattern focus="75% 45%" />
      </div>

      <div className="container-main relative">
        <div className="hero-fold">
          <div className="hero-text">
            {/* The believers line: no pill (the floating bar above is one already), three faces, the number strong, the word quiet */}
            <div className={`hero-pill inline-flex h-9 items-center gap-2.5${rise('[--n:0]')}`}>
              <div className="flex -space-x-[7px]">
                {AVATARS.map((src) => (
                  <img key={src} src={src} alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover ring-2 ring-surface" decoding="async" />
                ))}
              </div>
              <span className="whitespace-nowrap text-[15px] leading-5 tabular-nums text-white/[0.56]">
                {usedByBefore}<span className="font-semibold tracking-[-0.005em] text-white">{users}</span>{usedByAfter}
              </span>
            </div>

            <h1 className={`hero-h1 font-bold tracking-tight text-white${rise('[--n:1]')}`}>
              {t.title.lead}
              <br />
              <span className="text-white/40">{t.title.accent}</span>
            </h1>

            <p className={`hero-sub max-w-xl text-balance text-white/60${rise('[--n:2]')}`}>
              {fill(t.sub, { translations: facts.translationCount })
                .split(LOCK_PHRASE)
                .map((part, i) => (i % 2 ? <span key={i} className="hero-keep">{part}</span> : part))}
            </p>

            <div className="hero-action">
              <div data-hero-cta className={`hero-ctas flex flex-row flex-wrap items-center gap-x-4 gap-y-3${rise('[--n:3]')}`}>
                <AppStoreButton size="cta" href={storeUrl} />
                <a
                  href={storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={CTA_BUTTON_CLASS}
                >
                  {home.getFaithWall}
                  <ChevronRight className="ml-1.5 hidden h-5 w-5 sm:block lg:h-6 lg:w-6" aria-hidden="true" />
                </a>
              </div>
              <RatingLine store className={`hero-rating mt-2 text-sm text-white/80 md:mt-3${rise('[--n:4]')}`} />
            </div>
          </div>

          <PhoneStage enter={enter} />
        </div>
      </div>

      {/* soft seam into the next section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/25 to-transparent" />
    </section>
  );
}
