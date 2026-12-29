import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import MobileMenu, { MenuIcon, type MenuEntry } from './MobileMenu';
import { useStaticBars } from '../lib/useVisualZoom';
import { COMPARE_LINKS, GUIDE_LINKS, TOOL_LINKS, type SiteLink } from '../lib/siteLinks';
import en from '../data/i18n/en/ui.json';
import { useAppStoreUrl, useCopy, useIsLocalized, usePagePath } from '../i18n/LangContext';

const NAV_LINK = 'whitespace-nowrap text-lg font-semibold text-white hover:text-white/70 transition-colors duration-300 py-3 rounded-lg';
// The translated menus carry longer words: smaller gaps, so no entry ever takes two lines (French needs 1,115 px).
const navLink = (localized: boolean) => `${NAV_LINK} ${localized ? 'px-2.5' : 'px-3 xl:px-4'}`;
const PANEL_LINK = 'block rounded-lg px-3 py-2.5 text-base font-semibold text-white/85 hover:bg-white/5 hover:text-white transition-colors';

/** Page ids (src/data/i18n/routes.json) behind the Guides menu and the footer columns of a translated page. */
export const GUIDE_PAGES = [
  'daily-scripture-lock-screen',
  'prayer-life-iphone',
  'bible-study-tools-ios',
  'faith-based-productivity',
  'christian-app-comparisons',
] as const;
export const TOOL_PAGES = ['wallpaper-maker', 'random-verse'] as const;

/**
 * Site links of the page's language. English pages keep the lists of lib/siteLinks. A translated page links only
 * what is published in its language (guides, tools; no blog, no comparison pages): a page that is held or not
 * translated is left out, and `home` is the language's own home page, also for the #anchors.
 */
export function useSiteNav() {
  const t = useCopy('ui', en);
  const localized = useIsLocalized();
  const pathOf = usePagePath();
  if (!localized) return { localized, home: '/', guides: GUIDE_LINKS, tools: TOOL_LINKS, compare: COMPARE_LINKS };
  const live = (ids: readonly (keyof typeof en.links)[]): SiteLink[] =>
    ids.flatMap((id) => {
      const href = pathOf(id);
      return href ? [{ name: t.links[id], href }] : [];
    });
  return { localized, home: pathOf('home') ?? '/', guides: live(GUIDE_PAGES), tools: live(TOOL_PAGES), compare: [] as SiteLink[] };
}

/**
 * The one menu of the site, in the bar and on the phone. Everything that is not here (comparisons, the blog) stays
 * linked in the footer. A translated page lists only what exists in its language: the parts of its own home page, its
 * guides and tools, and its questions where English has Help.
 */
function useMenu(): MenuEntry[] {
  const t = useCopy('ui', en).nav;
  const nav = useSiteNav();
  const link = (name: string, href: string): MenuEntry => ({ kind: 'link', name, href });
  const fold = (name: string, links: SiteLink[]): MenuEntry[] => (links.length > 1 ? [{ kind: 'fold', name, links }] : links.map((l) => link(l.name, l.href)));
  return [
    link(t.features, nav.localized ? `${nav.home}#features` : '/features'),
    link(t.howItWorks, `${nav.home}#how-it-works`),
    ...fold(t.guides, nav.localized ? nav.guides : [...nav.guides, { name: 'All guides', href: '/blog' }]),
    ...fold(t.freeTools, nav.tools),
    nav.localized ? link(t.faq, `${nav.home}#faq`) : link('Help', '/help'),
  ];
}

/**
 * Desktop disclosure: a button with aria-expanded / aria-controls. The panel is always in the DOM (and in the
 * prerendered HTML); closed it is only hidden with CSS (visibility), so its links are crawlable and never focusable.
 * Enter/Space toggle (native button), Escape closes and returns focus to the button, a click or focus outside closes.
 */
