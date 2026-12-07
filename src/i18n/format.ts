/**
 * Placeholders in the language files: "Last updated {date}".
 *
 * `fill` returns one string (attributes, meta tags, JSON-LD).
 * `parts` returns the pieces as separate text children, exactly what the JSX `Last updated {date}` produces,
 * so an English template moved into a language file renders byte for byte as before.
 */
const PLACEHOLDER = /\{(\w+)\}/g;

export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(PLACEHOLDER, (m, name: string) => (name in vars ? String(vars[name]) : m));
}

export function parts(template: string, vars: Record<string, string | number>): string[] {
  const out: string[] = [];
  let last = 0;
  for (const m of template.matchAll(PLACEHOLDER)) {
    if (!(m[1] in vars)) continue;
    if (m.index > last) out.push(template.slice(last, m.index));
    out.push(String(vars[m[1]]));
    last = m.index + m[0].length;
  }
  if (last < template.length) out.push(template.slice(last));
  return out;
}

/**
 * [[page-id|text]] of the language files as a Markdown link, for bodies rendered by BlogRenderer.
 * A page that is not published in the language keeps its text and loses the link.
 */
export function localLinks(markdown: string, pathOf: (id: string) => string | null): string {
  if (!markdown.includes('[[')) return markdown;
  return markdown.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_m, target: string, label: string) => {
    const t = target.trim();
    const to = t.startsWith('/') || /^https?:\/\//.test(t) ? t : pathOf(t);
    return to ? `[${label}](${to})` : label;
  });
}

/** A date of the language files (YYYY-MM-DD) written out in a language. UTC, so server and browser agree. */
export function longDate(iso: string, locale: string): string {
  const d = new Date(iso);
  if (!iso || isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}
