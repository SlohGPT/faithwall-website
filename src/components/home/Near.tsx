import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Decoration for the wide home page (from 768px): pictures and big phones. Nothing is rendered or fetched on phones,
 * and on wider screens only when the place comes near. The box keeps its size from CSS, so nothing moves when it fills.
 */
export default function Near({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wide = window.matchMedia('(min-width:768px)');
    let seen: IntersectionObserver | undefined;
    const arm = () => {
      if (!wide.matches || seen) return;
      seen = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          setOn(true);
          seen?.disconnect();
        },
        { rootMargin: '900px 0px' },
      );
      seen.observe(el);
    };
    arm();
    wide.addEventListener('change', arm);
    return () => {
      seen?.disconnect();
      wide.removeEventListener('change', arm);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className={`fw-near ${className}`}>
      {on && children}
    </div>
  );
}

/**
 * A picture from public/app, filling its box. With `widths` it has one file per width (name-1320.webp ...), so that a
 * 2x screen gets real pixels and nobody downloads more than the screen can show; `sizes` is the width it is drawn at.
 */
export function Picture({ src, widths, sizes, className = '' }: { src: string; widths?: number[]; sizes?: string; className?: string }) {
  return (
    <img
      srcSet={widths?.map((w) => `/app/${src}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      src={widths ? `/app/${src}-${widths[0]}.webp` : `/app/${src}.webp`}
      alt=""
      decoding="async"
      className={className}
    />
  );
}
