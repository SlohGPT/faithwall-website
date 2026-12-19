import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Check } from 'lucide-react';

/** The copy-paste code for the verse-of-the-day embed. The frame is public/embed/verse-of-the-day.html (written by scripts/build-verse-of-the-day.mjs). */
export const EMBED_SRC = 'https://faithwall.app/embed/verse-of-the-day.html';
export const EMBED_HEIGHT = 200;

export function embedSnippet(dark = false): string {
  const src = dark ? `${EMBED_SRC}?theme=dark` : EMBED_SRC;
  return `<iframe src="${src}" title="Bible verse of the day" width="100%" height="${EMBED_HEIGHT}" loading="lazy" style="border:0;max-width:480px" referrerpolicy="no-referrer"></iframe>`;
}

export default function VerseEmbedBox({ showDocsLink = true, dark = false }: { showDocsLink?: boolean; dark?: boolean }) {
  const [copied, setCopied] = useState(false);
  const code = embedSnippet(dark);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="p-5 rounded-xl bg-surface-card border border-surface-border">
      <pre className="whitespace-pre-wrap break-all text-[13px] leading-relaxed text-white/85 bg-black/40 rounded-lg p-4 font-mono">
        {code}
      </pre>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-black font-semibold text-sm"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied' : 'Copy the code'}
        </button>
        {showDocsLink && (
          <Link to="/bible-verse-of-the-day/embed" className="text-sm text-white/75 underline">
            How to add it, step by step
          </Link>
        )}
      </div>
    </div>
  );
}
