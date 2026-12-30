import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import AppStoreButton, { CTA_BUTTON_CLASS } from './AppStoreButton';
import { RatingLine } from './AppNudge';
import facts from '../data/facts.json';
import { USER_COUNT, USER_COUNT_TEXT } from '../data/userCount';
import en from '../data/i18n/en/home.json';
import { useShowcaseVerses } from '../data/showcaseVerses';
import { useAppStoreUrl, useCopy, useNumberFormat } from '../i18n/LangContext';
import { fill, localNumber, splitAt } from '../i18n/format';
import AppLockScreen from './showcase/AppLockScreen';
import CrossPattern from './ui/CrossPattern';
import GlowDisc from './ui/GlowDisc';

/*
 * Layout, chosen in CSS only (no JS, so the prerendered HTML is the final layout):
 *
 *  - below 744px (phones): text first, one drawn iPhone underneath, peeking in under the buttons.
 *  - from 744px: "the candle". One big iPhone with a real sunset wallpaper, cut by the bottom edge, a candle in front
 *    of its edge as the one source of light, a warm dark ground that ends in the next section's colour.
 *      upright or narrow windows: text centred, the phone under it;
 *      landscape from 1024px: text left, phone right, both on the same content width as the menu bar.
 *
 * Everything around the phone is measured in shares of the phone's width (cqw of .hero-phone). The candle and the
 * sunset are fetched only from 744px (<picture>), phones load neither.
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
@media (max-width:743px){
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
  @media (max-width:743px){
    .hero-stage{--H:clamp(calc(min(56vw,15rem) / .412),calc((100cqh - 14px) / .4),calc(min(63vw,17.5rem) / .412))}
  }
}
/* tall phones: the extra height goes to the space above the iPhone and to the iPhone itself */
@media (max-width:743px) and (min-height:720px){
  .hero-stage{margin-top:48px}
  @supports (height:1cqh){.hero-stage{--H:clamp(calc(min(56vw,15rem) / .412),calc((100cqh - 14px) / .4),calc(min(64vw,18rem) / .412))}}
}
/* short phones (375 x 600): tighter, at least the verse's first two lines stay on the first screen */
@media (max-width:743px) and (max-height:620px){
  .hero-fold{padding-top:var(--nav)}
  .hero-h1{margin-top:8px}
  .hero-action,.hero-stage{margin-top:16px}
}

/* ---------- from 744px: the candle ---------- */
.hero-ground,.hero-shadow,.hero-glass,.hero-rim,.hero-candle,.hero-flame,.hero-lamp,.hero-facts{display:none}

