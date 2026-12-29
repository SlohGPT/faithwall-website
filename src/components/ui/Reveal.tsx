import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { armOnApproach, belowTheFold, neverHide } from '../../lib/revealObserver';
import './motion.css';

interface RevealProps {
  children: ReactNode;
  /** Seconds. Clamped to 0.3 s; callers stagger by about 0.075 s per item. */
  delay?: number;
  /** 'rise': fade and rise. 'card': rise with a small tilt and scale. 'group': the block stays, its parts move (motion.css). */
  kind?: 'rise' | 'card' | 'group';
  className?: string;
  as?: 'div' | 'section' | 'li' | 'article';
}

type RevealState = 'visible' | 'hidden' | 'shown';

/** Longest entrance inside a block, delays included: after it the classes are dropped. */
const SETTLE_MS = 2200;
const MAX_DELAY_S = 0.3;

/**
 * One-time reveal. It renders VISIBLE on the server and on the first client render (so the prerendered HTML,
 * crawlers, no-JS and print all show the content). After mount, only if motion is allowed and the element is
 * below the fold, it is armed and plays once as it arrives (shared observer plus a scrollend fallback: see
 * lib/revealObserver). Content that is already in view or above it is never hidden, nor is anything on a #hash,
 * back/forward or reduced-motion load. What moves and how is in motion.css.
 */
export default function Reveal({ children, delay = 0, kind = 'rise', className = '', as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<RevealState>('visible');
  const [instant, setInstant] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || neverHide() || !belowTheFold(el)) return; // in view (or above it) already: leave it alone
    setState('hidden');
    return armOnApproach(
      el,
      (now) => {
        setInstant(now);
        setState('shown');
      },
      true,
    );
  }, []);

  // Once it has played, drop the classes so no composited layer is left behind (WebKit leaks them).
  useEffect(() => {
    if (state !== 'shown') return;
    const t = window.setTimeout(() => setState('visible'), SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [state]);

  const playing = state !== 'visible';
  const wait = instant ? 0 : Math.min(MAX_DELAY_S, Math.max(0, delay));
  const motion = playing ? `lc-${kind} ${state === 'hidden' ? 'lc-wait' : 'lc-in'}` : '';

  return (
    <Tag
      ref={ref as never}
      className={`${className} ${motion}`.trim() || undefined}
      style={playing ? ({ '--lc-d': `${wait}s` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  );
}
