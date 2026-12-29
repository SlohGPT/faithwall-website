import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Decoration for the wide home page (from 744px): pictures and big phones. Nothing is rendered or fetched on phones,
 * and on wider screens only when the place comes near. The box keeps its size from CSS, so nothing moves when it fills.
 */
export default function Near({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const wide = window.matchMedia('(min-width:744px)');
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
    <div ref={ref} aria-hidden="true" className={`fw-wide ${className}`}>
      {on && children}
    </div>
  );
}

/** A picture from public/app, filling its box. */
export function Picture({ src, className = '' }: { src: string; className?: string }) {
  return <img src={`/app/${src}.webp`} alt="" decoding="async" className={className} />;
}
