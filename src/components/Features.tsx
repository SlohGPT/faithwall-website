import { Link } from 'react-router-dom';
import SectionHeading from './ui/SectionHeading';
import FeatureTile from './features/FeatureTile';
import Customiser from './features/Customiser';
import { LockScreensArt, ReminderArt, WallpapersArt, WidgetsArt } from './features/arts';
import facts from '../data/facts.json';
import en from '../data/i18n/en/home.json';
import { useCopy, useIsLocalized, usePagePath } from '../i18n/LangContext';
import { fill } from '../i18n/format';

// Bento: >= 1024px [T1 T1 T2] / [T3 T4 T5]; 768-1023px [T1 T1] [T2 T3] [T4 T5]; phones one column.
const ROW1_ART = 'h-[260px] sm:h-[340px]';
// T1 is the wide tile: at lg its stage soaks up the height the longer widget text gives the row.
const T1_ART = `${ROW1_ART} lg:h-auto lg:min-h-[340px] lg:flex-1`;
const ROW2_ART = 'h-[270px] sm:h-[290px]';

export default function Features() {
  const t = useCopy('home', en).features;
  const localized = useIsLocalized();
  const pathOf = usePagePath();
  // The wallpaper maker in the page's language; no link while it is not published there.
  const makerPath = localized ? pathOf('wallpaper-maker') : '/bible-verse-wallpaper-maker';
  return (
    <section id="features" className="section-space bg-surface">
      <div className="container-main">
        <SectionHeading
          align="center"
          eyebrow={t.eyebrow}
          title={t.title.lead}
          muted={t.title.accent}
          className="mb-12 sm:mb-16"
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <FeatureTile
            className="md:col-span-2"
            title={t.tiles.lockScreen.title}
            art={<LockScreensArt />}
            artClassName={T1_ART}
          >
            <p>{fill(t.tiles.lockScreen.text, { translations: facts.translationCount })}</p>
          </FeatureTile>

          <FeatureTile
            title={t.tiles.widget.title}
            art={<WidgetsArt />}
            artClassName={ROW1_ART}
            delay={0.075}
          >
            <p>{t.tiles.widget.text}</p>
          </FeatureTile>

          <FeatureTile title={t.tiles.reminders.title} art={<ReminderArt />} artClassName={ROW2_ART}>
            <p>{t.tiles.reminders.text}</p>
          </FeatureTile>

          <FeatureTile title={t.tiles.wallpapers.title} art={<WallpapersArt />} artClassName={ROW2_ART} delay={0.075}>
            <p>{t.tiles.wallpapers.text}</p>
          </FeatureTile>

          <FeatureTile
            title={t.tiles.preview.title}
            art={<Customiser />}
            artClassName={ROW2_ART}
            fade={false}
            delay={0.15}
          >
            <p>{t.tiles.preview.text}</p>
            {makerPath && (
              <p>
                <Link
                  to={makerPath}
                  className="font-semibold text-brand transition-colors hover:text-brand-light focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  {t.tiles.preview.makerLink}
                </Link>
              </p>
            )}
          </FeatureTile>
        </div>
      </div>
    </section>
  );
}
