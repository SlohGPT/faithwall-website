import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import Breadcrumbs from '../components/Breadcrumbs';
import AppNudge from '../components/AppNudge';
import { SITE, firstWords, verseWallpapers as data } from '../lib/verseWallpapers';

const URL = `${SITE}/wallpapers`;
const TITLE = 'Bible Verse Wallpapers for iPhone (KJV) | FaithWall';
const DESC =
  'Twenty well-known Bible verses as iPhone lock screen wallpapers from the King James Version. Pick a verse, download the image, or make your own.';

const cardClass =
  'group min-w-0 flex flex-col rounded-2xl bg-surface-card border border-white/10 overflow-hidden hover:border-brand/50 transition-colors';

export default function WallpaperHub() {
  const pages = data.verses;
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Bible Verse Wallpapers', item: URL },
    ],
  };
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: TITLE,
    description: DESC,
    url: URL,
    inLanguage: 'en',
    image: pages.map((v) => {
      const img = v.images[0];
      return {
        '@type': 'ImageObject',
        contentUrl: `${SITE}${img.file}`,
        thumbnailUrl: `${SITE}${img.thumb}`,
        width: img.width,
        height: img.height,
        encodingFormat: 'image/jpeg',
        caption: `${v.ref} (${data.translation}) iPhone lock screen wallpaper, ${img.label.toLowerCase()} style`,
        creditText: 'FaithWall',
      };
    }),
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: pages.map((v, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: `${v.ref} Wallpaper for iPhone (${data.translation})`,
        url: `${URL}/${v.slug}`,
      })),
    },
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
        <meta property="og:image" content={`${SITE}${pages[0].og.file}`} />
        <meta property="og:image:width" content={String(pages[0].og.width)} />
        <meta property="og:image:height" content={String(pages[0].og.height)} />
        <meta name="twitter:title" content={TITLE} />
        <meta name="twitter:description" content={DESC} />
        <meta name="twitter:image" content={`${SITE}${pages[0].og.file}`} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs crumbs={[{ label: 'Home', to: '/' }, { label: 'Bible Verse Wallpapers' }]} />
          </div>

          <header className="mb-10 max-w-3xl">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Wallpaper library</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              Bible Verse Wallpapers for iPhone (KJV)
            </h1>
            <p className="mt-5 text-lg text-white/70 leading-relaxed">
              Twenty well-known Bible verses, set as lock screen wallpapers in the King James Version. Fifteen
              have their own page with three styles to download, each sized for the iPhone (1179 × 2556) with room
              for the clock above the verse. The other five already have a full guide on this site, and their cards
              open it.
            </p>
            <p className="mt-4 text-white/70 leading-relaxed">
              Want a different verse, font or photo? Use the{' '}
              <Link to="/bible-verse-wallpaper-maker" className="text-brand hover:text-brand-light underline underline-offset-2">
                Bible verse wallpaper maker
              </Link>
              , or look through{' '}
              <Link
                to="/bible-verse-wallpaper-maker#wallpaper-gallery"
                className="text-brand hover:text-brand-light underline underline-offset-2"
              >
                the maker's gallery
              </Link>
              .
            </p>
          </header>

          {data.themes.map((theme, ti) => {
            const newItems = pages.filter((v) => v.theme === theme.id);
            const ownedItems = data.owned.filter((o) => o.theme === theme.id);
            return (
              <section key={theme.id} className="mt-12" aria-labelledby={`wp-${theme.id}`}>
                <h2 id={`wp-${theme.id}`} className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2">
                  {theme.title}
                </h2>
                <p className="text-white/70 mb-5">{theme.intro}</p>
                <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                  {newItems.map((v) => (
                    <li key={v.slug} className="min-w-0">
                      <Link to={`/wallpapers/${v.slug}`} className={`${cardClass} h-full`}>
                        <img
                          src={v.images[0].thumb}
                          alt={v.images[0].alt}
                          width={v.images[0].thumbWidth}
                          height={v.images[0].thumbHeight}
                          loading={ti === 0 ? 'eager' : 'lazy'}
                          decoding="async"
                          className="w-full h-auto block bg-surface-elevated"
                        />
                        <span className="block p-3">
                          <span className="block text-sm font-semibold text-white">{v.ref}</span>
                          <span className="block mt-1 text-xs text-white/65 leading-snug">{firstWords(v.text)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                  {ownedItems.map((o) => (
                    <li key={o.blog} className="min-w-0">
                      <Link to={`/blog/${o.blog}`} className={`${cardClass} h-full`}>
                        <img
                          src={o.thumb}
                          alt={o.alt}
                          width={o.thumbWidth}
                          height={o.thumbHeight}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-auto block bg-surface-elevated"
                        />
                        <span className="block p-3">
                          <span className="block text-sm font-semibold text-white">{o.label}</span>
                          <span className="block mt-1 text-xs text-white/65 leading-snug">{firstWords(o.text)}</span>
                          <span className="block mt-2 text-xs font-semibold text-brand">Read the guide</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}

          <AppNudge variant="install" placement="tool" campaign="web-maker" className="mt-14 max-w-3xl mx-auto">
            Keep the verse you chose on your iPhone lock screen, set by FaithWall.
          </AppNudge>

          <section className="prose prose-invert max-w-3xl mt-14">
            <h2>How to use these wallpapers</h2>
            <p>
              Open a verse page, choose a style and tap its download link. Save the image to your photos, open
              it, tap the Share button and choose Use as Wallpaper. The verse is placed in the middle of the
              image, below the area where the clock sits on an iPhone lock screen.
            </p>
            <p>
              Every verse here is the King James Version, which is in the public domain. The pictures are drawn
              by the same code as the wallpaper maker, so a verse you change there will look the same.
            </p>
          </section>
        </div>
      </main>

      <Footer />
      <StickyInstallBar kind="maker" />
    </div>
  );
}
