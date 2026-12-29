import type { ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import Navigation from './Navigation';
import Footer from './Footer';
import StickyInstallBar from './StickyInstallBar';
import Breadcrumbs from './Breadcrumbs';
import appPages from '../data/appPages.json';

const SITE = 'https://faithwall.app';
export const APP_LINK = 'text-brand hover:text-brand-light underline underline-offset-2';

/** Shell of the pages about the app itself (/features, the pages under it, and /help): head tags, breadcrumb, headline, jump links. */
export default function AppPage({
  path,
  title,
  description,
  crumb,
  parent,
  h1,
  intro,
  jump = [],
  installBar = true,
  children,
}: {
  path: string;
  title: string;
  description: string;
  crumb: string;
  /** The page above this one, for the pages under /features. */
  parent?: { label: string; to: string };
  h1: string;
  intro: ReactNode;
  jump?: { id: string; label: string }[];
  /** Off on the help page: its readers have the app. */
  installBar?: boolean;
  children: ReactNode;
}) {
  const url = `${SITE}${path}`;
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        ...(parent ? [{ '@type': 'ListItem', position: 2, name: parent.label, item: `${SITE}${parent.to}` }] : []),
        { '@type': 'ListItem', position: parent ? 3 : 2, name: crumb, item: url },
      ],
    },
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description, url, inLanguage: 'en' },
  ];
  return (
    <div className="min-h-screen bg-surface">
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={url} />
        {!appPages.inGoogle && <meta name="googlebot" content="noindex" />}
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
        {schema.map((s) => (
          <script key={s['@type']} type="application/ld+json">{JSON.stringify(s)}</script>
        ))}
      </Helmet>
      <Navigation />
      <main className="container-main pt-28 md:pt-32 pb-20">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8">
            <Breadcrumbs crumbs={[{ label: 'Home', to: '/' }, ...(parent ? [parent] : []), { label: crumb }]} />
          </div>
          <header className="max-w-3xl">
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight [text-wrap:balance]">{h1}</h1>
            <div className="mt-5 text-lg text-white/70 leading-relaxed">{intro}</div>
          </header>
          {jump.length > 0 && <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-2">
            {jump.map((j) => (
              <a
                key={j.id}
                href={`#${j.id}`}
                className="inline-flex min-h-[44px] items-center rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-white/75 transition-colors hover:border-brand/40 hover:text-white"
              >
                {j.label}
              </a>
            ))}
          </nav>}
          {children}
        </div>
      </main>
      {installBar && <StickyInstallBar kind="app" />}
      <Footer />
    </div>
  );
}

export function AppSection({ id, title, children, aside }: { id: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-16 scroll-mt-28 md:mt-20">
      <h2 id={`${id}-h`} className="text-2xl md:text-3xl font-bold text-white tracking-tight [text-wrap:balance]">{title}</h2>
      <div className={aside ? 'mt-4 gap-10 md:flex md:items-start' : 'mt-4'}>
        <div className="min-w-0 max-w-2xl flex-1 space-y-4 leading-relaxed text-white/70">{children}</div>
        {aside && <div className="mx-auto mt-8 w-[min(62vw,240px)] md:mt-0 md:w-[240px] md:flex-none">{aside}</div>}
      </div>
    </section>
  );
}

/** Numbered steps. Each step is one tap or one look. */
export function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3">
          <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 flex-none items-center justify-center rounded-full border border-brand/30 bg-brand/10 text-sm font-bold text-brand">
            {i + 1}
          </span>
          <span className="min-w-0 pt-0.5">{it}</span>
        </li>
      ))}
    </ol>
  );
}
