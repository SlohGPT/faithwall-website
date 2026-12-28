import { ChevronRight } from 'lucide-react';
import AppStoreButton, { CTA_BUTTON_CLASS } from './AppStoreButton';
import { RatingLine } from './AppNudge';
import facts from '../data/facts.json';
import en from '../data/i18n/en/home.json';
import { useAppStoreUrl, useCopy, useIsLocalized, useLangSite, useNumberFormat } from '../i18n/LangContext';
import { fill, localNumber, splitAt } from '../i18n/format';
import { DemoAppPhone, DemoLockPhone, useAppDemo } from './app-demo/AppDemo';
import CrossPattern from './ui/CrossPattern';
import GlowDisc from './ui/GlowDisc';

/*
 * Layout. Two modes, chosen in CSS only (no JS, so the prerendered HTML is the final layout):
 *
 *  - "wide" (>= 1024px wide AND landscape-ish, aspect >= 1.1): text left, phones right, the hero is exactly one
 *    viewport tall (svh) with the content centred in the space under the fixed nav. The stage height --H comes
 *    from the viewport height (and is width-limited so the text column is never squeezed), so the whole front
 *    phone is always visible.
 *  - "stacked" (phones, portrait tablets, narrow windows): text first, phones underneath. The stage takes the
 *    whole height it needs: the drawn app is there to be used, so it is never cut.
 *
 * The phones are drawn and usable (app-demo/AppDemo.tsx): the app and the Lock Screen it sets.
 * Nav bottom edge measured in the browser (see report): 68px below 768px, 80px at md, 92px from 1024px,
 * plus env(safe-area-inset-top) and the browser URL-bar inset.
 */
const HERO_CSS = `
.hero{--svh:1vh;--inset:calc(env(safe-area-inset-top,0px) + var(--browser-top-inset,0px));--nav:calc(4.25rem + var(--inset));--gap:clamp(.875rem,calc(var(--svh)*2.4),1.25rem)}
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

/* phones: one place for both iPhones, the app first; "Make It Mine" brings the Lock Screen to the front */
.hero-stage{margin-top:calc(var(--gap)*1.4);padding-bottom:2.5rem}
.hero-phones{display:grid;width:min(80vw,20.5rem);margin-inline:auto}
.hero-app,.hero-lock{grid-area:1/1;min-width:0;transition:opacity .5s,visibility 0s}
.hero-stage[data-front=app] .hero-lock,.hero-stage[data-front=lock] .hero-app{opacity:0;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.hero-try{display:grid;justify-items:center;margin-top:1.25rem;font-size:1rem;line-height:1.5;color:rgba(255,255,255,.7);text-align:center}
.hero-try>*{grid-area:1/1}
.hero-try-lock{min-height:2.75rem;margin-top:-.6rem;font-weight:600;color:#eea36b}
.hero-stage[data-front=app] .hero-try-lock,.hero-stage[data-front=lock] .hero-try-app{visibility:hidden}

@media (min-width:768px){
  .hero-text{padding-inline:1rem}
  .hero-h1{font-size:clamp(2.75rem,1.4rem + 3.4vw,3.5rem)}
  .hero-sub{font-size:1.125rem}
  .hero-phones{grid-template-columns:1fr 1fr;gap:1.5rem;width:min(100%,42rem)}
  .hero-stage .hero-app,.hero-stage .hero-lock{grid-area:auto;opacity:1!important;visibility:visible!important}
  .hero-stage .hero-try-app{visibility:visible!important}
  .hero-stage .hero-try-lock{display:none}
}

@media (min-width:1024px) and (min-aspect-ratio:11/10){
  .hero-fold{flex-direction:row;align-items:center;justify-content:space-between;gap:clamp(2rem,3.5vw,4rem);padding-top:calc(var(--nav) + 1rem);padding-bottom:1.5rem}
  .hero-text{flex:1 1 0;min-width:0;padding-inline:0;text-align:left;container-type:inline-size}
  .hero-h1{font-size:max(2.25rem,min(8.4cqw,calc(var(--svh)*6.4),4.5rem))}
  .hero-sub{font-size:clamp(1rem,calc(.55rem + .55vw + var(--svh)*.4),1.3rem);margin-inline:0}
  .hero-ctas,.hero-rating{justify-content:flex-start}
  .hero-stage{--h:clamp(27rem,min(calc(var(--svh)*100 - var(--nav) - 6rem),calc(min(100vw,1500px)*.49)),46rem);flex:none;margin-top:0;padding-bottom:0}
  .hero-phones{width:auto;grid-template-columns:repeat(2,calc(var(--h)*.479));gap:clamp(1rem,1.6vw,1.75rem)}
}
`;

const AVATARS = ['/assets/avatars/avatar-1-72.webp', '/assets/avatars/avatar-2-72.webp', '/assets/avatars/avatar-3-72.webp'];

function PhoneStage() {
  const demo = useAppDemo();
  const t = useCopy('home', en).hero;
  return (
    <div className="hero-stage animate-fade-in-slide" data-front={demo.front}>
      <div className="hero-phones">
        <div className="hero-app" data-hero-front><DemoAppPhone demo={demo} /></div>
        <div className="hero-lock"><DemoLockPhone demo={demo} /></div>
      </div>
      <p className="hero-try">
        <span className="hero-try-app">{t.tryIt}</span>
        <button type="button" className="hero-try-lock" onClick={demo.change}>{t.tryAgain}</button>
      </p>
    </div>
  );
}

export default function Hero() {
  const home = useCopy('home', en);
  const t = home.hero;
  const localized = useIsLocalized();
  const site = useLangSite();
  const nf = useNumberFormat();
  const users = nf ? `${localNumber(facts.userFloor, 0, nf)}+` : facts.userFloorText;
  const storeUrl = useAppStoreUrl()('web-home-hero');
  const listedAs = splitAt(t.listedAs, 'storeName');
  return (
    <section data-hero className="hero relative overflow-hidden bg-surface">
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
            <div className="inline-flex items-center gap-3 rounded-full border-2 border-brand/30 bg-surface-card py-2 pl-3 pr-4 animate-fade-up-d1 sm:gap-4 sm:py-2.5 sm:pl-4 sm:pr-5">
              <div className="flex -space-x-2.5">
                {AVATARS.map((src) => (
                  <img
                    key={src}
                    src={src}
                    alt=""
                    width={36}
                    height={36}
                    className="h-9 w-9 rounded-full object-cover ring-2 ring-surface-card"
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
              <span className="text-base font-medium text-white/70">{fill(home.usedBy, { users })}</span>
            </div>

            <h1 className="hero-h1 font-bold tracking-tight text-white animate-fade-up-d2">
              {t.title.lead}
              <br />
              <span className="text-white/40">{t.title.accent}</span>
            </h1>

            <p className="hero-sub max-w-xl text-balance text-white/60 animate-fade-up-d3">
              {fill(t.sub, { translations: facts.translationCount })}
            </p>

            <div className="animate-fade-up-d4">
              <div data-hero-cta className="hero-ctas flex flex-row flex-wrap items-center gap-x-4 gap-y-3">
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
              <RatingLine className="hero-rating mt-3 text-sm text-white/60" />
              <p className="mt-1.5 text-sm text-white/50">{listedAs[0]}{localized ? site.store.name : facts.storeName}{listedAs[1]}</p>
            </div>
          </div>

          <PhoneStage />
        </div>
      </div>

      {/* soft seam into the next section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brand/25 to-transparent" />
    </section>
  );
}