@media (min-width:744px){
  :root{--hero-cw:min(calc(100vw - 96px),clamp(1240px,calc(560px + 45vw),1720px))}
  .hero{--cw:var(--hero-cw);--pw:min(56vw,600px);--amber:#efc184}
  .hero-deco{display:none}
  .hero-ground{display:block;position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#170c07 0%,#231109 42%,#1b0e09 70%,#130b08 100%)}
  .hero + .cv-features > section{background-image:linear-gradient(180deg,#130b08,rgba(19,11,8,0) 22rem)}
  .hero-ground::after{content:'';position:absolute;inset:0;background:url(/app/hero/grain.png);opacity:.035;-webkit-mask-image:linear-gradient(#000 70%,transparent);mask-image:linear-gradient(#000 70%,transparent)}
  .hero .container-main{max-width:none;width:var(--cw);padding-inline:0;overflow:visible}
  .hero-fold{position:relative;padding-top:calc(var(--nav) + var(--svh)*3)}
  .hero-text{position:relative;z-index:40;width:100%;max-width:44rem;margin-inline:auto}
  .hero .hero-h1{margin-top:1.25rem;font-size:min(clamp(3.5rem,7.6vw,4.5rem),calc(var(--cw) / (var(--word) * .62)));line-height:1.02;letter-spacing:-.035em;text-wrap:balance}
  .hero .hero-h1 > span{display:inline-block;color:var(--amber);text-wrap:balance}
  .hero .hero-sub{margin-top:1.25rem;max-width:34em;font-size:clamp(1.0625rem,1.36vw,1.3125rem);line-height:1.5;color:rgba(255,255,255,.8)}
  .hero-action{margin-top:1.75rem}
  .hero-facts{display:flex;flex-wrap:wrap;justify-content:center;column-gap:.65em;margin-top:.4375rem;font-size:.9375rem;line-height:1.5;color:rgba(255,255,255,.62)}

  .hero-stage{--H:auto;flex:1 1 0;min-height:calc(var(--pw)*1.3);margin-top:40px;overflow:visible;container-type:normal}
  .hero-comp{position:absolute;inset:0;width:auto;height:auto;transform:none}
  .hero-front{left:50%;right:auto;top:0;width:var(--pw);transform:translateX(-50%)}
  .hero-fade{display:none}

  /* the verse in whole phrases ("The LORD is my shepherd; / I shall not want."), a touch smaller so a phrase fits a line */
  .hero [data-lock-verse]{--verse-scale:.9;--verse-side:6%}
  .hero [data-lock-verse] p{text-wrap:balance}
  .hero .verse-phrase{display:inline-block;text-wrap:balance}
  .hero-phone{position:relative;container-type:inline-size}
  .hero-device{position:relative}
  /* the lamp: the candle's light on the ground, behind the phone */
  .hero-lamp{display:block;position:absolute;width:350cqw;height:350cqw;left:-184cqw;top:-78cqw;border-radius:50%;background:radial-gradient(closest-side,rgba(236,150,66,.36),rgba(206,112,42,.2) 30%,rgba(150,76,28,.08) 62%,transparent)}
  /* the phone's own shadow falls away from the light */
  .hero-shadow{display:block;position:absolute;inset:0;border-radius:18.33cqw;box-shadow:5cqw 2cqw 10cqw rgba(0,0,0,.6),14cqw 12cqw 26cqw rgba(0,0,0,.45)}
  /* candle light on the glass and on the metal edge */
  .hero-glass{display:block;position:absolute;inset:3.7cqw;border-radius:14.63cqw;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(circle 66cqw at 0 93cqw,rgba(255,160,70,.34),rgba(255,130,46,.1) 55%,transparent)}
  .hero-rim{display:block;position:absolute;inset:0;border-radius:18.33cqw;padding:1.5cqw;pointer-events:none;background:radial-gradient(circle 80cqw at 0 97cqw,rgba(255,196,118,.95),rgba(255,152,62,.4) 45%,transparent);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
  /* the candle stands in front of the phone's edge, its flame level with the end of the verse */
  .hero-candle{display:block;position:absolute;width:47cqw;left:-32.9cqw;top:86.4cqw;filter:drop-shadow(3cqw 2cqw 5cqw rgba(0,0,0,.6))}
  .hero-candle img{display:block;width:100%;height:auto}
  .hero-flame{display:block;position:absolute;width:64cqw;height:64cqw;left:-41.7cqw;top:65cqw;border-radius:50%;pointer-events:none;mix-blend-mode:screen;background:radial-gradient(closest-side,rgba(255,200,120,.5),rgba(255,150,60,.2) 38%,transparent)}
  .hero-flame,.hero-glass,.hero-rim{animation:hero-flicker 7s ease-in-out infinite}
}
@keyframes hero-flicker{0%,100%{opacity:1}17%{opacity:.975}31%{opacity:.992}48%{opacity:.97}66%{opacity:.996}83%{opacity:.978}}
@media (prefers-reduced-motion:reduce){.hero-flame,.hero-glass,.hero-rim{animation:none}}

/* landscape: text left, phone right, the hero is the window (never so tall that the phone would end inside it) */
@media (min-width:1024px) and (min-aspect-ratio:11/10){
  .hero{--pw:min(32.6vw,calc(var(--svh)*66),720px);--top:clamp(6.75rem,calc(var(--svh)*15),12.5rem);--tw:calc(var(--cw) - var(--pw)*1.2 - 24px);--hw:calc(var(--cw) - var(--pw) - 40px)}
  .hero-fold{flex-direction:row;align-items:center;height:min(calc(var(--svh)*100),calc(var(--top) + var(--pw)*1.86));min-height:37.5rem;padding-top:var(--nav);padding-bottom:calc(var(--svh)*3)}
  /* the column keeps the height of a three-line headline from the first paint: centred, it would jump as it arrives */
  .hero-text{--fs:min(5.6vw,calc(var(--svh)*10.1),7.5rem,calc(var(--hw) / (var(--word) * .62)),calc(var(--hw) / (var(--lead) * .5)),calc(var(--hw) / ((var(--acc) * .5 + 3) * .55)));flex:none;width:var(--tw);max-width:none;margin-inline:0;text-align:left;min-height:min(calc(var(--fs)*3 + 18.5rem),calc(var(--svh)*97 - var(--nav)))}
  .hero .hero-h1{width:var(--hw);font-size:var(--fs)}
  .hero .hero-sub{margin-inline:0}
  .hero-ctas,.hero-rating,.hero-facts{justify-content:flex-start}
  .hero-stage{position:absolute;inset:0;margin:0;min-height:0;pointer-events:none}
  .hero-front{left:auto;right:0;top:var(--top);transform:none}

  /* the menu bar takes the same edges: logo over the text's left edge, the button ends with the phone */
  .site-bar nav{padding-inline:14px}
  .site-bar nav > div{max-width:calc(var(--hero-cw) + 68px)}
  .site-bar nav > div > div:last-child > div{padding-right:34px}
}
/* low windows: the headline takes two lines there */
@media (min-width:1024px) and (min-aspect-ratio:11/10) and (max-height:730px){.hero-text{min-height:calc(var(--fs)*2 + 18.5rem)}}
`;

const AVATARS = ['/assets/avatars/avatar-1-72.webp', '/assets/avatars/avatar-2-72.webp', '/assets/avatars/avatar-3-72.webp'];

/** Fetched from 744px only; below that the <picture> stays on the empty pixel. */
const WIDE = '(min-width:744px)';
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
/** One of the app's own wallpapers, a sunset on the shore. */
const SUNSET = { src: '/app/hero/shore.webp', media: WIDE };

function PhoneStage({ enter }: { enter: boolean }) {
  const t = useCopy('home', en).hero;
  const verses = useShowcaseVerses();

  return (
    <div
      role="img"
      aria-label={`FaithWall: ${t.labels.lockScreen}, ${t.labels.verseYouPick}`}
      className={`hero-stage${enter ? ' enter enter-screen [--dy:20px] [--n:5]' : ''}`}
    >
      <div className="hero-comp">
        {/* soft brand glow behind the phone (phones) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[115%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full min-[744px]:hidden"
          style={{ background: 'radial-gradient(closest-side,rgba(217,123,59,0.22),rgba(217,123,59,0.07) 58%,transparent)' }}
        />

        {/* Lock Screen. The wallpaper is one verse the user picks, so it never changes here. */}
        <div className="hero-front" data-hero-front>
          <div className="hero-phone">
            <div aria-hidden="true" className="hero-lamp" />
            <div aria-hidden="true" className="hero-shadow" />
            <div className="hero-device">
              <AppLockScreen verse={verses[0]} wallpaper="dawn" photo={SUNSET} bold />
              <div aria-hidden="true" className="hero-glass" />
              <div aria-hidden="true" className="hero-rim" />
            </div>
            <picture className="hero-candle" data-hero-candle>
              <source
                media={WIDE}
                srcSet="/app/hero/pillar-720.webp 720w, /app/hero/pillar-1157.webp 1157w"
                sizes="(min-width:1024px) 300px, 230px"
              />
              <img src={EMPTY} alt="" width={1157} height={2043} decoding="async" />
            </picture>
            <div aria-hidden="true" className="hero-flame" />
          </div>
        </div>
      </div>

      {/* phones: the iPhone melts into the page where the first screen ends */}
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
  // from 744px the longest word holds the size down, so none sticks out of the column (Chinese breaks anywhere)
  const word = Math.max(6, ...`${t.title.lead} ${t.title.accent}`.split(/\s+/).map((w) => (/\p{Script=Han}/u.test(w) ? 0 : w.length)));
  const translations = splitAt(t.chips.translations, 'translations');
  const appLanguages = splitAt(t.chips.appLanguages, 'languages');
  return (
    <section data-hero style={{ '--chars': chars, '--word': word, '--lead': t.title.lead.length, '--acc': t.title.accent.length } as React.CSSProperties} className="hero relative overflow-hidden bg-surface">
      <style dangerouslySetInnerHTML={{ __html: HERO_CSS }} />
      <div aria-hidden="true" className="hero-ground" />
      <div className="hero-deco pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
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
              {/* true facts from facts.json, as text (from 744px) */}
              <p className={`hero-facts${rise('[--n:4]')}`}>
                <span>{translations[0]}{facts.translationCount}{translations[1]}</span>
                <span aria-hidden="true">·</span>
                <span>{appLanguages[0]}{facts.uiLanguageCount}{appLanguages[1]}</span>
                <span aria-hidden="true">·</span>
                <span>{t.chips.lockOrWidget}</span>
              </p>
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
