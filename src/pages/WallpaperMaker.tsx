import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Shuffle,
  Download,
  Share2,
  Check,
  ImagePlus,
  Upload,
  Lock,
  RotateCcw,
  Trash2,
  Sun,
  Moon,
  Smartphone,
  Monitor,
} from 'lucide-react';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import Breadcrumbs from '../components/Breadcrumbs';
import AppStoreButton from '../components/AppStoreButton';
import AppNudge from '../components/AppNudge';
import { useIsAndroid } from '../hooks/useIsAndroid';
import AuthorBio from '../components/AuthorBio';
import WallpaperGallery from '../components/WallpaperGallery';
import DeviceMockup, { type DeviceKind } from '../components/DeviceMockup';
import MiniPreview from '../components/MiniPreview';
import SectionIcon from '../components/visual-pages/SectionIcon';
import { MakerHeaderVisual } from '../components/visual-pages/MakerHeaderScene';
import { MakerIcons, MakerMakeSteps, MakerSetSteps } from '../components/visual-pages/MakerTextVisuals';
import { PhotoError, loadPhotoFile, type LoadedPhoto } from '../lib/photo';
import verses from '../data/randomVerses.json';
import { NS, en, fill } from '../components/maker/copy';
import { parts } from '../i18n/format';
import { SITE } from '../i18n/langs';
import { useAppStoreUrl, useCopy, useIsLocalized, useLang, useLangSite, usePagePath } from '../i18n/LangContext';
import { useRich } from '../i18n/Rich';
import {
  DEFAULT_SIZE,
  DEFAULT_STYLE,
  MAX_REF,
  MAX_TEXT,
  MAX_TRANSLATION,
  PHOTO_DEFAULTS,
  PHOTO_MAX_DIM,
  PHOTO_MAX_ZOOM,
  SIZE_PRESETS,
  STYLE_PRESETS,
  drawWallpaper,
  fontLoadSpecs,
  parsePrefill,
  photoCoverRect,
  photoTextStyle,
  referenceLine,
  styleForText,
  type PhotoBackground,
  type Position,
  type SizeId,
  type StyleId,
  type TextTone,
} from '../lib/wallpaper';

/*
 * Every text of this page comes from src/data/i18n/<lang>/wallpaper-maker.json through useCopy(NS, en): the English
 * file (src/components/maker/copy.ts) is the English page's text and gives the translated files their shape, a
 * translated page gets its own file from src/pages/Localized.tsx. The few English-only sentences left in this file
 * link to pages that exist in English only and sit behind `!localized`.
 *
 * CSS note: Tailwind builds the site CSS from the words in the source files, and that CSS is inlined in every page.
 * This file's prose used to hold the word shrink (now in the language file), which gave the CSS one small unused
 * class. The word stays in this comment so the CSS of every English page is byte-identical to before, also on
 * /random-bible-verse while its drop watch runs. Safe to delete once that watch is closed.
 */
/** The English page's URL. A translated page uses its own path from the route table (usePagePath). */
const PAGE_URL = 'https://faithwall.app/bible-verse-wallpaper-maker';

const PREVIEW_LONG_EDGE = 1400;

/** Typography choices offered when the background is the visitor's photo (labels: photo.letteringStyles). */
const PHOTO_LETTERING = ['black', 'sunrise', 'dark-gradient', 'bold-sans'] as const;

/** The translation field and ?tr= on translated pages: some Bible names are longer than the English limit of 16. */
const MAX_TRANSLATION_LOCAL = 32;

const LINK_CLASS = 'text-brand hover:text-brand-light underline underline-offset-2';

/** English page only: the date of the last substantive edit (depth pass, hub order 2026-12-19). */
const PAGE_UPDATED = { iso: '2026-12-19', label: 'December 19, 2026' };

/** English page only, after the translated FAQ: the other phrasings people ask. */
const ENGLISH_FAQ: { question: string; answer: ReactNode }[] = [
  {
    question: 'Is there an app to make Bible verse wallpapers?',
    answer:
      'Yes. This page makes one image in your browser, which you set by hand. FaithWall is an iPhone app where you pick the verse and it reaches your lock screen as a wallpaper applied by an Apple Shortcut, or in a widget that shows the verse you picked.',
  },
  {
    question: 'What is the best Bible verse wallpaper app for iPhone?',
    answer: (
      <>
        FaithWall is our app, so weigh that. It is built for the lock screen: you pick the verse, in 24 translations, and it
        applies it as your wallpaper through an Apple Shortcut. To compare it with other apps, see the{' '}
        <Link to="/best-bible-verse-lock-screen-apps" className={LINK_CLASS}>
          best Bible verse lock screen apps
        </Link>
        .
      </>
    ),
  },
];

type Verse = { text: string; reference: string; translation: string };

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface';
const fieldClass = `w-full rounded-xl bg-surface-card border border-surface-border focus:border-brand/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 text-white placeholder-white/30`;
const groupCard = 'rounded-3xl border border-surface-border bg-surface-card/60 p-5 sm:p-6 space-y-4';

/** True for light backgrounds such as cream paper and white, so the lock-screen UI turns dark. */
function isLightBackground(color: string) {
  const m = /^#([0-9a-f]{6})$/i.exec(color);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  return lum > 0.62;
}

function GroupHeading({ n, id, title }: { n: number; id: string; title: string }) {
  return (
    <p id={id} className="flex items-center gap-3 text-lg font-bold text-white">
      <span
        aria-hidden="true"
        className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-sm font-black text-surface"
      >
        {n}
      </span>
      {title}
    </p>
  );
}

