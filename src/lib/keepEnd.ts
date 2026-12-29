/**
 * Holds the end of a verse together so that no word stands alone on the last line: the last two words get a
 * non-breaking space, the last four Chinese characters word joiners. The words stay the same.
 */
export function keepEnd(text: string): string {
  if (/[\u4e00-\u9fff]/.test(text) && !text.includes(' ')) {
    return text.slice(0, -5) + [...text.slice(-5)].join('\u2060');
  }
  const i = text.lastIndexOf(' ');
  // two long words would not fit one line of a small phone
  return i < 0 || text.length - text.lastIndexOf(' ', i - 1) > 22 ? text : `${text.slice(0, i)}\u00a0${text.slice(i + 1)}`;
}
