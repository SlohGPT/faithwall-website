/**
 * The random Bible verse page in a translated language.
 *
 * Its own component on purpose: the English page (src/pages/RandomVerse.tsx) is not touched by the language
 * layer. A translated page draws from the language's verse list (src/data/i18n/<lang>/random-verses.json, the
 * same 100 verses in 10 themes as the English "By topic" list, each taken word for word from the Bible the app
 * ships in that language by scripts/i18n-verses.mjs). It has no whole-Bible and no chapter mode, and its text
 * (random-verse.json) says so.
 *
 * Only CSS classes the English page already uses: the site CSS is inlined in every page.
 * Held behind routes.json `"held": "drop-watch"` until the watch on the English page is closed.
 */
import { Fragment, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Shuffle, Copy, Share2, Check, Smartphone } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import Breadcrumbs from '../components/Breadcrumbs';
import AppNudge from '../components/AppNudge';
import NotFound from './NotFound';
import { useCopy, useLang, useLangSite, usePagePath } from '../i18n/LangContext';
import { SITE } from '../i18n/langs';
import { fill } from '../i18n/format';
import Rich, { plain } from '../i18n/Rich';
import type enText from '../data/i18n/en/random-verse.json';

type Copy = typeof enText;

interface PoolVerse {
  $v: string;
  $theme: string;
  ref: string;
  text: string;
}

const pillClass = (active: boolean) =>
  `px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
    active ? 'bg-brand text-surface' : 'bg-surface-elevated text-white/60 hover:text-white'
  }`;
const secondaryButtonClass =
  'inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-elevated text-white font-semibold border border-surface-border hover:border-brand/50 transition-colors';

function pickIndex(exclude: number, length: number): number {
  if (length <= 1) return 0;
  let next = Math.floor(Math.random() * length);
  while (next === exclude) next = Math.floor(Math.random() * length);
  return next;
}

