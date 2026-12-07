import type { BlogSection } from '../types/blog';

const slugify = (text: string) =>
  text.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** Accents folded to plain letters first ("versículo" → "versiculo"): translated pages only, English ids never change. */
const foldAccents = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ł/gi, 'l').replace(/ß/g, 'ss');

/**
 * Stable, unique id per H2 (heading text; "-2", "-3" on repeats), keyed by section index.
 * `fold` is for translated pages: accents become plain letters, and a heading with no Latin letters
 * (Russian, Chinese, Korean) gets "section-N".
 */
export function headingIds(sections: BlogSection[], fold = false): Map<number, { id: string; text: string }> {
  const out = new Map<number, { id: string; text: string }>();
  const seen = new Map<string, number>();
  sections.forEach((sec, i) => {
    if (sec.type !== 'heading' || sec.level !== 2) return;
    const base = slugify(fold ? foldAccents(sec.text) : sec.text) || `section-${out.size + 1}`;
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.set(i, { id: n === 1 ? base : `${base}-${n}`, text: sec.text });
  });
  return out;
}

/** The "On this page" entries: H2 only, 14 at most, and only from three H2 on. Shared by the post layout and the pillar view. */
export function contentsItems(sections: BlogSection[], fold = false): { id: string; text: string }[] {
  const items = [...headingIds(sections, fold).values()];
  return items.length >= 3 ? items.slice(0, 14) : [];
}

