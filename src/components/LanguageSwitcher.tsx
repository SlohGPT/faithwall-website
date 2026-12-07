import { useLocation } from 'react-router-dom';
import en from '../data/i18n/en/ui.json';
import { useCopy, useLang, useLanguageTwins } from '../i18n/LangContext';
import { isHeld, liveTwins, pageOfPath, pageType } from '../i18n/routes';

/**
 * The language links in the footer, as plain <a href> links: a language change is a full page load, so the
 * next page comes with its own <html lang>, head and text files.
 *
 * Row 1, "this page": the page in every language it is published in. A translated page gets its twins from the
 * language context; an English page looks itself up in routes.json by its path. A page with no published twin
 * (a blog post, a legal page) has no such row.
 * Row 2, "FaithWall": the home page in every language, on every page that is not itself a home page (there row 1
 * already is that list). This is what links the language home pages from the whole site.
 *
 * A page whose twins are held in routes.json renders nothing at all, so its HTML does not change while it is held.
 */
type Twin = ReturnType<typeof liveTwins>[number];

const LINK = 'inline-block py-1 text-sm transition-colors';

function Row({ label, prefix, twins, currentCode, top }: { label: string; prefix?: string; twins: Twin[]; currentCode?: string; top?: boolean }) {
  return (
    <nav aria-label={label} style={top ? { marginTop: '0.5rem' } : undefined}>
      {/* Only classes the English pages already use: the site CSS is inlined in every page and must not change. */}
      <ul className="text-center md:text-left" style={{ margin: '0 -0.625rem' }}>
        {prefix && (
          <li className="inline-block" style={{ margin: '0 0.625rem' }}>
            <span className="inline-block py-1 text-sm text-white/65">{prefix}</span>
          </li>
        )}
        {twins.map(({ lang, path }) => {
          const active = lang.code === currentCode;
          return (
            <li key={lang.code} className="inline-block" style={{ margin: '0 0.625rem' }}>
              <a
                href={path}
                hrefLang={lang.hreflang}
                lang={lang.htmlLang}
                aria-current={active ? 'page' : undefined}
                className={`${LINK} ${active ? 'font-semibold text-white' : 'text-white/65 hover:text-white'}`}
              >
                {lang.name}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const t = useCopy('ui', en).footer;
  const current = useLang();
  const fromContext = useLanguageTwins();
  const { pathname } = useLocation();
  const page = pageOfPath(pathname);
  if (page && isHeld(page.id)) return null;
  const twins = fromContext.length ? fromContext : page ? liveTwins(page.id) : [];
  const pageRow = twins.length >= 2 ? twins : [];
  const isHome = page ? pageType(page.id) === 'home' : false;
  const homes = isHome ? [] : liveTwins('home');
  if (!pageRow.length && homes.length < 2) return null;
  return (
    <div className={className}>
      {pageRow.length > 0 && <Row label={t.language} twins={pageRow} currentCode={current.code} />}
      {homes.length >= 2 && <Row label={`FaithWall: ${t.language}`} prefix="FaithWall:" twins={homes} top={pageRow.length > 0} />}
    </div>
  );
}
