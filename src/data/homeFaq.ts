import facts from './facts.json';
import en from './i18n/en/home.json';
import { useCopy, useIsLocalized, usePagePath } from '../i18n/LangContext';
import { fill } from '../components/ui/fill';

/**
 * Single source for the visible home FAQ (TestimonialsAndFAQ) and the FAQPage JSON-LD (Home.tsx).
 * The questions live in the language files (src/data/i18n/<lang>/home.json `faq.items`); the facts inside an answer
 * ({minIOS}, {translations}) come from facts.json.
 */
export interface HomeFaqItem {
  /** Position in the language file, so an item keeps its icon and its answer id when another one is left out. */
  index: number;
  id: string;
  /** 'setup' = the answer gets the step diagram. */
  visual?: string;
  q: string;
  a: string;
  link?: { to: string; text: string };
}

interface FaqCopy {
  $id: string;
  /** Page id (routes.json) the item needs: left out, on the page and in the schema, while that page is not published in the language. */
  $requires?: string;
  $visual?: string;
  q: string;
  a: string;
  link?: { $page: string; $path: string; text: string };
}

/** The home FAQ in the language of the page. English pages get every item with its English link. */
export function useHomeFaq(): HomeFaqItem[] {
  const copy = useCopy('home', en);
  const localized = useIsLocalized();
  const pathOf = usePagePath();
  const values = { minIOS: facts.minIOS, translations: facts.translationCount };
  const out: HomeFaqItem[] = [];
  (copy.faq.items as FaqCopy[]).forEach((item, index) => {
    if (localized && item.$requires && !pathOf(item.$requires)) return;
    const to = item.link ? (localized ? pathOf(item.link.$page) : item.link.$path) : null;
    out.push({
      index,
      id: item.$id,
      visual: item.$visual,
      q: item.q,
      a: fill(item.a, values),
      link: item.link && to ? { to, text: item.link.text } : undefined,
    });
  });
  return out;
}
