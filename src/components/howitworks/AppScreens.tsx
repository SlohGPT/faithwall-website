import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import DeviceMockup from '../DeviceMockup';
import { DemoStill } from '../app-demo/AppDemo';
import en from '../../data/i18n/en/home.json';
import { useShowcaseVerses } from '../../data/showcaseVerses';
import { useCopy } from '../../i18n/LangContext';
import { HomeScreen } from '../showcase/HomeScreen';
import { usePageVisible, usePrefersReducedMotion } from '../showcase/utils';

/*
 * The three How it works screens, drawn in HTML/CSS after the real app (the pages of app-demo/AppDemo.tsx, the progress and success cards in
 * WallpaperUpdateLoadingView). Everything is sized in container-query units of the phone screen: 1 pt on the app's
 * 390 pt wide screen = 100/390 cqw. Decoration only: the cards around them carry the text, so each phone is aria-hidden.
 */

const pt = (n: number) => `${((n * 100) / 390).toFixed(3)}cqw`;

const ACCENT = '#E86638'; // the app's accent
const ROUNDED = 'ui-rounded, "SF Pro Rounded", "DM Sans", system-ui, -apple-system, sans-serif';

/** The verse the three screens share: the first showcase verse, in the language of the page. */
const useVerse = () => useShowcaseVerses()[0];
function Phone({ children, tone = 'dark' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <DeviceMockup device="iphone" width={1290} height={2796} showUi uiTone={tone} dateLabel="" variant="showcase" ui="home">
      {children}
    </DeviceMockup>
  );
}

/* ---------------------------------------------------------------- 01 Download */

// The FaithWall tile is the 6th tile of HomeScreen's 4-column grid (row 2, column 2). Centre of that tile, in cqw.
const ICON_CX = 39.1;
const ICON_CY = 107.8;

export function DownloadScreen() {
  const VERSE = useVerse();
  return (
    <Phone tone="light">
      <HomeScreen verse={VERSE} wallpaper="dawn" />
      <span
        aria-hidden="true"
        className="absolute rounded-[26%]"
        style={{
          left: `${ICON_CX - 10.6}cqw`,
          top: `${ICON_CY - 10.6}cqw`,
          width: '21.2cqw',
          height: '21.2cqw',
          boxShadow: '0 0 0 0.7cqw rgba(255,255,255,0.85), 0 0 0 1.6cqw rgba(217,123,59,0.35), 0 0 7cqw 2cqw rgba(217,123,59,0.55)',
        }}
      />
    </Phone>
  );
}

/* ---------------------------------------------------------------- 02 Choose your verse */

export function ChooseVerseScreen() {
  return <DemoStill show="choose" />;
}

/* ---------------------------------------------------------------- 03 Preview and set it */

type Phase = 'review' | 'updating' | 'updated';
const PHASE_MS: Record<Phase, number> = { review: 4200, updating: 2600, updated: 2400 };
const NEXT: Record<Phase, Phase> = { review: 'updating', updating: 'updated', updated: 'review' };

const RING_CSS = `
@keyframes hiw-ring{from{stroke-dashoffset:207}to{stroke-dashoffset:18}}
@keyframes hiw-pop{0%{transform:scale(.4);opacity:0}60%{transform:scale(1.12);opacity:1}100%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.hiw-anim{animation:none!important}}
`;