export default function LocalRandomVerse() {
  const lang = useLang();
  const site = useLangSite();
  const pathOf = usePagePath();
  const c = useCopy<Copy | null>('random-verse', null);
  const pool = useCopy<{ verses: PoolVerse[] } | null>('random-verses', null)?.verses ?? [];
  const path = pathOf('random-verse');

  // First paint (server and browser) is always the first verse of the list; nothing random happens before a tap.
  const [shown, setShown] = useState<PoolVerse | undefined>(pool[0]);
  const [activeTheme, setActiveTheme] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  // True once the visitor has drawn a verse; the install card only appears after that.
  const [drawn, setDrawn] = useState(false);

  if (!c || !path || !shown) return <NotFound />;

  const url = `${SITE}${path}`;
  const home = pathOf('home');
  const maker = pathOf('wallpaper-maker');
  const themeNames = c.themes as Record<string, string>;
  const themes = Object.keys(themeNames).filter((theme) => pool.some((v) => v.$theme === theme));
  const vars = {
    count: pool.length,
    themes: themes.length,
    bibleName: site.bible.name,
    bibleLabel: site.bible.label,
  };
  const title = fill(c.meta.title, vars);
  const description = fill(c.meta.description, vars);
  const verseVars = { text: shown.text, ref: shown.ref, bibleLabel: site.bible.label };

  function draw(theme: string | null) {
    const list = theme ? pool.filter((v) => v.$theme === theme) : pool;
    const current = list.findIndex((v) => v.$v === shown?.$v);
    setShown(list[pickIndex(current, list.length)] ?? pool[0]);
    setDrawn(true);
  }

  function selectTheme(theme: string | null) {
    setActiveTheme(theme);
    draw(theme);
  }

  const shareText = fill(c.card.shareText, verseVars);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      // Clipboard API unavailable (unsupported browser or blocked permission); no-op.
    }
  }

  async function handleShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ text: shareText, url });
      } catch {
        // The visitor closed the share sheet, or sharing is not supported after all; no-op either way.
      }
    } else {
      void handleCopy();
    }
  }

  // Contract with the wallpaper maker of the same language: ?text=&ref=&tr=
  const wallpaperHref = maker
    ? `${maker}?text=${encodeURIComponent(shown.text)}&ref=${encodeURIComponent(shown.ref)}&tr=${encodeURIComponent(site.bible.label)}`
    : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...(home ? [{ '@type': 'ListItem', position: 1, name: c.breadcrumbHome, item: `${SITE}${home}` }] : []),
      { '@type': 'ListItem', position: home ? 2 : 1, name: c.breadcrumb, item: url },
    ],
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang.htmlLang,
    mainEntity: c.faq.map((item) => ({
      '@type': 'Question',
      name: fill(item.question, vars),
      acceptedAnswer: { '@type': 'Answer', text: plain(fill(item.answer, vars)) },
    })),
  };

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={`${SITE}/og-card.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={`${SITE}/og-card.jpg`} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs
              crumbs={[...(home ? [{ label: c.breadcrumbHome, to: home }] : []), { label: c.breadcrumb }]}
            />
          </div>

          <header className="mb-10">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">{c.kicker}</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">{c.h1}</h1>
            <p className="mt-5 text-lg text-white/70 leading-relaxed">{fill(c.intro, vars)}</p>
          </header>

          <div className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-surface-card to-surface-elevated border-2 border-brand/30 text-center">
            <blockquote aria-live="polite">
              <p className="text-white text-2xl sm:text-3xl leading-relaxed font-serif">
                {fill(c.card.quote, verseVars)}
              </p>
              <footer className="mt-4 text-brand font-semibold tracking-wide not-italic">
                {fill(c.card.attribution, verseVars)}
              </footer>
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => draw(activeTheme)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-surface font-bold hover:bg-brand-light transition-colors disabled:opacity-70"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                {c.card.newVerse}
              </button>
              <button type="button" onClick={handleCopy} className={secondaryButtonClass}>
                {copyState === 'copied' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                {copyState === 'copied' ? c.card.copied : c.card.copy}
              </button>
              <button type="button" onClick={handleShare} className={secondaryButtonClass}>
                <Share2 className="w-4 h-4" aria-hidden="true" />
                {c.card.share}
              </button>
            </div>

            {wallpaperHref && (
              <div className="mt-3 flex justify-center">
                <a href={wallpaperHref} className={secondaryButtonClass}>
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  {c.card.makeWallpaper}
                </a>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-2" role="group" aria-label={c.card.themesLabel}>
              <button
                type="button"
                onClick={() => selectTheme(null)}
                aria-pressed={activeTheme === null}
                className={pillClass(activeTheme === null)}
              >
                {c.card.allThemes}
              </button>
              {themes.map((theme) => (
                <button
                  key={theme}
                  type="button"
                  onClick={() => selectTheme(theme)}
                  aria-pressed={activeTheme === theme}
                  className={pillClass(activeTheme === theme)}
                >
                  {themeNames[theme]}
                </button>
              ))}
            </div>

            <p className="mt-3 text-xs text-white/65">{fill(c.card.source, vars)}</p>
            {site.bible.credit && <p className="mt-1 text-xs text-white/65">{site.bible.credit}</p>}

            {drawn && <AppNudge variant="install" placement="tool" campaign="web-random" className="mt-5" />}
          </div>

          <section className="prose prose-invert max-w-none mt-14">
            {c.sections.map((section) => (
              <Fragment key={section.heading}>
                <h2>{fill(section.heading, vars)}</h2>
                {section.paragraphs.map((text) => (
                  <p key={text}>
                    <Rich text={fill(text, vars)} />
                  </p>
                ))}
              </Fragment>
            ))}
          </section>

          <section className="mt-4">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">{c.faqHeading}</h2>
            <div className="space-y-4">
              {c.faq.map((item) => (
                <div key={item.question} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                  <p className="font-bold text-white mb-2">{fill(item.question, vars)}</p>
                  <p className="text-white/75 leading-relaxed text-sm">
                    <Rich text={fill(item.answer, vars)} />
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <StickyInstallBar kind="random" />
    </div>
  );
}