function DeskGroup({ label, links, id }: { label: string; links: SiteLink[]; id: string }) {
  const [open, setOpen] = useState(false);
  const localized = useIsLocalized();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onFocusIn = (e: FocusEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('focusin', onFocusIn);
    };
  }, [open]);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          buttonRef.current?.focus();
        }
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className={`${navLink(localized)} inline-flex items-center gap-1.5`}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div
        id={id}
        className={`absolute left-0 top-full mt-3 w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-surface-border bg-surface-elevated p-3 shadow-2xl transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none ${
          open ? 'visible translate-y-0 opacity-100' : 'invisible pointer-events-none -translate-y-2 opacity-0'
        }`}
      >
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <Link to={l.href} className={PANEL_LINK} onClick={() => setOpen(false)}>
                {l.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navigation() {
  const t = useCopy('ui', en).nav;
  const nav = useSiteNav();
  const storeUrl = useAppStoreUrl()('web-site');
  const [hasScrolled, setHasScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [isMobileView, setIsMobileView] = useState(false);
  // Pinch-zoomed or short viewport: the bar sits at the top of the document instead of floating over the page.
  const barStatic = useStaticBars();
  const containerRef = useRef<HTMLDivElement>(null);
  // Refs for direct DOM mutation of the SVG progress ring. Updating
  // strokeDashoffset via ref every animation frame is dramatically smoother
  // than re-rendering the whole Navigation component (with its SVG, gradient
  // defs, geometry calcs) on every scroll frame.
  const progressRectRef = useRef<SVGRectElement>(null);
  const perimeterRef = useRef(0);

  useEffect(() => {
    let ticking = false;
    let lastHasScrolled = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? scrollY / docHeight : 0;
        // Mutate the SVG ring directly — no React render, no allocation.
        const rect = progressRectRef.current;
        const perimeter = perimeterRef.current;
        if (rect && perimeter > 0) {
          rect.style.strokeDashoffset = String(perimeter * (1 - progress));
        }
        // hasScrolled only flips once (boolean) — cheap to keep in state.
        const next = scrollY > 20;
        if (next !== lastHasScrolled) {
          lastHasScrolled = next;
          setHasScrolled(next);
        }
        ticking = false;
      });
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
      setIsMobileView(window.innerWidth < 768);
    };
    updateSize();
    const onResize = () => requestAnimationFrame(updateSize);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const closeMobile = useCallback(() => setIsMobileMenuOpen(false), []);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  // Browser back and forward close it too.
  const { key: locationKey } = useLocation();
  useEffect(() => setIsMobileMenuOpen(false), [locationKey]);

  const menu = useMenu();

  // No scrolled pill (glass, shadow, progress ring) while the bar does not float.
  const pill = hasScrolled && !barStatic;
  const showIndicator = pill;
  const borderRadius = isMobileView ? 16 : 40;
  const strokeWidth = 2;
  const { width, height } = containerSize;

  const inset = strokeWidth / 2;
  const innerWidth = width - strokeWidth;
  const innerHeight = height - strokeWidth;
  const r = borderRadius - inset;

  const getPerimeter = () => {
    if (innerWidth <= 0 || innerHeight <= 0) return 0;
    const straightWidth = innerWidth - 2 * r;
    const straightHeight = innerHeight - 2 * r;
    const cornerCircumference = 2 * Math.PI * r;
    return 2 * straightWidth + 2 * straightHeight + cornerCircumference;
  };

  const perimeter = getPerimeter();

  // Keep perimeterRef in sync and snap the ring to the current scroll position
  // whenever the geometry changes (initial mount, window resize, mobile/desktop
  // breakpoint flip).
  useEffect(() => {
    perimeterRef.current = perimeter;
    const rect = progressRectRef.current;
    if (!rect || perimeter <= 0) return;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? scrollY / docHeight : 0;
    rect.style.strokeDasharray = String(perimeter);
    rect.style.strokeDashoffset = String(perimeter * (1 - progress));
  }, [perimeter]);

  return (
    <>
      {/* Zero-height sticky slot, first in the page flow: at the top the bar is part of the page, so an iOS pull-down
          (rubber band) moves it together with everything under it; once scrolled it floats at the top. Its parent must
          be the whole page and no ancestor may clip (overflow). */}
      <div className={`${barStatic ? 'relative' : 'sticky [@media(max-height:480px)]:relative'} site-bar top-0 z-50 h-0`}>
        <nav className="px-4 md:px-6 nav-safe-pt" style={{ willChange: 'transform' }}>
          <div className="relative mx-auto max-w-6xl">
            <div
              ref={containerRef}
              className="absolute inset-0 rounded-2xl md:rounded-[40px] overflow-visible"
              style={{
                // Mobile Safari composites multiple backdrop-filter layers slowly.
                // Use a solid translucent background on mobile, keep the glass look on desktop.
                background: pill
                  ? (isMobileView ? 'rgba(10, 10, 12, 0.92)' : 'rgba(0, 0, 0, 0.25)')
                  : 'transparent',
                backdropFilter: pill && !isMobileView ? 'blur(24px)' : 'none',
                WebkitBackdropFilter: pill && !isMobileView ? 'blur(24px)' : 'none',
                boxShadow: pill
                  ? '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05) inset'
                  : 'none',
                transition: 'background 0.6s cubic-bezier(0.22, 1, 0.36, 1), backdrop-filter 0.6s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {width > 0 && height > 0 && (
                <svg
                  className="absolute pointer-events-none"
                  style={{
                    top: 0,
                    left: 0,
                    width: width,
                    height: height,
                    overflow: 'visible',
                    opacity: showIndicator ? 1 : 0,
                    transition: 'opacity 0.4s ease',
                  }}
                  viewBox={`0 0 ${width} ${height}`}
                >
                  <defs>
                    <linearGradient id="borderGradient" gradientUnits="userSpaceOnUse" x1="0" y1={height} x2={width} y2="0">
                      <stop offset="0%" stopColor="rgba(234, 88, 12, 0.15)" />
                      <stop offset="30%" stopColor="rgba(245, 158, 11, 0.6)" />
                      <stop offset="70%" stopColor="rgba(251, 191, 36, 0.9)" />
                      <stop offset="100%" stopColor="rgba(251, 191, 36, 1)" />
                    </linearGradient>
                    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                      <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  <rect
                    x={inset}
                    y={inset}
                    width={innerWidth}
                    height={innerHeight}
                    rx={r}
                    ry={r}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.06)"
                    strokeWidth={strokeWidth}
                    shapeRendering="geometricPrecision"
                  />

                  <rect
                    ref={progressRectRef}
                    x={inset}
                    y={inset}
                    width={innerWidth}
                    height={innerHeight}
                    rx={r}
                    ry={r}
                    fill="none"
                    stroke="url(#borderGradient)"
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    // Skip the expensive Gaussian blur glow on mobile Safari.
                    // Keep the gradient stroke; lose only the soft halo.
                    {...(isMobileView ? {} : { filter: 'url(#glow)' })}
                    shapeRendering="geometricPrecision"
                    // strokeDasharray / strokeDashoffset are mutated imperatively
                    // by the scroll handler (and the perimeter effect for resize).
                    // Initial values: full perimeter dash, fully offset (ring empty).
                    style={{
                      strokeDasharray: perimeter,
                      strokeDashoffset: perimeter,
                    }}
                  />
                </svg>
              )}
            </div>

            <div className="relative">
              <div className="flex items-center justify-between pl-5 pr-2 py-1.5 md:pl-7 md:pr-3 md:py-2">
                <Link to={nav.home} className="tap flex items-center gap-2.5 group pl-1.5">
                  <img
                    src="/icon-app-80.webp"
                    alt=""
                    width={80}
                    height={80}
                    className="w-9 h-9 md:w-10 md:h-10 rounded-xl group-hover:scale-105 transition-transform duration-300"
                    loading="eager"
                  />
                  <span className="text-lg md:text-xl font-black text-white tracking-tight">
                    FaithWall
                  </span>
                </Link>

                <div className="flex items-center gap-6 ml-auto">
                  <div className={`hidden ${nav.localized ? 'xl:flex gap-0.5' : 'lg:flex gap-1 xl:gap-2'} items-center`}>
                    {menu.map((entry, i) =>
                      entry.kind === 'fold' ? (
                        <DeskGroup key={entry.name} id={`bar-group-${i}`} label={entry.name} links={entry.links} />
                      ) : (
                        <Link key={entry.href} to={entry.href} className={navLink(nav.localized)}>
                          {entry.name}
                        </Link>
                      ),
                    )}
                  </div>

                  <a
                    href={storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`hidden ${nav.localized ? 'xl:inline-flex px-5' : 'lg:inline-flex px-7'} whitespace-nowrap items-center justify-center py-3 bg-white text-surface text-xl font-semibold rounded-full hover:bg-white/90 transition-colors duration-300`}
                  >
                    {t.getApp}
                  </a>

                  <button
                    ref={menuButtonRef}
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className={`tap ${nav.localized ? 'xl:hidden' : 'lg:hidden'} p-2 text-white hover:text-white/70 transition-colors duration-300`}
                    aria-label={t.toggleMenu}
                    aria-expanded={isMobileMenuOpen}
                    aria-controls="mobile-menu-panel"
                  >
                    <MenuIcon open={isMobileMenuOpen} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>

      <MobileMenu open={isMobileMenuOpen} onClose={closeMobile} entries={menu} button={{ label: t.getApp, href: storeUrl }} toggle={menuButtonRef} hide={nav.localized ? 'xl:hidden' : 'lg:hidden'} />
    </>
  );
}