function RangeField({
  id,
  label,
  min,
  max,
  step,
  value,
  display,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  display: string;
  disabled?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <div className={disabled ? 'opacity-40' : ''}>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <label htmlFor={id} className="font-semibold text-white">
          {label}
        </label>
        <span className="text-xs tabular-nums text-white/65">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        className={`h-2 w-full cursor-pointer rounded-full accent-[#D97B3B] disabled:cursor-not-allowed ${focusRing}`}
      />
    </div>
  );
}

function pickRandom(pool: Verse[], excludeRef: string) {
  if (pool.length <= 1) return pool[0];
  let next = pool[Math.floor(Math.random() * pool.length)];
  while (next.reference === excludeRef) {
    next = pool[Math.floor(Math.random() * pool.length)];
  }
  return next;
}

async function ensureFonts(styleId: StyleId, sample: string) {
  if (typeof document === 'undefined' || !document.fonts) return;
  const style = STYLE_PRESETS.find((s) => s.id === styleId) ?? STYLE_PRESETS[0];
  try {
    await Promise.all(
      fontLoadSpecs(style, sample).map(([font, text]) => document.fonts.load(font, text))
    );
    await document.fonts.ready;
  } catch {
    // A failed font load falls back to the next family in the stack; drawing still works.
  }
}

