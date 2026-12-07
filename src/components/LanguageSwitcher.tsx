import en from '../data/i18n/en/ui.json';
import { useCopy, useLang, useLanguageTwins } from '../i18n/LangContext';

/**
 * This page in every language it is published in. Footer of translated pages only (English pages have no twins
 * in context, so nothing renders there). Plain <a href> links on purpose: a language change is a full page load,
 * so the next page comes with its own <html lang>, head and text files.
 */
export default function LanguageSwitcher({ className = '' }: { className?: string }) {
  const t = useCopy('ui', en).footer;
  const current = useLang();
  const twins = useLanguageTwins();
  if (twins.length < 2) return null;
  return (
    <nav aria-label={t.language} className={className}>
      {/* Only classes the English pages already use: the site CSS is inlined in every page and must not change. */}
      <ul className="text-center md:text-left" style={{ margin: '0 -0.625rem' }}>
        {twins.map(({ lang, path }) => {
          const active = lang.code === current.code;
          return (
            <li key={lang.code} className="inline-block" style={{ margin: '0 0.625rem' }}>
              <a
                href={path}
                hrefLang={lang.hreflang}
                lang={lang.htmlLang}
                aria-current={active ? 'page' : undefined}
                className={`inline-block py-1 text-sm transition-colors ${active ? 'font-semibold text-white' : 'text-white/65 hover:text-white'}`}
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
