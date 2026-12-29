import { Helmet } from 'react-helmet-async';
import { Calendar, Zap, Check, X as XIcon } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from 'react-router-dom';
import Navigation from './Navigation';
import Footer from './Footer';
import StickyInstallBar from './StickyInstallBar';
import Breadcrumbs from './Breadcrumbs';
import AppIcon, { AppIcons, VersusIcons } from './AppIcon';
import { appsInLabel, cardApps, versusApps } from '../lib/appIcons';
import AppStoreButton from './AppStoreButton';
import AppNudge from './AppNudge';
import { appStoreUrl } from '../lib/appStore';
import { BookOpen, Compass, Copy, HelpCircle, Layers, ListChecks, MessageCircleQuestion, Smartphone } from 'lucide-react';
import SectionIcon from './visual-pages/SectionIcon';
import { CompareHeaderVisual } from './visual-pages/CompareHeaderScene';

export interface CompareRow {
  feature: string;
  faithwall: string;
  competitor: string;
}

export interface CompareFaqItem {
  question: string;
  answer: string;
}

export interface CopycatItem {
  name: string;
  note: string;
}

export interface CopycatSection {
  heading: string;
  intro: string;
  items: CopycatItem[];
}

export interface DescriptiveCoverageItem {
  question: string;
  answer: string;
}

export interface CompareConfig {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  datePublished: string;
  dateModified: string;
  quickAnswer: string;
  biasDisclosure?: string;
  comparisonRows: CompareRow[];
  whenToChooseUs: string;
  whenToChooseThem: string;
  useBoth: string;
  leadQuestion?: DescriptiveCoverageItem;
  descriptiveCoverage?: DescriptiveCoverageItem[];
  copycatSection?: CopycatSection;
  faq?: CompareFaqItem[];
  competitorName: string;
  competitorTagline: string;
  competitorIcon: string;
  ctaTitle: string;
  ctaDescription: string;
}



const KEEP_READING_LINKS: { to: string; label: string }[] = [
  { to: '/best-bible-verse-lock-screen-apps', label: 'Best Bible verse lock screen apps, ranked' },
  { to: '/faithwall-vs-youversion', label: 'FaithWall vs YouVersion' },
  { to: '/faithwall-vs-hallow', label: 'FaithWall vs Hallow' },
  { to: '/daily-scripture-lock-screen', label: 'Daily Scripture on iPhone — the complete guide' },
  { to: '/christian-app-comparisons', label: 'The Best Christian Apps for iPhone — honest comparisons' },
  { to: '/blog/best-christian-wallpaper-app-iphone', label: 'Best Christian wallpaper apps for iPhone' },
];

function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

function Inline({ text }: { text: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href = '', children }) => {
          const isInternal = href.startsWith('/') || href.startsWith('https://faithwall.app');
          const internalPath = isInternal ? href.replace(/^https:\/\/faithwall\.app/, '') : href;
          if (isInternal) {
            return (
              <Link to={internalPath} className="text-brand hover:text-brand-light underline underline-offset-2">
                {children}
              </Link>
            );
          }
          return (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-brand hover:text-brand-light underline underline-offset-2">
              {children}
            </a>
          );
        },
        strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
        p: ({ children }) => <p className="text-white/85 leading-relaxed">{children}</p>,
      }}
    >
      {text}
    </ReactMarkdown>
  );
}

