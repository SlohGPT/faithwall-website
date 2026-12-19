import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { Download, Pencil } from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import Breadcrumbs from '../components/Breadcrumbs';
import AppNudge from '../components/AppNudge';
import DeviceMockup from '../components/DeviceMockup';
import { useLockDate } from '../components/showcase/utils';
import NotFound from './NotFound';
import { SITE, bySlug, firstWords, makerHref, verseWallpapers as data } from '../lib/verseWallpapers';

const linkClass = 'text-brand hover:text-brand-light underline underline-offset-2';

export default function VerseWallpaper() {
  const { slug } = useParams();
  const verse = bySlug(slug);
  const dateLabel = useLockDate();
  if (!verse) return <NotFound />;

  const url = `${SITE}/wallpapers/${verse.slug}`;
  const title = `${verse.ref} Wallpaper for iPhone (${data.translation}) | FaithWall`;
  const desc = `${verse.ref} (${data.translation}) as an iPhone lock screen wallpaper in three styles: black, dark gradient and cream. Download the image or make your own.`;
  const og = `${SITE}${verse.og.file}`;
  const related = verse.related.map((s) => bySlug(s)).filter((v): v is NonNullable<typeof v> => Boolean(v));
  const guides = verse.owned
    .map((label) => data.owned.find((o) => o.label === label))
    .filter((o): o is NonNullable<typeof o> => Boolean(o));

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: 'Bible Verse Wallpapers', item: `${SITE}/wallpapers` },
      { '@type': 'ListItem', position: 3, name: verse.ref, item: url },
    ],
  };
  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: desc,
    url,
    inLanguage: 'en',
    primaryImageOfPage: { '@id': `${url}#image-${verse.images[0].style}` },
    image: verse.images.map((img) => ({
      '@type': 'ImageObject',
      '@id': `${url}#image-${img.style}`,
      contentUrl: `${SITE}${img.file}`,
      thumbnailUrl: `${SITE}${img.thumb}`,
      width: img.width,
      height: img.height,
      encodingFormat: 'image/jpeg',
      caption: `${verse.ref} (${data.translation}) iPhone lock screen wallpaper, ${img.label.toLowerCase()} style`,
      creditText: 'FaithWall',
    })),
  };

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={desc} />
        <meta property="og:image" content={og} />
        <meta property="og:image:width" content={String(verse.og.width)} />
        <meta property="og:image:height" content={String(verse.og.height)} />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={desc} />
        <meta name="twitter:image" content={og} />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs
              crumbs={[{ label: 'Home', to: '/' }, { label: 'Bible Verse Wallpapers', to: '/wallpapers' }, { label: verse.ref }]}
            />
          </div>

          <header className="mb-10 max-w-3xl">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Bible verse wallpaper</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {verse.ref} Wallpaper for iPhone ({data.translation})
            </h1>
            <blockquote className="mt-6 rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-surface-card to-surface-elevated border border-brand/30">
              <p className="text-white text-xl sm:text-2xl leading-relaxed font-serif italic">"{verse.text}"</p>
              <footer className="mt-3 text-brand font-semibold tracking-wide not-italic">
                {verse.ref} ({data.translation})
              </footer>
            </blockquote>
          </header>

          <section aria-labelledby="vw-download">
            <h2 id="vw-download" className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-3">
              Download {verse.ref} for your iPhone
            </h2>
            <p className="text-white/70 leading-relaxed mb-8 max-w-3xl">
              Black, dark gradient and cream, each {data.width} × {data.height} px.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6">
              {verse.images.map((img) => (
                <figure key={img.style} className="min-w-0 flex flex-col items-center">
                  <div className="w-full max-w-[220px]">
                    <DeviceMockup
                      device="iphone"
                      width={img.width}
                      height={img.height}
                      showUi
                      uiTone={img.tone === 'dark' ? 'dark' : 'light'}
                      dateLabel={dateLabel}
                      variant="showcase"
                    >
                      <img
                        src={img.thumb}
                        alt={img.alt}
                        width={img.thumbWidth}
                        height={img.thumbHeight}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    </DeviceMockup>
                  </div>
                  <figcaption className="mt-5 text-center">
                    <p className="text-sm font-semibold text-white">{img.label}</p>
                    <a
                      href={img.file}
                      download
                      className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-surface hover:bg-brand-dark transition-colors"
                    >
                      <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                      Download JPG
                    </a>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>

          <AppNudge variant="install" placement="tool" campaign="web-maker" className="mt-12 max-w-3xl mx-auto">
            Keep {verse.ref} on your lock screen, set by FaithWall.
          </AppNudge>

          <section className="prose prose-invert max-w-3xl mt-14">
            <h2>About {verse.ref}</h2>
            <p>{verse.note}</p>
          </section>

          <p className="mt-10 max-w-3xl text-white/75 leading-relaxed">
            <a href={makerHref(verse.text, verse.ref, data.translation)} className={linkClass}>
              <Pencil className="inline w-4 h-4 mr-1 -mt-0.5" aria-hidden="true" />
              Make {verse.ref} your own
            </a>{' '}
            in the wallpaper maker.
          </p>

          <section className="mt-14">
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5">More Bible verse wallpapers</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    to={`/wallpapers/${r.slug}`}
                    className="block h-full p-4 rounded-xl bg-surface-card border border-surface-border hover:border-brand/50 transition-colors"
                  >
                    <span className="block text-sm font-semibold text-white">{r.ref}</span>
                    <span className="block mt-1 text-xs text-white/65 leading-snug">{firstWords(r.text, 10)}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {guides.length > 0 && (
              <p className="mt-6 text-white/75 leading-relaxed">
                Related guide{guides.length > 1 ? 's' : ''}:{' '}
                {guides.map((g, i) => (
                  <span key={g.blog}>
                    {i > 0 && ' · '}
                    <Link to={`/blog/${g.blog}`} className={linkClass}>
                      {g.blogTitle}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <p className="mt-4 text-white/75 leading-relaxed">
              <Link to="/wallpapers" className={linkClass}>
                See all Bible verse wallpapers
              </Link>{' '}
              or{' '}
              <Link to="/bible-verse-wallpaper-maker" className={linkClass}>
                make your own
              </Link>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
      <StickyInstallBar kind="maker" />
    </div>
  );
}
