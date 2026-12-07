/**
 * A guide (pillar) page in a translated language. The text comes from src/data/i18n/<lang>/pillar-<id>.json
 * (same section types as the English pillars in src/data/pillars.json, written for that country, not word for
 * word) and is drawn by the same PillarPageView as the English page. No English post lists: a translated guide
 * links only to pages that exist in its own language.
 */
import { Helmet } from 'react-helmet-async';
import Navigation from '../components/Navigation';
import Footer from '../components/Footer';
import StickyInstallBar from '../components/StickyInstallBar';
import PillarPageView from '../components/PillarPageView';
import NotFound from './NotFound';
import { useCopy, useLang } from '../i18n/LangContext';
import { SITE } from '../i18n/langs';
import { livePages, pageLastmod, pagePath } from '../i18n/routes';
import { fill } from '../i18n/format';
import { plain } from '../i18n/Rich';
import enArticle from '../data/i18n/en/article.json';
import enUi from '../data/i18n/en/ui.json';
import type { BlogSection, PillarConfig } from '../types/blog';

export interface PillarCopy {
  /** H1. */
  title: string;
  /** The lead paragraph under the H1. */
  intro: string;
  metaTitle: string;
  metaDescription: string;
  /** Name of the how-to in the structured data (pages with a steps block). */
  howToName?: string;
  sections: BlogSection[];
}

export default function LocalPillar({ id }: { id: string }) {
  const lang = useLang();
  const copy = useCopy<PillarCopy | null>(`pillar-${id}`, null);
  const t = useCopy('article', enArticle);
  const ui = useCopy('ui', enUi);
  const path = pagePath(id, lang.code);
  if (!copy || !path) return <NotFound />;

  const url = `${SITE}${path}`;
  const home = pagePath('home', lang.code);
  const date = pageLastmod(id, lang.code);
  const title = `${copy.metaTitle} | FaithWall`;
  const pageNames = ui.links as Record<string, string>;

  const pillar: PillarConfig = {
    slug: id,
    title: copy.title,
    description: copy.metaDescription,
    intro: copy.intro,
    metaTitle: copy.metaTitle,
    metaDescription: copy.metaDescription,
    datePublished: date,
    dateModified: date,
    sections: copy.sections,
    featured: [],
  };

  // The other pages of this language, tools first (routes.json order), without the home page and this page.
  const more = livePages(lang.code)
    .filter((other) => other !== id && other !== 'home' && pageNames[other])
    .map((other) => ({ to: pagePath(other, lang.code) as string, label: pageNames[other] }));

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      ...(home ? [{ '@type': 'ListItem', position: 1, name: t.crumbHome, item: `${SITE}${home}` }] : []),
      { '@type': 'ListItem', position: home ? 2 : 1, name: copy.title, item: url },
    ],
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: copy.title,
    description: copy.metaDescription,
    inLanguage: lang.htmlLang,
    datePublished: date,
    dateModified: date,
    image: { '@type': 'ImageObject', url: `${SITE}/og-card.jpg`, width: 1200, height: 630 },
    author: {
      '@type': 'Person',
      name: 'Karol Billik',
      url: `${SITE}/about/karol-billik`,
      jobTitle: 'Founder',
      worksFor: { '@type': 'Organization', name: 'FaithWall' },
    },
    publisher: {
      '@type': 'Organization',
      name: 'FaithWall',
      logo: { '@type': 'ImageObject', url: `${SITE}/icon-app-512.png` },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  const stepSection = copy.sections.find(
    (s): s is Extract<BlogSection, { type: 'steps' }> => s.type === 'steps',
  );
  const howToSchema = stepSection
    ? {
        '@context': 'https://schema.org',
        '@type': 'HowTo',
        name: copy.howToName || copy.title,
        description: copy.metaDescription,
        inLanguage: lang.htmlLang,
        step: stepSection.items.map((text, i) => ({
          '@type': 'HowToStep',
          position: i + 1,
          name: fill(t.stepName, { n: i + 1 }),
          text: plain(text),
        })),
      }
    : null;

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={copy.metaDescription} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={copy.metaTitle} />
        <meta property="og:description" content={copy.metaDescription} />
        <meta property="og:url" content={url} />
        <meta property="og:type" content="article" />
        <meta property="og:image" content={`${SITE}/og-card.jpg`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:image" content={`${SITE}/og-card.jpg`} />
        <meta property="article:published_time" content={date} />
        <meta property="article:modified_time" content={date} />
        <meta property="article:author" content="Karol Billik" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        {howToSchema && <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>}
      </Helmet>
      <Navigation />
      <PillarPageView pillar={pillar} featured={[]} more={more} />
      <Footer />
      <StickyInstallBar kind="pillar" />
    </div>
  );
}
