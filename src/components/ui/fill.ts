/**
 * Fills the `{name}` placeholders of a string from the language files (src/data/i18n/<lang>/*.json).
 * Facts (numbers, iOS version, store name) are passed in from src/data/facts.json or the language's site data,
 * so translators never type them. An unknown placeholder is left as written.
 */
export function fill(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in values ? String(values[key]) : whole));
}

/** The text before and after one placeholder, for templates that wrap the value in their own element. */
export function splitAt(text: string, key: string): [string, string] {
  const token = `{${key}}`;
  const at = text.indexOf(token);
  return at < 0 ? [text, ''] : [text.slice(0, at), text.slice(at + token.length)];
}
