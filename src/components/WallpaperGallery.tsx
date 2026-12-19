import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Download, Pencil } from 'lucide-react';
import gallery from '../data/wallpaperGallery.json';
import { NS, en, fill, type MakerCopy } from './maker/copy';
import { useCopy, useLangSite } from '../i18n/LangContext';

/*
 * English page only for now (WallpaperMaker.tsx does not render it on translated pages): the images, their alt
 * texts and theme names in src/data/wallpaperGallery.json are English KJV. The section's own texts already come
 * from the language file (`gallery` in wallpaper-maker.json), so only the image data is missing for other languages.
 */
const SITE = 'https://faithwall.app';
const PAGE_URL = `${SITE}/bible-verse-wallpaper-maker`;

type GalleryCopy = MakerCopy['gallery'];

type Item = (typeof gallery)[number];

const THEMES = Array.from(new Set(gallery.map((g) => g.theme)));
const label = (theme: string) => theme.charAt(0).toUpperCase() + theme.slice(1);

function customizeHref(item: Item) {
  const params = new URLSearchParams({
    text: item.text,
    ref: item.ref,
    tr: item.translation,
    style: item.style,
    size: item.device === 'iphone' ? 'iphone' : 'desktop-4k',
  });
  return `/bible-verse-wallpaper-maker?${params.toString()}`;
}

function Tile({ item, copy }: { item: Item; copy: GalleryCopy }) {
  return (
    <figure className="min-w-0 flex flex-col rounded-2xl bg-surface-card border border-white/10 overflow-hidden">
      <img
        src={item.thumb}
        alt={item.alt}
        width={item.thumbWidth}
        height={item.thumbHeight}
        loading="lazy"
        decoding="async"
        className="w-full h-auto block bg-surface-elevated"
      />
      <figcaption className="p-3">
        <p className="text-sm font-semibold text-white">
          {item.ref} <span className="text-white/65 font-normal">{item.translation}</span>
        </p>
        <p className="text-xs text-white/65 mb-3">{label(item.theme)}</p>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={item.file}
            download
            className="inline-flex items-center justify-center gap-1 rounded-full bg-brand px-2 py-1.5 text-xs font-semibold text-surface hover:bg-brand-dark transition-colors"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {copy.download}
          </a>
          <a
            href={customizeHref(item)}
            rel="nofollow"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-surface-elevated px-2 py-1.5 text-xs font-semibold text-white/80 hover:text-white transition-colors"
          >
            <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            {copy.customize}
          </a>
        </div>
      </figcaption>
    </figure>
  );
}

export default function WallpaperGallery() {
  const [theme, setTheme] = useState<string>('all');
  const c = useCopy(NS, en).gallery;
  const bibleName = useLangSite().bible.name;
  const source = fill(c.source, { bibleName });

  const imageSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      '@id': `${PAGE_URL}#wallpaper-gallery`,
      name: c.heading,
      url: PAGE_URL,
      mainEntityOfPage: PAGE_URL,
      image: gallery.map((g) => ({
        '@type': 'ImageObject',
        contentUrl: `${SITE}${g.file}`,
        thumbnailUrl: `${SITE}${g.thumb}`,
        url: `${SITE}${g.file}`,
        name: fill(c.imageName, { reference: g.ref, translation: g.translation }),
        description: g.alt,
        caption: fill(c.imageCaption, { reference: g.ref, translation: g.translation, text: g.text }),
        encodingFormat: 'image/jpeg',
        width: g.width,
        height: g.height,
        inLanguage: 'en',
        creator: { '@type': 'Organization', name: 'FaithWall', url: SITE },
        creditText: 'FaithWall',
        copyrightNotice: source,
      })),
    }),
    [c, source]
  );

  const visible = gallery.filter((g) => theme === 'all' || g.theme === theme);
  const phones = visible.filter((g) => g.device === 'iphone');
  const desktops = visible.filter((g) => g.device !== 'iphone');

  const pill = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
      active ? 'bg-brand text-surface' : 'bg-surface-elevated text-white/60 hover:text-white'
    }`;

  return (
    <section className="mt-14" id="wallpaper-gallery" aria-labelledby="wg-heading">
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(imageSchema)}</script>
      </Helmet>
      <h2 id="wg-heading" className="text-2xl md:text-3xl font-black text-white mb-3">
        {c.heading}
      </h2>
      <p className="max-w-3xl text-white/75 leading-relaxed mb-3">{c.intro}</p>
      <p className="max-w-3xl text-white/75 leading-relaxed mb-6">
        Looking for one verse? The{' '}
        <Link to="/wallpapers" className="text-brand hover:text-brand-light underline underline-offset-2">
          Bible verse wallpaper library
        </Link>{' '}
        has a page for fifteen popular verses, each with three iPhone styles to download.
      </p>

      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label={c.filterLabel}>
        <button type="button" className={pill(theme === 'all')} aria-pressed={theme === 'all'} onClick={() => setTheme('all')}>
          {c.all}
        </button>
        {THEMES.map((t) => (
          <button key={t} type="button" className={pill(theme === t)} aria-pressed={theme === t} onClick={() => setTheme(t)}>
            {label(t)}
          </button>
        ))}
      </div>

      {phones.length > 0 && (
        <>
          <h3 className="text-lg font-bold text-white mb-3">{c.phones}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
            {phones.map((g) => (
              <Tile key={g.slug} item={g} copy={c} />
            ))}
          </div>
        </>
      )}
      {desktops.length > 0 && (
        <>
          <h3 className="text-lg font-bold text-white mb-3">{c.desktops}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {desktops.map((g) => (
              <Tile key={g.slug} item={g} copy={c} />
            ))}
          </div>
        </>
      )}
      <p className="mt-6 text-xs text-white/65">{source}</p>
    </section>
  );
}