function ProgressCard() {
  const t = useCopy('home', en).howItWorks.app;
  return (
    <div
      className="flex flex-col items-center"
      style={{ padding: `${pt(38)} ${pt(46)}`, gap: pt(20), borderRadius: pt(28), background: '#fff', boxShadow: '0 4cqw 9cqw rgba(0,0,0,0.3)' }}
    >
      <span className="relative grid place-items-center" style={{ width: pt(88), height: pt(88) }}>
        <span className="absolute inset-0 rounded-full" style={{ background: 'rgba(232,102,56,0.08)' }} />
        <svg viewBox="0 0 76 76" style={{ width: pt(76), height: pt(76), transform: 'rotate(-90deg)' }} aria-hidden="true">
          <circle cx="38" cy="38" r="33" fill="none" stroke="rgba(232,102,56,0.15)" strokeWidth="5" />
          <circle
            className="hiw-anim"
            cx="38"
            cy="38"
            r="33"
            fill="none"
            stroke={ACCENT}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="207.3"
            strokeDashoffset="207.3"
            style={{ animation: `hiw-ring ${PHASE_MS.updating}ms linear forwards` }}
          />
        </svg>
      </span>
      <span style={{ fontSize: pt(15), fontWeight: 500, color: 'rgba(60,60,67,0.6)', whiteSpace: 'nowrap' }}>{t.updating}</span>
    </div>
  );
}

function SuccessCard() {
  const t = useCopy('home', en).howItWorks.app;
  return (
    <div
      className="flex flex-col items-center"
      style={{ padding: `${pt(36)} ${pt(40)}`, gap: pt(16), borderRadius: pt(24), background: '#fff', boxShadow: '0 3.4cqw 8cqw rgba(0,0,0,0.26)' }}
    >
      <span
        className="hiw-anim grid place-items-center"
        style={{
          width: pt(64),
          height: pt(64),
          borderRadius: '50%',
          background: ACCENT,
          color: '#fff',
          boxShadow: `0 ${pt(6)} ${pt(12)} rgba(232,102,56,0.35)`,
          animation: 'hiw-pop 520ms cubic-bezier(0.22,1,0.36,1) both',
        }}
      >
        <Check style={{ width: pt(30), height: pt(30) }} strokeWidth={3} aria-hidden="true" />
      </span>
      <span style={{ fontFamily: ROUNDED, fontSize: pt(19), fontWeight: 700, whiteSpace: 'nowrap' }}>{t.updated}</span>
    </div>
  );
}

/**
 * The picked verse on the Lock Screen. While `active` (card on screen, tab visible, motion allowed) it
 * cycles picked verse -> "Updating wallpaper..." -> "Wallpaper Updated!" -> review. Otherwise, and on the server and the first
 * client render, it is the static page.
 */
export function ReviewScreen({ active }: { active: boolean }) {
  const reduced = usePrefersReducedMotion();
  const visible = usePageVisible();
  const [phase, setPhase] = useState<Phase>('review');
  const run = active && visible && !reduced;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    if (!run) return;
    const t = setTimeout(() => setPhase(NEXT[phaseRef.current]), PHASE_MS[phase]);
    return () => clearTimeout(t);
  }, [run, phase]);

  useEffect(() => {
    if (!run && phaseRef.current !== 'review') setPhase('review');
  }, [run]);

  const overlayStyle = (on: boolean): CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? 'scale(1)' : 'scale(0.94)',
    transition: 'opacity 320ms ease, transform 320ms cubic-bezier(0.22,1,0.36,1)',
  });

  return (
    <DemoStill show="picked">
      <style dangerouslySetInnerHTML={{ __html: RING_CSS }} />
        {/* the loading overlay the app shows while the Shortcut applies the wallpaper */}
        <div
          className="absolute inset-0"
          style={{ background: 'rgba(0,0,0,0.34)', opacity: phase === 'review' ? 0 : 1, transition: 'opacity 320ms ease', pointerEvents: 'none' }}
        />
        <div className="absolute inset-x-0 flex justify-center" style={{ top: pt(250), pointerEvents: 'none', ...overlayStyle(phase === 'updating') }}>
          {phase === 'updating' && <ProgressCard />}
        </div>
        <div className="absolute inset-x-0 flex justify-center" style={{ top: pt(260), pointerEvents: 'none', ...overlayStyle(phase === 'updated') }}>
          {phase === 'updated' && <SuccessCard />}
        </div>
    </DemoStill>
  );
}
