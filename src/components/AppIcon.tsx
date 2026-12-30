import { useCopy } from '../i18n/LangContext';
import { fill } from '../i18n/format';
import enArticle from '../data/i18n/en/article.json';
import { APPS } from '../lib/appIcons';

interface Props {
  app: string;
  /** Rendered width and height in CSS pixels; the file is 160 px. */
  size: number;
  /** Only for icons above the fold. */
  eager?: boolean;
  className?: string;
}

/** One app's real icon with iOS corners and a fine border, so dark and light icons both stand out. */
export default function AppIcon({ app, size, eager = false, className = '' }: Props) {
  const t = useCopy('article', enArticle);
  const entry = APPS[app];
  if (!entry) return null;
  return (
    <img
      src={entry.icon}
      alt={fill(t.appIconAlt, { app: entry.name })}
      width={size}
      height={size}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={`app-icon ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** A row of icons; nothing when the list is empty. */
export function AppIcons({ apps, size, className = '' }: { apps: string[]; size: number; className?: string }) {
  if (apps.length === 0) return null;
  return (
    <span className={`flex flex-wrap items-center gap-1.5 ${className}`}>
      {apps.map((app) => (
        <AppIcon key={app} app={app} size={size} />
      ))}
    </span>
  );
}

/** The header of a versus article: both icons with a quiet "vs" between them. Sits by the title, so it loads eagerly. */
export function VersusIcons({ apps, className = '' }: { apps: [string, string]; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <AppIcon app={apps[0]} size={60} eager />
      <span className="text-sm font-medium text-white/50">vs</span>
      <AppIcon app={apps[1]} size={60} eager />
    </div>
  );
}
