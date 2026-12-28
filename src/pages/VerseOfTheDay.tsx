import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Copy, Check, Smartphone } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import Breadcrumbs from '../components/Breadcrumbs';
import AppNudge from '../components/AppNudge';
import LockScreenVerse from '../components/LockScreenVerse';
import VerseEmbedBox from '../components/VerseEmbedBox';
import votd from '../data/verseOfTheDay.json';
import facts from '../data/facts.json';

const URL = 'https://faithwall.app/bible-verse-of-the-day';
const TITLE = "Bible Verse of the Day (KJV) — Today's Bible Verse | FaithWall";
const DESC =
  "Today's Bible verse from the King James Version, the same for everyone. A new verse appears at midnight your time. Copy it or turn it into a wallpaper.";

const VERSES = votd.verses;
const DAY_MS = 86_400_000;
const DATE_ATTR = 'data-votd-date';

/** A calendar day as "YYYY-MM-DD". Pure strings, so the server and the browser agree on what a key means. */
function localDateKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function keyToUtcMs(key: string): number {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function shiftKey(key: string, days: number): string {
  const d = new Date(keyToUtcMs(key) + days * DAY_MS);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

/** The verse of a calendar day: days since the epoch in votd.epoch, modulo the list length. Same date, same verse, for everyone. */
function verseForKey(key: string) {
  const days = Math.round((keyToUtcMs(key) - keyToUtcMs(votd.epoch)) / DAY_MS);
  const n = VERSES.length;
  return VERSES[((days % n) + n) % n];
}

function formatKey(key: string, style: 'long' | 'short'): string {
  return new Date(keyToUtcMs(key)).toLocaleDateString(
    'en-US',
    style === 'long'
      ? { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }
      : { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }
  );
}

/**
 * The first render must equal the server's. The server renders the build date and writes it into the page
 * (data-votd-date), so the browser reads that value back for its first render and only then, in an effect, moves to the
 * visitor's own date. Without server markup (dev server) it simply starts on today.
 */
function firstDateKey(): string {
  if (typeof document !== 'undefined') {
    const fromServer = document.querySelector(`[${DATE_ATTR}]`)?.getAttribute(DATE_ATTR);
    if (fromServer && /^\d{4}-\d{2}-\d{2}$/.test(fromServer)) return fromServer;
  }
  return localDateKey(new Date());
}

const faqs = [
  {
    question: 'What is the Bible verse of the day?',
    answer: `It is one Bible verse that stays the same for a whole calendar day. On this page it is the same for everyone on a given date. It comes from a list of ${VERSES.length} short King James Version verses, and each date points to one of them.`,
  },
  {
    question: 'Which translation is it?',
    answer:
      'The King James Version (KJV). The wording is the KJV word for word, and the reference is shown with every verse.',
  },
  {
    question: 'When does the verse change?',
    answer: `At midnight in your time zone. The page reads the date on your device, so someone in Tokyo and someone in Chicago can see different verses for a few hours. The list has ${VERSES.length} verses, so it starts over every ${VERSES.length} days.`,
  },
  {
    question: 'Can I get the verse of the day on my lock screen?',
    answer:
      'Yes. Use Make it a wallpaper under the verse to build a lock-screen image, or use the FaithWall app, where you pick the verse yourself and it appears as a wallpaper or in a lock-screen widget. FaithWall does not pull the verse from this page, so search for the reference you want.',
  },
];

const secondaryButtonClass =
  'inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-elevated text-white font-semibold border border-surface-border hover:border-brand/50 transition-colors';

export default function VerseOfTheDay() {
  const [dateKey, setDateKey] = useState<string>(firstDateKey);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');

  // Move to the visitor's own date after the first render, and again each time their midnight passes.
  useEffect(() => {
    const today = localDateKey(new Date());
    if (today !== dateKey) {
      setDateKey(today);
      return;
    }
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1).getTime();
    const timer = setTimeout(() => setDateKey(localDateKey(new Date())), nextMidnight - now.getTime());
    return () => clearTimeout(timer);
  }, [dateKey]);

  const verse = verseForKey(dateKey);
  const week = Array.from({ length: 6 }, (_, i) => {
    const key = shiftKey(dateKey, -(i + 1));
    return { key, ...verseForKey(key) };
  });

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(`"${verse.text}" — ${verse.reference} (${votd.translation})`);
      setCopyState('copied');
      setTimeout(() => setCopyState('idle'), 2000);
    } catch {
      // Clipboard API unavailable (unsupported browser or blocked permission); no-op.
    }
  }

  // Contract with the wallpaper-maker page: /bible-verse-wallpaper-maker?text=&ref=&tr=
  const wallpaperHref = `/bible-verse-wallpaper-maker?text=${encodeURIComponent(
    verse.text
  )}&ref=${encodeURIComponent(verse.reference)}&tr=${encodeURIComponent(votd.translation)}`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://faithwall.app/' },
      { '@type': 'ListItem', position: 2, name: 'Bible Verse of the Day', item: URL },
    ],
  };
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESC,
    url: URL,
    inLanguage: 'en',
  };

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{TITLE}</title>
        <meta name="description" content={DESC} />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={URL} />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESC} />
        <meta property="og:image" content="https://faithwall.app/og-card.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content="https://faithwall.app/og-card.jpg" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs crumbs={[{ label: 'Home', to: '/' }, { label: 'Bible Verse of the Day' }]} />
          </div>

          <header className="mb-10">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Bible Tool</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Bible Verse of the Day (KJV)
            </h1>
            <p className="mt-5 text-lg text-white/70 leading-relaxed">
              Today's Bible verse, the same for everyone, from the King James Version. A new verse
              appears at midnight your time.
            </p>
          </header>

          <div
            data-votd-date={dateKey}
            className="rounded-3xl p-8 sm:p-10 bg-gradient-to-br from-surface-card to-surface-elevated border-2 border-brand/30 text-center"
          >
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-4">
              <time dateTime={dateKey}>{formatKey(dateKey, 'long')}</time>
            </p>
            <blockquote>
              <p className="text-white text-2xl sm:text-3xl leading-relaxed font-serif italic">"{verse.text}"</p>
              <footer className="mt-4 text-brand font-semibold tracking-wide not-italic">
                — {verse.reference} ({votd.translation})
              </footer>
            </blockquote>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-brand text-surface font-bold hover:bg-brand-light transition-colors"
              >
                {copyState === 'copied' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
                {copyState === 'copied' ? 'Copied' : 'Copy verse'}
              </button>
              <a href={wallpaperHref} className={secondaryButtonClass}>
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                Make it a wallpaper
              </a>
            </div>
          </div>

          <AppNudge variant="install" placement="tool" campaign="web-random" className="mt-6">
            Put a verse on your iPhone lock screen without opening a website.
          </AppNudge>

          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">This week's verses</h2>
            <p className="text-white/70 leading-relaxed mb-5">
              The verses of the last six days, in case you missed one.
            </p>
            <ul className="space-y-4">
              {week.map((d) => (
                <li key={d.key} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                  <p className="text-xs font-semibold uppercase tracking-widest text-white/65">
                    <time dateTime={d.key}>{formatKey(d.key, 'short')}</time>
                  </p>
                  <p className="mt-2 text-white/90 font-serif leading-relaxed">"{d.text}"</p>
                  <p className="mt-2 text-sm font-semibold text-brand">
                    {d.reference} ({votd.translation})
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="prose prose-invert max-w-none mt-14">
            <h2>Put the verse of the day on your iPhone</h2>
            <p>
              A web page is easy to forget. A verse on your lock screen is in front of you each time
              you pick up your phone.
            </p>
          </section>

          <LockScreenVerse text={verse.text} reference={verse.reference} />

          <section className="prose prose-invert max-w-none">
            <p>
              In FaithWall, an iPhone app, you pick the verse yourself. Here is how it works:
            </p>
            <ol>
              <li>
                Install FaithWall from the App Store. The app needs {facts.minIOSText}.
              </li>
              <li>
                Pick a verse by book, chapter and verse, or by search, in {facts.translationCount} translations.
                To use the verse above, search for {verse.reference}.
              </li>
              <li>
                Put it on the lock screen as a full-screen wallpaper that an Apple Shortcut applies, or as a
                lock-screen widget that shows the verse you picked. The widget needs iOS {facts.widgetMinIOS} or
                later.
              </li>
              <li>
                Optional: if you turn on the setting Auto-rotate verses, the widget shows a new verse from the
                app's own list of 365 every hour, every 8 hours or once a day. On iOS 27 you can also
                switch on a new verse for the wallpaper every morning.
              </li>
            </ol>
            <p>
              FaithWall does not show this page's verse of the day and does not sync with it. The verse on your
              lock screen is the one you chose.
            </p>
            <p>
              Prefer no app? Make an image in the{' '}
              <Link to="/bible-verse-wallpaper-maker">Bible verse wallpaper maker</Link>, save it, and set it
              as your wallpaper from the Photos app.
            </p>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">
              Frequently asked questions
            </h2>
            <div className="space-y-4">
              {faqs.map((item) => (
                <div key={item.question} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                  <p className="font-bold text-white mb-2">{item.question}</p>
                  <p className="text-white/75 leading-relaxed text-sm">{item.answer}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Add this to your website
            </h2>
            <p className="text-white/75 leading-relaxed mb-5">
              Show the verse of the day on your church, blog or ministry site. Paste this code where you want
              the verse. It shows the same verse as this page, changes at midnight in your visitor's time zone,
              and sets no cookies.
            </p>
            <VerseEmbedBox />
          </section>

          <section className="prose prose-invert max-w-none mt-14">
            <h2>More ways to pick a verse</h2>
            <ul>
              <li>
                <Link to="/bible-verse-wallpaper-maker">Bible verse wallpaper maker</Link>: turn any verse into
                a lock-screen image.
              </li>
              <li>
                Want a different verse right now? Try the{' '}
                <Link to="/random-bible-verse">random Bible verse page</Link>.
              </li>
              <li>
                <Link to="/daily-scripture-lock-screen">Daily Scripture lock screen guide</Link>: wallpaper
                or widget, and which verses read well on a small screen.
              </li>
            </ul>
          </section>

          <AppNudge variant="install" placement="tool" campaign="web-random" className="mt-10">
            Keep a verse in front of you on your iPhone lock screen.
          </AppNudge>
        </div>
      </main>

      <Footer />
      <StickyInstallBar kind="random" />
    </div>
  );
}
