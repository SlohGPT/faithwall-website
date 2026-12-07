import { Link } from 'react-router-dom';
import BlogRenderer from './BlogRenderer';
import BlogCard from './BlogCard';
import Breadcrumbs from './Breadcrumbs';
import PillarHeaderVisual from './visual-pages/PillarHeaderScene';
import { useCopy, useIsLocalized, useLang, usePagePath } from '../i18n/LangContext';
import { longDate, parts } from '../i18n/format';
import enArticle from '../data/i18n/en/article.json';
import type { PillarConfig, BlogPostListing, BlogCluster } from '../types/blog';

interface Props {
  pillar: PillarConfig;
  featured: BlogPostListing[];
  allPosts?: BlogPostListing[];
  /** Translated pages only: the other pages of the same language, listed under the guide. */
  more?: { to: string; label: string }[];
  /** A translated post drawn with this view: its own kicker and breadcrumb, no header scene, post campaign tokens. */
  post?: { kicker: string; crumbs: { label: string; to?: string }[] };
}

function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function PillarPageView({ pillar, featured, allPosts = [], more = [], post }: Props) {
  const t = useCopy('article', enArticle);
  const localized = useIsLocalized();
  const lang = useLang();
  const pathOf = usePagePath();
  const updated = pillar.dateModified || pillar.datePublished;
  return (
    <div className="container-main !overflow-clip pt-[76px] pb-20 md:pt-[104px]">
      <div className="post-layout">
        <div className="post-crumbs">
          <Breadcrumbs
            crumbs={
              post
                ? post.crumbs
                : localized
                ? [{ label: t.crumbHome, to: pathOf('home') ?? '/' }, { label: pillar.title }]
                : [{ label: 'Home', to: '/' }, { label: 'Blog', to: '/blog' }, { label: pillar.title }]
            }
          />
        </div>

        <header className="post-head">
          {(!post || post.kicker) && (
            <p className="mb-3 text-[13px] font-semibold uppercase tracking-widest text-brand">{post ? post.kicker : t.pillarKicker}</p>
          )}
          <h1 className="post-h1 text-balance font-extrabold text-white">{pillar.title}</h1>
          <p className="post-dek">{pillar.intro}</p>
          {updated && (
            <p className="post-byline">
              {parts(t.updatedBy, { date: localized ? longDate(updated, lang.htmlLang) : formatDate(updated) })}
            </p>
          )}
        </header>

        {!post && <PillarHeaderVisual cluster={pillar.slug as BlogCluster} />}

        <BlogRenderer sections={pillar.sections} slug={pillar.slug} title={pillar.title} pageType={post ? 'blog' : 'pillar'} inlineContents />
      </div>

      {featured.length > 0 && (
        <div className="max-w-6xl mx-auto mt-20">
          <h2 className="text-2xl md:text-3xl font-black text-white mb-6">Featured articles in this guide</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p) => (
              <BlogCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      )}

      {/* One slot for both lists: a new sibling here would change React's useId values (SVG ids) on the English pages. */}
      {more.length > 0 ? (
        <div className="max-w-3xl mx-auto mt-16">
          <h2 className="text-2xl md:text-3xl font-black text-white mb-6">{t.moreHeading}</h2>
          <ul className="divide-y divide-white/10 border-t border-b border-white/10">
            {more.map((m) => (
              <li key={m.to}>
                <Link to={m.to} className="block py-3 text-white/80 hover:text-brand transition-colors">
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : allPosts.length > 0 && (
        <div className="max-w-3xl mx-auto mt-16">
          <h2 className="text-2xl md:text-3xl font-black text-white mb-6">All {pillar.title} guides</h2>
          <ul className="divide-y divide-white/10 border-t border-b border-white/10">
            {allPosts.map((p) => (
              <li key={p.slug}>
                <Link
                  to={`/blog/${p.slug}`}
                  className="block py-3 text-white/80 hover:text-brand transition-colors"
                >
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
