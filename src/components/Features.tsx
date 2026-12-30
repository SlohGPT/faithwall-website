import { Link } from 'react-router-dom';
import SectionHeading from './ui/SectionHeading';
import FeatureTile from './features/FeatureTile';
import Customiser from './features/Customiser';
import { LockScreensArt, ReminderArt, WallpapersArt, WidgetsArt } from './features/arts';
import facts from '../data/facts.json';
import en from '../data/i18n/en/home.json';
import { useCopy, useIsLocalized, usePagePath } from '../i18n/LangContext';
import { fill } from '../i18n/format';
import Near, { Picture } from './home/Near';
import ReminderScene from './home/ReminderScene';

// Bento: >= 1024px [T1 T1 T2] / [T4 T4 T5]; 768-1023px [T1 T1] [T2 T4] [T5 T5]; then T3 (reminders) as a full-width
// scene from 768px (home/reminder-scene.css, Karol 2026-12-29). Phones: one column, T1 to T5.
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
            delay={0.06}
          >
            <p>{t.tiles.widget.text}</p>
          </FeatureTile>

          <FeatureTile
            className="reminder-scene"
            title={t.tiles.reminders.title}
            ground={
              <Near className="reminder-ground">
                <Picture src="scenes/window-light" widths={[1650, 3300]} sizes="(min-width:1700px) 1632px, 96vw" />
              </Near>
            }
            art={
              <>
                <div className="reminder-narrow contents"><ReminderArt /></div>
                <Near className="absolute inset-0"><ReminderScene /></Near>
              </>
            }
            artClassName={ROW2_ART}
          >
            <p>{t.tiles.reminders.text}</p>
          </FeatureTile>

          <FeatureTile className="lg:col-span-2" title={t.tiles.wallpapers.title} art={<WallpapersArt />} artClassName={ROW2_ART} delay={0.06}>
            <p>{t.tiles.wallpapers.text}</p>
          </FeatureTile>

          <FeatureTile
            className="md:col-span-2 lg:col-span-1"
            title={t.tiles.preview.title}
            art={<Customiser />}
            artClassName={ROW2_ART}
            fade={false}
            delay={0.12}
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