/** File-name part from a verse reference. Translated pages keep the letters of their own script. */
function slugify(value: string, anyScript = false) {
  return value
    .toLowerCase()
    .replace(anyScript ? /[^\p{L}\p{N}]+/gu : /[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

type ExportState = { url: string; filename: string; via: 'shared' | 'downloaded' } | null;

function FaithWallCta() {
  const isAndroid = useIsAndroid();
  const c = useCopy(NS, en).cta;
  const storeUrl = useAppStoreUrl();
  if (isAndroid) return null;
  return (
    <div
      data-install-card="tool"
      data-nosnippet
      className="my-10 p-8 rounded-3xl bg-gradient-to-br from-brand/20 to-brand-dark/10 border border-brand/30 text-center"
    >
      <h3 className="text-2xl md:text-3xl font-black text-white mb-3">{c.heading}</h3>
      <p className="text-white/80 mb-4 max-w-2xl mx-auto">{c.text}</p>
      <p className="text-white/70 mb-6 max-w-2xl mx-auto text-sm">{c.backgrounds}</p>
      <div className="flex justify-center">
        <AppStoreButton size="cta" href={storeUrl('web-maker')} theme="light" />
      </div>
    </div>
  );
}

export default function WallpaperMaker() {
  const c = useCopy(NS, en);
  const lang = useLang();
  const site = useLangSite();
  const localized = useIsLocalized();
  const pathOf = usePagePath();
  const rich = useRich(LINK_CLASS);
  // The page's own URL: the route table's path on a translated page, the fixed English URL otherwise.
  const localPath = pathOf('wallpaper-maker');
  const pageUrl = localPath ? `${SITE}${localPath}` : PAGE_URL;
  const homePath = localized ? pathOf('home') : '/';
  /** Short name of this language's Bible ("KJV" in English): the label of every verse the page offers. */
  const bibleLabel = site.bible.label;
  /** Text with this language's Bible names in {bibleName} / {bibleLabel}, plus the given values. */
  const t = (template: string, vars: Record<string, string | number> = {}) =>
    fill(template, { bibleName: site.bible.name, bibleLabel, ...vars });
  const maxTranslation = localized ? MAX_TRANSLATION_LOCAL : MAX_TRANSLATION;

  // The verse the page opens with and the quick picks come from the language file (filled from that language's Bible).
  const quickPicks = useMemo<Verse[]>(
    () => c.quickVerses.map((v) => ({ text: v.text, reference: v.ref, translation: bibleLabel })),
    [c, bibleLabel]
  );
  // Random verse: the 100 KJV verses on the English page, the language file's quickVerses + moreVerses on a translated page.
  const randomPool = useMemo<Verse[]>(
    () =>
      localized
        ? [...quickPicks, ...c.moreVerses.map((v) => ({ text: v.text, reference: v.ref, translation: bibleLabel }))]
        : verses,
    [localized, quickPicks, c, bibleLabel]
  );
  const defaultVerse = quickPicks[0];
  // Style ids a language does not offer (empty in English), e.g. the italic lettering for Chinese and Korean.
  const hiddenStyles = (c.background.$hiddenStyles ?? []) as string[];
  const hiddenLettering = (c.photo.$hiddenLettering ?? []) as string[];

  // Deterministic defaults so the server HTML and the first client render match.
  // Prefill from the URL and anything random happen only after mount or on click.
  const [text, setText] = useState(defaultVerse.text);
  const [reference, setReference] = useState(defaultVerse.reference);
  const [translation, setTranslation] = useState(defaultVerse.translation);
  const [styleId, setStyleId] = useState<StyleId>(DEFAULT_STYLE);
  const [sizeId, setSizeId] = useState<SizeId>(DEFAULT_SIZE);
  const [position, setPosition] = useState<Position>('middle');
  const [showGuide, setShowGuide] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [exported, setExported] = useState<ExportState>(null);

  // "Your photo" background. The decoded photo lives only in this component's memory.
  const [bgMode, setBgMode] = useState<'style' | 'photo'>('style');
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [photoLoading, setPhotoLoading] = useState(false);
  const [zoom, setZoom] = useState<number>(PHOTO_DEFAULTS.zoom);
  const [focusX, setFocusX] = useState<number>(PHOTO_DEFAULTS.focusX);
  const [focusY, setFocusY] = useState<number>(PHOTO_DEFAULTS.focusY);
  const [dim, setDim] = useState<number>(PHOTO_DEFAULTS.dim);
  const [blur, setBlur] = useState<number>(PHOTO_DEFAULTS.blur);
  const [tone, setTone] = useState<TextTone>(PHOTO_DEFAULTS.textTone);
  const [photoTypeId, setPhotoTypeId] = useState<StyleId>('black');
  const [pickRequest, setPickRequest] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [dateLabel, setDateLabel] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dragRef = useRef<{ x: number; y: number; fx: number; fy: number; id: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const makerAreaRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLElement | null>(null);
  const exportUrlRef = useRef<string | null>(null);

  const size = SIZE_PRESETS.find((s) => s.id === sizeId) ?? SIZE_PRESETS[0];
  const photoMode = bgMode === 'photo';
  const activeStyleId = photoMode ? photoTypeId : styleId;
  const baseStyle = STYLE_PRESETS.find((s) => s.id === activeStyleId) ?? STYLE_PRESETS[0];
  // Photo mode before a photo is chosen: show the lettering on a neutral dark backdrop.
  const style = useMemo(
    () =>
      photoMode && !photo
        ? photoTextStyle({ ...baseStyle, background: ['#101016'] }, 'light')
        : baseStyle,
    [photoMode, photo, baseStyle]
  );
  const photoBg = useMemo<PhotoBackground | undefined>(
    () =>
      photoMode && photo
        ? { image: photo.image, zoom, focusX, focusY, dim, blur, textTone: tone }
        : undefined,
    [photoMode, photo, zoom, focusX, focusY, dim, blur, tone]
  );
  // Keeps sliders and dragging smooth: the canvas redraws a beat behind the controls.
  const deferredPhotoBg = useDeferredValue(photoBg);
  const deviceKind: DeviceKind = size.id === 'desktop-4k' ? 'desktop' : size.id === 'android' ? 'android' : 'iphone';
  const uiTone: 'light' | 'dark' = photoMode
    ? photoBg
      ? tone === 'dark'
        ? 'dark'
        : 'light'
      : 'light'
    : isLightBackground(style.background[0])
      ? 'dark'
      : 'light';
  const photoRect = photo
    ? photoCoverRect(photo.width, photo.height, size.width, size.height, zoom, focusX, focusY)
    : null;
  const canMoveX = !!photoRect && photoRect.width - size.width > 1;
  const canMoveY = !!photoRect && photoRect.height - size.height > 1;
  const canDrag = !!photoBg && (canMoveX || canMoveY);
  const refText = referenceLine(reference, translation);
  const hasText = text.trim().length > 0;

  // Read ?text=&ref=&tr= once after mount. All three are optional plain text.
  useEffect(() => {
    const p = parsePrefill(window.location.search, maxTranslation);
    if (p.style) setStyleId(p.style);
    if (p.size) setSizeId(p.size);
    if (p.hasText || p.ref) {
      setText(p.text);
      setReference(p.ref);
      // Never leave the default "KJV" label on a verse that arrived without one.
      setTranslation(p.hasTr ? p.tr : p.hasText ? '' : bibleLabel);
    } else if (p.hasTr) {
      setTranslation(p.tr);
    }
    // Once after mount: the language of a page never changes while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The lock-screen mockup shows the visitor's own date. Client-only, so the prerendered HTML stays static.
  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString(localized ? lang.htmlLang : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })
    );
  }, [localized, lang.htmlLang]);

  // Open the file chooser when the "Your photo" chip is picked with no photo yet.
  useEffect(() => {
    if (pickRequest > 0) fileInputRef.current?.click();
  }, [pickRequest]);

  // Live preview: draw at reduced resolution (same layout, scaled).
  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    (async () => {
      await ensureFonts(activeStyleId, text + refText);
      if (cancelled) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const scale = Math.min(1, PREVIEW_LONG_EDGE / Math.max(size.width, size.height));
      canvas.width = Math.round(size.width * scale);
      canvas.height = Math.round(size.height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawWallpaper(ctx, { text, reference: refText, size, style, position, photo: deferredPhotoBg });
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [text, refText, size, style, activeStyleId, position, deferredPhotoBg]);

  // Release the last exported object URL when it is replaced or on unmount.
  useEffect(() => {
    return () => {
      if (exportUrlRef.current) revokeObjectUrl(exportUrlRef.current);
    };
  }, []);

  function applyVerse(v: Verse) {
    setText(v.text);
    setReference(v.reference);
    setTranslation(v.translation);
    setExported(null);
    setStatus('');
  }

  const renderFullSize = useCallback(async (): Promise<Blob | null> => {
    if (typeof document === 'undefined') return null;
    await ensureFonts(activeStyleId, text + refText);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    drawWallpaper(ctx, { text, reference: refText, size, style, position, photo: photoBg });
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  }, [activeStyleId, text, refText, size, style, position, photoBg]);

  async function handlePhotoFile(file: File) {
    setPhotoError('');
    setPhotoLoading(true);
    try {
      const loaded = await loadPhotoFile(file);
      setPhoto(loaded);
      setBgMode('photo');
      resetPhotoAdjustments();
      setExported(null);
    } catch (err) {
      // loadPhotoFile's own errors carry a code and are shown in the page's language.
      if (err instanceof PhotoError) setPhotoError(c.photo.errors[err.code]);
      else setPhotoError(err instanceof Error && !localized ? err.message : c.photo.errors.generic);
    } finally {
      setPhotoLoading(false);
    }
  }

  function resetPhotoAdjustments() {
    setZoom(PHOTO_DEFAULTS.zoom);
    setFocusX(PHOTO_DEFAULTS.focusX);
    setFocusY(PHOTO_DEFAULTS.focusY);
    setDim(PHOTO_DEFAULTS.dim);
    setBlur(PHOTO_DEFAULTS.blur);
    setTone(PHOTO_DEFAULTS.textTone);
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoError('');
    setExported(null);
  }

  // Drag the preview to move the photo. Sliders do the same for keyboard and assistive tech users.
  function handleDragStart(e: React.PointerEvent<HTMLDivElement>) {
    if (!canDrag || e.button > 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { x: e.clientX, y: e.clientY, fx: focusX, fy: focusY, id: e.pointerId };
    setDragging(true);
  }
  function handleDragMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !photoRect) return;
    const box = e.currentTarget.getBoundingClientRect();
    const toCanvas = size.width / box.width;
    const slackX = size.width - photoRect.width; // zero or negative
    const slackY = size.height - photoRect.height;
    if (slackX < -1) setFocusX(Math.min(1, Math.max(0, d.fx + ((e.clientX - d.x) * toCanvas) / slackX)));
    if (slackY < -1) setFocusY(Math.min(1, Math.max(0, d.fy + ((e.clientY - d.y) * toCanvas) / slackY)));
  }
  function handleDragEnd(e: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === e.pointerId) {
      dragRef.current = null;
      setDragging(false);
    }
  }

  function triggerDownload(url: string, filename: string) {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleExport(mode: 'share' | 'download') {
    if (!hasText || busy) return;
    setBusy(true);
    setStatus(c.download.status.rendering);
    try {
      const blob = await renderFullSize();
      if (!blob) {
        setStatus(c.download.status.failed);
        return;
      }
      const filename = `${c.download.filePrefix}-${slugify(reference, localized) || c.download.fileFallback}-${size.id}.png`;
      const file = new File([blob], filename, { type: 'image/png' });

      if (exportUrlRef.current) revokeObjectUrl(exportUrlRef.current);
      const url = createObjectUrl(blob);
      exportUrlRef.current = url;

      let via: 'shared' | 'downloaded' = 'downloaded';
      const canShareFile =
        mode === 'share' &&
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] });

      if (canShareFile) {
        try {
          await navigator.share({ files: [file], title: c.download.shareTitle });
          via = 'shared';
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            setStatus(c.download.status.shareCancelled);
            setExported({ url, filename, via: 'downloaded' });
            return;
          }
          // Share sheet refused (for example the tap was too long ago): download instead.
          triggerDownload(url, filename);
        }
      } else {
        triggerDownload(url, filename);
      }

      setExported({ url, filename, via });
      setStatus(via === 'shared' ? c.download.status.shared : c.download.status.downloaded);
    } finally {
      setBusy(false);
    }
  }

  const breadcrumbSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      // A translated page lists its own home page, and only while that page is published in the language.
      itemListElement: [
        ...(homePath ? [{ name: c.breadcrumbs.home, item: localized ? `${SITE}${homePath}` : 'https://faithwall.app/' }] : []),
        { name: c.breadcrumbs.page, item: pageUrl },
      ].map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, name: crumb.name, item: crumb.item })),
    }),
    [c, homePath, localized, pageUrl]
  );

  const appSchema = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: c.schema.name,
      url: pageUrl,
      description: c.meta.description,
      applicationCategory: 'DesignApplication',
      operatingSystem: 'Web',
      browserRequirements: c.schema.browserRequirements,
      inLanguage: lang.htmlLang,
      ...(localized ? {} : { dateModified: PAGE_UPDATED.iso }),
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      featureList: c.schema.featureList,
      author: {
        '@type': 'Person',
        name: 'Karol Billik',
        url: 'https://faithwall.app/about/karol-billik',
        jobTitle: c.schema.authorJobTitle,
        worksFor: { '@type': 'Organization', name: 'FaithWall' },
      },
      publisher: {
        '@type': 'Organization',
        name: 'FaithWall',
        logo: { '@type': 'ImageObject', url: 'https://faithwall.app/icon-app-512.png' },
      },
    }),
    [c, pageUrl, lang.htmlLang, localized]
  );

  const pill = (active: boolean) =>
    `px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${focusRing} ${
      active ? 'bg-brand text-surface' : 'bg-surface-elevated text-white/60 hover:text-white'
    }`;

  // Phones: as wide as the viewport height allows so the sticky preview never runs off-screen.
  const previewWidthClass = size.phone
    ? 'w-[min(15rem,78vw)] lg:w-[clamp(13rem,calc((100svh_-_11rem)/2.2),20rem)]'
    : 'w-full max-w-xl';

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{c.meta.title}</title>
        <meta name="description" content={c.meta.description} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={c.meta.title} />
        <meta property="og:description" content={c.meta.description} />
        <meta property="og:image" content="https://faithwall.app/og-card.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:title" content={c.meta.title} />
        <meta name="twitter:description" content={c.meta.description} />
        <meta name="twitter:image" content="https://faithwall.app/og-card.jpg" />
        <script type="application/ld+json">{JSON.stringify(appSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>
      <Navigation />

      <main className="container-main overflow-visible overflow-x-clip pt-28 md:pt-32 pb-20">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs
              crumbs={[
                ...(homePath ? [{ label: c.breadcrumbs.home, to: homePath }] : []),
                { label: c.breadcrumbs.page },
              ]}
            />
          </div>

          <header className="mb-10 max-w-3xl">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">{c.hero.eyebrow}</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {c.hero.title}
            </h1>
            {!localized && (
              <>
                <p className="mt-3 text-sm text-white/65">Last updated {PAGE_UPDATED.label}</p>
                <p className="mt-5 text-lg text-white/80 leading-relaxed">
                  To put your own Bible verse on your iPhone wallpaper, make the image with the maker below and set it from
                  Photos in four steps. FaithWall, an iPhone app, does the same from a verse you pick, in 24 translations, by
                  launching an Apple Shortcut that applies it as your lock screen wallpaper.
                </p>
                <h2 className="mt-6 text-2xl md:text-3xl font-bold text-white tracking-tight mb-4">
                  How do I put my favorite Bible verse as my iPhone wallpaper?
                </h2>
                <ol className="list-decimal pl-6 space-y-2 text-white/75 leading-relaxed">
                  <li>Type your verse and its reference in the maker below, or tap Random verse.</li>
                  <li>Pick a style and leave the size on iPhone, so the text stays clear of the clock.</li>
                  <li>Tap Save or share image, then choose Save Image to put it in Photos.</li>
                  <li>In Photos, open the image, tap Share, then Use as Wallpaper.</li>
                </ol>
                <p className="mt-4 text-white/75 leading-relaxed">
                  Prefer an app? In FaithWall you pick your verse by book, chapter and verse or by search, and the app launches
                  the Apple Shortcut that applies it as your lock screen wallpaper. It stays until you pick another verse. The
                  app needs iOS 15.0 or later, and its lock screen widget needs iOS 16.0 or later.
                </p>
              </>
            )}
            <p className="mt-5 text-lg text-white/70 leading-relaxed">{c.hero.intro}</p>
          </header>

          <div
            ref={makerAreaRef}
            className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-8 lg:gap-12 items-start"
          >
            {/* Preview */}
            <div className="lg:sticky lg:top-24 self-start">
              <div ref={previewRef} className={`mx-auto ${previewWidthClass}`}>
                <DeviceMockup
                  device={deviceKind}
                  width={size.width}
                  height={size.height}
                  showUi={showGuide}
                  uiTone={uiTone}
                  dateLabel={dateLabel}
                  screenProps={{
                    onPointerDown: handleDragStart,
                    onPointerMove: handleDragMove,
                    onPointerUp: handleDragEnd,
                    onPointerCancel: handleDragEnd,
                  }}
                  screenStyle={
                    canDrag ? { cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' } : undefined
                  }
                >
                  {/* Static placeholder: this is what the prerendered HTML shows until the canvas draws. */}
                  {!ready && (
                    <div
                      className="absolute inset-x-0 flex items-center justify-center px-[9%] text-center"
                      style={{ top: '35%', bottom: '12%' }}
                    >
                      <div>
                        <p className="text-white font-serif text-base sm:text-lg leading-snug">{text}</p>
                        <p className="mt-3 text-white/60 text-xs">{refText}</p>
                      </div>
                    </div>
                  )}
                  <canvas
                    ref={canvasRef}
                    role="img"
                    aria-label={fill(c.preview.canvasLabel, { text, reference: refText })}
                    className={`absolute inset-0 w-full h-full ${ready ? '' : 'opacity-0'}`}
                  />
                </DeviceMockup>
              </div>
              <p className="mt-4 text-center text-xs text-white/65">
                {/* English keeps the exact text pieces it had before the text moved to the language file. */}
                {localized
                  ? fill(showGuide ? c.preview.captionWithFrame : c.preview.caption, { width: size.width, height: size.height })
                  : [
                      ...parts(c.preview.caption, { width: size.width, height: size.height }),
                      showGuide ? c.preview.captionWithFrame.slice(c.preview.caption.length) : '',
                    ]}
              </p>
              {canDrag && <p className="mt-1 text-center text-xs text-brand-light">{c.preview.dragHint}</p>}
              <label className="mt-3 flex items-center justify-center gap-2 text-sm text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGuide}
                  onChange={(e) => setShowGuide(e.target.checked)}
                  className={`accent-[#D97B3B] w-4 h-4 rounded ${focusRing}`}
                />
                {size.phone ? c.preview.guidePhone : c.preview.guideDesktop}
              </label>
            </div>

            {/* Controls */}
            <div className="space-y-5 min-w-0">
              {/* 1. Verse */}
              <section aria-labelledby="wm-step-verse" className={groupCard}>
                <GroupHeading n={1} id="wm-step-verse" title={c.verse.heading} />
                <div>
                  <label htmlFor="wm-text" className="block text-sm font-semibold text-white mb-2">
                    {c.verse.textLabel}
                  </label>
                  <textarea
                    id="wm-text"
                    value={text}
                    maxLength={MAX_TEXT}
                    rows={4}
                    onChange={(e) => {
                      setText(e.target.value);
                      setExported(null);
                    }}
                    className={`${fieldClass} px-4 py-3 leading-relaxed`}
                    placeholder={c.verse.textPlaceholder}
                  />
                  <div className="mt-1 text-right text-xs text-white/65">
                    {text.length}/{MAX_TEXT}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label htmlFor="wm-ref" className="block text-sm font-semibold text-white mb-2">
                      {c.verse.referenceLabel}
                    </label>
                    <input
                      id="wm-ref"
                      type="text"
                      value={reference}
                      maxLength={MAX_REF}
                      onChange={(e) => setReference(e.target.value)}
                      className={`${fieldClass} px-4 py-2.5`}
                      placeholder={defaultVerse.reference}
                    />
                  </div>
                  <div>
                    <label htmlFor="wm-tr" className="block text-sm font-semibold text-white mb-2">
                      {c.verse.translationLabel}
                    </label>
                    <input
                      id="wm-tr"
                      type="text"
                      value={translation}
                      maxLength={maxTranslation}
                      onChange={(e) => setTranslation(e.target.value)}
                      className={`${fieldClass} px-4 py-2.5`}
                      placeholder={bibleLabel}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => applyVerse(pickRandom(randomPool, reference))}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-surface-elevated text-white text-sm font-semibold border border-surface-border hover:border-brand/50 transition-colors ${focusRing}`}
                    >
                      <Shuffle className="w-4 h-4" aria-hidden="true" />
                      {c.verse.random}
                    </button>
                    {quickPicks.map((v) => (
                      <button
                        key={v.reference}
                        type="button"
                        onClick={() => applyVerse(v)}
                        aria-pressed={reference === v.reference && text === v.text}
                        className={pill(reference === v.reference && text === v.text)}
                      >
                        {v.reference}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-white/65">{t(c.verse.source)}</p>
                  {/* The line a Bible's licence asks for (site.json `bible.credit`); the KJV has none. */}
                  {site.bible.credit ? <p className="mt-1 text-xs text-white/65">{site.bible.credit}</p> : null}
                </div>
              </section>

              {/* 2. Background */}
              <section aria-labelledby="wm-step-bg" className={groupCard}>
                <GroupHeading n={2} id="wm-step-bg" title={c.background.heading} />
                <fieldset>
                  <legend className="sr-only">{c.background.legend}</legend>
                  <div className="grid grid-cols-4 gap-2.5">
                    {STYLE_PRESETS.filter((s) => !hiddenStyles.includes(s.id)).map((s) => {
                      const active = bgMode === 'style' && styleId === s.id;
                      // The sample letters in the fonts the canvas will use for this script (Latin: the preset itself).
                      const shown = styleForText(s, c.background.sample);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setStyleId(s.id);
                            setBgMode('style');
                          }}
                          aria-pressed={active}
                          className={`group rounded-2xl p-1.5 text-center transition-colors ${focusRing} ${
                            active ? 'bg-brand/15 ring-2 ring-brand' : 'hover:bg-white/5'
                          }`}
                        >
                          <span
                            className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl border border-white/10"
                            style={{ background: s.swatch }}
                          >
                            <span
                              aria-hidden="true"
                              style={{
                                color: s.textColor,
                                fontFamily: shown.family,
                                fontStyle: shown.italic ? 'italic' : 'normal',
                                fontWeight: s.weight,
                                fontSize: '1.35rem',
                                textShadow: s.shadow ? `0 1px 6px ${s.shadow}` : undefined,
                              }}
                            >
                              {c.background.sample}
                            </span>
                            {active && (
                              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                                <Check className="h-3 w-3" aria-hidden="true" />
                              </span>
                            )}
                          </span>
                          <span
                            className={`mt-1.5 block text-[11px] leading-tight ${
                              active ? 'text-white font-semibold' : 'text-white/55'
                            }`}
                          >
                            {c.background.styles[s.id]}
                          </span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => {
                        setBgMode('photo');
                        if (!photo) setPickRequest((n) => n + 1);
                      }}
                      aria-pressed={bgMode === 'photo'}
                      aria-label={c.background.yourPhoto}
                      className={`group rounded-2xl p-1.5 text-center transition-colors ${focusRing} ${
                        bgMode === 'photo' ? 'bg-brand/15 ring-2 ring-brand' : 'hover:bg-white/5'
                      }`}
                    >
                      <span className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-xl border border-dashed border-brand/60 bg-gradient-to-br from-brand/25 via-surface-elevated to-surface-card text-brand-light">
                        <ImagePlus className="h-6 w-6" aria-hidden="true" />
                        {bgMode === 'photo' && (
                          <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <span
                        className={`mt-1.5 block text-[11px] leading-tight ${
                          bgMode === 'photo' ? 'text-white font-semibold' : 'text-white/55'
                        }`}
                      >
                        {c.background.yourPhoto}
                      </span>
                    </button>
                  </div>
                </fieldset>

                {bgMode === 'photo' && (
                  <div className="space-y-4 rounded-2xl border border-surface-border bg-surface-elevated/60 p-4">
                    <div>
                      <input
                        ref={fileInputRef}
                        id="wm-photo"
                        type="file"
                        accept="image/*"
                        className="peer sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void handlePhotoFile(f);
                          e.target.value = '';
                        }}
                      />
                      <label
                        htmlFor="wm-photo"
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const f = e.dataTransfer.files?.[0];
                          if (f) void handlePhotoFile(f);
                        }}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-brand/50 bg-brand/5 px-4 py-3 text-sm text-white transition-colors hover:bg-brand/10 peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface"
                      >
                        <Upload className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            {photoLoading ? c.photo.opening : photo ? c.photo.chooseOther : c.photo.choose}
                          </span>
                          <span className="block truncate text-xs text-white/65">
                            {photo ? photo.name : c.photo.formats}
                          </span>
                        </span>
                      </label>
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-white/60">
                        <Lock className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                        {c.photo.privacy}
                      </p>
                      {photoError && (
                        <p role="alert" className="mt-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-300">
                          {photoError}
                        </p>
                      )}
                    </div>

                    {photo && (
                      <>
                        <RangeField
                          id="wm-zoom"
                          label={c.photo.zoom}
                          min={1}
                          max={PHOTO_MAX_ZOOM}
                          step={0.01}
                          value={zoom}
                          display={`${Math.round(zoom * 100)}%`}
                          onChange={setZoom}
                        />
                        <div className="grid gap-4 sm:grid-cols-2">
                          <RangeField
                            id="wm-fx"
                            label={c.photo.leftRight}
                            min={0}
                            max={1}
                            step={0.01}
                            value={focusX}
                            display={`${Math.round(focusX * 100)}%`}
                            disabled={!canMoveX}
                            onChange={setFocusX}
                          />
                          <RangeField
                            id="wm-fy"
                            label={c.photo.upDown}
                            min={0}
                            max={1}
                            step={0.01}
                            value={focusY}
                            display={`${Math.round(focusY * 100)}%`}
                            disabled={!canMoveY}
                            onChange={setFocusY}
                          />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <RangeField
                            id="wm-dim"
                            label={tone === 'light' ? c.photo.darken : c.photo.lighten}
                            min={0}
                            max={PHOTO_MAX_DIM}
                            step={0.01}
                            value={dim}
                            display={`${Math.round((dim / PHOTO_MAX_DIM) * 100)}%`}
                            onChange={setDim}
                          />
                          <RangeField
                            id="wm-blur"
                            label={c.photo.blur}
                            min={0}
                            max={1}
                            step={0.01}
                            value={blur}
                            display={`${Math.round(blur * 100)}%`}
                            onChange={setBlur}
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                          <fieldset>
                            <legend className="text-sm font-semibold text-white mb-2">{c.photo.textColour}</legend>
                            <div className="flex gap-2">
                              {(
                                [
                                  ['light', c.photo.toneLight, Sun],
                                  ['dark', c.photo.toneDark, Moon],
                                ] as const
                              ).map(([id, label, Icon]) => (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() => setTone(id)}
                                  aria-pressed={tone === id}
                                  className={`${pill(tone === id)} inline-flex items-center gap-1.5`}
                                >
                                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                  {label}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                          <fieldset>
                            <legend className="text-sm font-semibold text-white mb-2">{c.photo.lettering}</legend>
                            <div className="flex flex-wrap gap-2">
                              {PHOTO_LETTERING.filter((id) => !hiddenLettering.includes(id)).map((id) => (
                                <button
                                  key={id}
                                  type="button"
                                  onClick={() => setPhotoTypeId(id)}
                                  aria-pressed={photoTypeId === id}
                                  className={pill(photoTypeId === id)}
                                >
                                  {c.photo.letteringStyles[id]}
                                </button>
                              ))}
                            </div>
                          </fieldset>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={resetPhotoAdjustments}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-card text-xs font-semibold text-white/70 hover:text-white ${focusRing}`}
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            {c.photo.reset}
                          </button>
                          <button
                            type="button"
                            onClick={removePhoto}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-card text-xs font-semibold text-white/70 hover:text-white ${focusRing}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            {c.photo.remove}
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </section>

              {/* 3. Size */}
              <section aria-labelledby="wm-step-size" className={groupCard}>
                <GroupHeading n={3} id="wm-step-size" title={c.size.heading} />
                <fieldset>
                  <legend className="sr-only">{c.size.legend}</legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SIZE_PRESETS.map((s) => {
                      const active = sizeId === s.id;
                      const Icon = s.phone ? Smartphone : Monitor;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            setSizeId(s.id);
                            setExported(null);
                          }}
                          aria-pressed={active}
                          className={`flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition-colors ${focusRing} ${
                            active
                              ? 'border-brand bg-brand/15 text-white'
                              : 'border-surface-border bg-surface-elevated text-white/70 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <Icon className={`h-5 w-5 shrink-0 ${active ? 'text-brand' : 'text-white/40'}`} aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold leading-tight">{c.size.sizes[s.id]}</span>
                            <span className="block text-xs opacity-75">
                              {s.width}×{s.height}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-semibold text-white mb-2">{c.size.positionLegend}</legend>
                  <div className="flex gap-2">
                    {(['middle', 'lower'] as Position[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPosition(p)}
                        aria-pressed={position === p}
                        className={`${pill(position === p)} capitalize`}
                      >
                        {c.size.positions[p]}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </section>

              {/* 4. Download */}
              <section
                ref={downloadRef}
                aria-labelledby="wm-step-download"
                className={`${groupCard} border-brand/30 bg-gradient-to-br from-brand/10 to-surface-card/60`}
              >
                <GroupHeading n={4} id="wm-step-download" title={c.download.heading} />
                <button
                  type="button"
                  onClick={() => handleExport('download')}
                  disabled={!hasText || busy}
                  className={`inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-brand px-8 py-4 text-lg font-black text-surface shadow-lg shadow-brand/25 transition-colors hover:bg-brand-light disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                >
                  <Download className="w-5 h-5" aria-hidden="true" />
                  {busy ? c.download.busy : c.download.button}
                </button>
                <p className="-mt-1 text-center text-xs text-white/65">
                  {parts(c.download.facts, { width: size.width, height: size.height })}
                </p>
                <button
                  type="button"
                  onClick={() => handleExport('share')}
                  disabled={!hasText || busy}
                  className={`inline-flex w-full items-center justify-center gap-2 rounded-xl border border-surface-border bg-surface-elevated px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-brand/50 disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  {c.download.share}
                </button>
                <p className="min-h-[1.25rem] text-sm text-white/60" role="status" aria-live="polite">
                  {status}
                </p>
                {exported && (
                  <AppNudge variant="install" placement="tool" campaign="web-maker" confirmation={c.download.saved} />
                )}
              </section>
            </div>
          </div>

          {exported && (
            <section
              className="mt-10 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-surface-card to-surface-elevated border-2 border-brand/30"
              aria-labelledby="wm-next"
            >
              <h2 id="wm-next" className="flex items-center gap-2 text-2xl font-bold text-white mb-4">
                <Check className="w-6 h-6 text-brand" aria-hidden="true" />
                {c.next.heading}
              </h2>
              <div className="grid md:grid-cols-3 gap-6 text-sm text-white/75 leading-relaxed">
                {[c.next.iphone, c.next.android, c.next.desktop].map((device, i) => (
                  <div key={i}>
                    <p className="font-bold text-white mb-2">{device.title}</p>
                    <ol className="list-decimal pl-5 space-y-1">
                      {device.steps.map((step, n) => (
                        <li key={n}>{step}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-xs text-white/65">
                {c.next.again}{' '}
                <a
                  href={exported.url}
                  download={exported.filename}
                  className="text-brand hover:text-brand-light underline underline-offset-2"
                >
                  {fill(c.next.downloadFile, { filename: exported.filename })}
                </a>
              </p>
            </section>
          )}

          <p className="mt-10 max-w-3xl text-lg text-white/80 leading-relaxed">
            <strong className="text-white">{c.quickAnswer.label}</strong>
            {` ${c.quickAnswer.text}`}
          </p>

          {/* Ready-made images of English KJV verses with English alt text: English page only for now. */}
          {!localized && <WallpaperGallery />}

          <div className="max-w-3xl mt-14 space-y-12">
            <MakerHeaderVisual />
            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.make} />
                {c.guide.make.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.make.intro}</p>
              <MakerMakeSteps labels={c.guide.make.diagram} />
              <ol className="list-decimal pl-6 space-y-2 text-white/75 leading-relaxed">
                {c.guide.make.steps.map((step, n) => (
                  <li key={n}>{step}</li>
                ))}
              </ol>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.size} />
                {c.guide.size.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.size.paragraphs[0]}</p>
              <p className="text-white/75 leading-relaxed">{c.guide.size.paragraphs[1]}</p>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.zones} />
                {c.guide.zones.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.zones.paragraphs[0]}</p>
              <p className="text-white/75 leading-relaxed">{c.guide.zones.paragraphs[1]}</p>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.set} />
                {c.guide.set.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.set.intro}</p>
              <MakerSetSteps labels={c.guide.set.diagram} />
              <p className="text-white/75 leading-relaxed">
                {/* English only: the walkthrough is an English blog post. One text piece, as before the move. */}
                {localized ? (
                  c.guide.set.homeScreen
                ) : (
                  <>
                    {`${c.guide.set.homeScreen} A fuller walkthrough, including the free ways to find verse images, is in our guide to a`}{' '}
                    <Link to="/blog/scripture-wallpaper-for-iphone-free" className={LINK_CLASS}>
                      scripture wallpaper for iPhone
                    </Link>
                    .
                  </>
                )}
              </p>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.desktop} />
                {c.guide.desktop.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.desktop.text}</p>
            </section>

            <section>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.daily} />
                {c.guide.daily.heading}
              </h2>
              <p className="text-white/80 leading-relaxed mb-4">{c.guide.daily.paragraphs[0]}</p>
              <p className="text-white/75 leading-relaxed mb-4">{c.guide.daily.paragraphs[1]}</p>
              {localized ? (
                // Links only to pages of this language; a page that is not published here stays plain text.
                <p className="text-white/75 leading-relaxed">{rich(c.guide.daily.more)}</p>
              ) : (
                // English only: one of the three links is the comparison page, which exists in English only.
                <p className="text-white/75 leading-relaxed">
                  Want to compare options first? See the{' '}
                  <Link to="/best-bible-verse-lock-screen-apps" className={LINK_CLASS}>
                    best Bible verse lock screen apps
                  </Link>
                  , the{' '}
                  <Link to="/daily-scripture-lock-screen" className={LINK_CLASS}>
                    daily Scripture lock screen guide
                  </Link>
                  , or the{' '}
                  <Link to="/random-bible-verse" className={LINK_CLASS}>
                    random Bible verse generator
                  </Link>{' '}
                  if you need a verse to start with. Or use the{' '}
                  <Link to="/bible-verse-of-the-day" className={LINK_CLASS}>
                    Bible verse of the day
                  </Link>
                  , a new KJV verse each day. Or browse ready-made{' '}
                  <Link to="/wallpapers" className={LINK_CLASS}>
                    Bible verse wallpapers
                  </Link>
                  , one page per verse.
                </p>
              )}
            </section>
          </div>

          <div className="max-w-3xl">
            <FaithWallCta />

            <section className="mt-4">
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-5 flex items-start gap-3">
                <SectionIcon icon={MakerIcons.faq} />
                {c.faq.heading}
              </h2>
              <div className="space-y-4">
                {c.faq.items.map((item) => (
                  <div
                    key={item.question}
                    className="p-5 rounded-xl bg-surface-card border border-surface-border"
                  >
                    <p className="font-bold text-white mb-2">{item.question}</p>
                    <p className="text-white/75 leading-relaxed text-sm">{t(item.answer)}</p>
                  </div>
                ))}
                {!localized &&
                  ENGLISH_FAQ.map((item) => (
                    <div
                      key={item.question}
                      className="p-5 rounded-xl bg-surface-card border border-surface-border"
                    >
                      <p className="font-bold text-white mb-2">{item.question}</p>
                      <p className="text-white/75 leading-relaxed text-sm">{item.answer}</p>
                    </div>
                  ))}
              </div>
            </section>

            {/* The author card is English and links to the English-only author page. */}
            {!localized && <AuthorBio />}
          </div>
        </div>
      </main>

      <MiniPreview
        previewRef={previewRef}
        areaRef={makerAreaRef}
        downloadRef={downloadRef}
        label={c.preview.pill}
        ariaLabel={c.preview.pillLabel}
      />
      <Footer />
      <StickyInstallBar kind="maker" />
    </div>
  );
}

// Object URLs only exist in the browser; these wrappers keep every call site SSR-safe.
function createObjectUrl(blob: Blob): string {
  return window.URL.createObjectURL(blob);
}
function revokeObjectUrl(url: string) {
  if (typeof window !== 'undefined') window.URL.revokeObjectURL(url);
}