export default function CompareView({ config }: { config: CompareConfig }) {
  const url = `https://faithwall.app/${config.slug}`;
  const versus = versusApps(config.slug);
  // On the ranked page the second column stands for several apps: their icons take the place of one.
  const others = versus ? [versus[1]] : cardApps(config.slug).filter((app) => app !== 'faithwall');
  const docTitle = `${config.metaTitle} | FaithWall`;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://faithwall.app/' },
      { '@type': 'ListItem', position: 2, name: 'Comparisons', item: 'https://faithwall.app/christian-app-comparisons' },
      { '@type': 'ListItem', position: 3, name: config.title, item: url },
    ],
  };

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: config.title,
    description: config.metaDescription,
    datePublished: config.datePublished,
    dateModified: config.dateModified || config.datePublished,
    author: {
      '@type': 'Person',
      name: 'Karol Billik',
      url: 'https://faithwall.app/about/karol-billik',
      jobTitle: 'Founder',
      worksFor: { '@type': 'Organization', name: 'FaithWall' },
    },
    publisher: {
      '@type': 'Organization',
      name: 'FaithWall',
      logo: { '@type': 'ImageObject', url: 'https://faithwall.app/icon-app-512.png' },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  };

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: config.title,
    itemListElement: config.comparisonRows.map((row, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: row.feature,
    })),
  };

  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{docTitle}</title>
        <meta name="description" content={config.metaDescription} />
        <link rel="canonical" href={url} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={config.metaTitle} />
        <meta property="og:description" content={config.metaDescription} />
        <meta property="og:url" content={url} />
        <meta property="og:image" content="https://faithwall.app/og-card.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:title" content={config.metaTitle} />
        <meta name="twitter:description" content={config.metaDescription} />
        <meta name="twitter:image" content="https://faithwall.app/og-card.jpg" />
        <meta property="article:published_time" content={config.datePublished} />
        <meta property="article:modified_time" content={config.dateModified || config.datePublished} />
        <meta property="article:author" content="Karol Billik" />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(itemListSchema)}</script>
      </Helmet>
      <Navigation />
      <article className="container-main pt-28 md:pt-32 pb-20">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <Breadcrumbs
              crumbs={[
                { label: 'Home', to: '/' },
                { label: 'Comparisons', to: '/christian-app-comparisons' },
                { label: config.title },
              ]}
            />
          </div>

          <header className="mb-10 md:grid md:grid-cols-[minmax(0,1fr)_15rem] md:items-center md:gap-8">
            <div>
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Comparison</p>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
              {config.title}
            </h1>
            {versus && <VersusIcons apps={versus} className="mt-5" />}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/65">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Last updated {formatDate(config.dateModified || config.datePublished)}
              </span>
              <span>By Karol Billik</span>
            </div>
            </div>
            {/* Phones get the scene after the Quick Answer (answer first); md+ keeps it beside the H1. */}
            <div className="hidden md:block"><CompareHeaderVisual /></div>
          </header>

          {/* Quick Answer */}
          <div className="my-8 p-6 rounded-2xl bg-brand/10 border border-brand/30 flex gap-4">
            <Zap className="w-6 h-6 text-brand shrink-0 mt-1" />
            <div className="flex-1">
              <p className="font-bold text-white text-lg mb-2">Quick Answer</p>
              <div className="text-white/85 leading-relaxed">
                <Inline text={config.quickAnswer} />
              </div>
              {config.biasDisclosure && (
                <p className="mt-3 text-sm text-white/65 italic leading-relaxed">
                  {config.biasDisclosure}
                </p>
              )}
            </div>
          </div>
          <div className="md:hidden"><CompareHeaderVisual /></div>

          {config.leadQuestion && (
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-10 mb-4 flex items-start gap-3">
                <SectionIcon icon={HelpCircle} />
                {config.leadQuestion.question}
              </h2>
              <div className="text-white/85 leading-relaxed text-lg space-y-4">
                <Inline text={config.leadQuestion.answer} />
              </div>
            </div>
          )}

          {/* Install card right after the first answer (since 2026-12-19); the closing CTA stays. */}
          <AppNudge variant="install" placement="mid" compact campaign="web-cmp" className="my-10">
            {config.ctaTitle}
          </AppNudge>

          {/* Logo header */}
          <div className="my-10 grid grid-cols-2 gap-4">
            <div className="rounded-2xl p-5 bg-surface-card border border-brand/30 text-center">
              <AppIcon app="faithwall" size={48} className="mx-auto mb-3" />
              <p className="font-bold text-white">FaithWall</p>
              <p className="text-xs text-white/65 mt-1">Lock-Screen Scripture</p>
            </div>
            <div className="rounded-2xl p-5 bg-surface-card border border-surface-border text-center">
              {others.length > 0 ? (
                <AppIcons apps={others} size={others.length > 1 ? 36 : 48} className="mb-3 min-h-[48px] justify-center" />
              ) : (
                <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-surface-elevated flex items-center justify-center text-white/80 font-bold text-xl">
                  {config.competitorIcon}
                </div>
              )}
              <p className="font-bold text-white">{config.competitorName}</p>
              <p className="text-xs text-white/65 mt-1">{config.competitorTagline}</p>
            </div>
          </div>

          {/* Comparison table */}
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-12 mb-5 flex items-start gap-3">
            <SectionIcon icon={ListChecks} />
            At a glance
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-surface-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-elevated">
                <tr>
                  <th className="py-3 px-4 text-white/70 font-semibold">Feature</th>
                  <th className="py-3 px-4 text-white font-semibold align-bottom">
                    <span className="app-head">
                      <AppIcon app="faithwall" size={32} />
                      FaithWall
                    </span>
                  </th>
                  <th className="py-3 px-4 text-white font-semibold align-bottom">
                    <span className="app-head">
                      {versus && <AppIcon app={versus[1]} size={32} />}
                      {config.competitorName}
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {config.comparisonRows.map((row, i) => (
                  <tr key={i} className="border-t border-surface-border">
                    <td className="py-3 px-4 text-white/80 font-medium align-top">
                      {appsInLabel(row.feature).length === 1 ? (
                        <span className="app-cell">
                          <AppIcon app={appsInLabel(row.feature)[0]} size={24} />
                          <span className="min-w-0">{row.feature}</span>
                        </span>
                      ) : (
                        row.feature
                      )}
                    </td>
                    <td className="py-3 px-4 text-white/85 align-top">
                      <RowCell value={row.faithwall} />
                    </td>
                    <td className="py-3 px-4 text-white/70 align-top">
                      <RowCell value={row.competitor} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-12 mb-4 flex items-start gap-3">
            <SectionIcon icon={Smartphone} />
            When to choose FaithWall
          </h2>
          <div className="text-white/85 leading-relaxed text-lg">
            <Inline text={config.whenToChooseUs} />
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-10 mb-4 flex items-start gap-3">
            <SectionIcon icon={Compass} />
            When to choose {config.competitorName}
          </h2>
          <div className="text-white/85 leading-relaxed text-lg">
            <Inline text={config.whenToChooseThem} />
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-10 mb-4 flex items-start gap-3">
            <SectionIcon icon={Layers} />
            Or use both
          </h2>
          <div className="text-white/85 leading-relaxed text-lg">
            <Inline text={config.useBoth} />
          </div>

          {config.descriptiveCoverage && config.descriptiveCoverage.length > 0 && (
            <>
              {config.descriptiveCoverage.map((item, i) => (
                <div key={i}>
                  <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-10 mb-4 flex items-start gap-3">
                    <SectionIcon icon={HelpCircle} />
                    {item.question}
                  </h2>
                  <div className="text-white/85 leading-relaxed text-lg space-y-4">
                    <Inline text={item.answer} />
                  </div>
                </div>
              ))}
            </>
          )}

          {config.copycatSection && (
            <>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-10 mb-4 flex items-start gap-3">
                <SectionIcon icon={Copy} />
                {config.copycatSection.heading}
              </h2>
              <div className="text-white/85 leading-relaxed text-lg mb-6">
                <Inline text={config.copycatSection.intro} />
              </div>
              <div className="space-y-4">
                {config.copycatSection.items.map((item, i) => (
                  <div key={i} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                    <div className="flex items-center gap-3">
                      <AppIcons apps={appsInLabel(item.name)} size={40} className="shrink-0" />
                      <p className="font-bold text-white">{item.name}</p>
                    </div>
                    <div className="text-white/75 leading-relaxed mt-1 text-sm">
                      <Inline text={item.note} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {config.faq && config.faq.length > 0 && (
            <>
              <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-12 mb-5 flex items-start gap-3">
                <SectionIcon icon={MessageCircleQuestion} />
                Frequently asked questions
              </h2>
              <div className="space-y-4">
                {config.faq.map((item, i) => (
                  <div key={i} className="p-5 rounded-xl bg-surface-card border border-surface-border">
                    <p className="font-bold text-white mb-2">{item.question}</p>
                    <div className="text-white/75 leading-relaxed text-sm">
                      <Inline text={item.answer} />
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Keep reading */}
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mt-12 mb-5 flex items-start gap-3">
            <SectionIcon icon={BookOpen} />
            Keep reading
          </h2>
          <div className="grid sm:grid-cols-2 gap-3 mb-10">
            {KEEP_READING_LINKS.filter((item) => item.to !== `/${config.slug}`).map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="p-4 rounded-xl bg-surface-card border border-surface-border text-white/80 hover:text-white hover:border-brand/40 transition-colors text-sm font-medium"
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div data-hides-sticky className="my-10 p-8 rounded-3xl bg-gradient-to-br from-brand/20 to-brand-dark/10 border border-brand/30 text-center">
            <AppIcon app="faithwall" size={64} className="mx-auto mb-4" />
            <h3 className="text-2xl md:text-3xl font-black text-white mb-3">{config.ctaTitle}</h3>
            <p className="text-white/80 mb-6 max-w-xl mx-auto">{config.ctaDescription}</p>
            <div className="flex justify-center">
              <AppStoreButton size="cta" href={appStoreUrl('web-cmp')} theme="light" />
            </div>
          </div>
        </div>
      </article>
      <Footer />
      <StickyInstallBar kind="compare" />
    </div>
  );
}

function RowCell({ value }: { value: string }) {
  if (value === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1.5 text-emerald-400">
        <Check className="w-4 h-4" /> Yes
      </span>
    );
  }
  if (value === 'No') {
    return (
      <span className="inline-flex items-center gap-1.5 text-white/65">
        <XIcon className="w-4 h-4" /> No
      </span>
    );
  }
  return <span>{value}</span>;
}
