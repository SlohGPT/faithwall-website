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
import { PhoneTrio, ReminderScene, WallStrip } from './home/scenes';

/** The wide home page's Lock Screens: the app's photographs, larger than the phone grid's. */
const LOCKS = [
  { photo: 'scenes/wp-unto-the-hills', verse: 1 },
  { photo: 'scenes/wp-olive-branch', verse: 3 },
];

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
        <Near className="fw-linen">
          <Picture src="scenes/olive-shadow" />
        </Near>
        <SectionHeading
          align="center"
          eyebrow={t.eyebrow}
          title={t.title.lead}
          muted={t.title.accent}
          className="fw-head fw-left mb-12 sm:mb-16"
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <FeatureTile
            className="md:col-span-2"
            title={t.tiles.lockScreen.title}
            scene="lock"
            art={
              <>
                <div className="fw-narrow contents"><LockScreensArt /></div>
                <Near className="absolute inset-0">
                  <PhoneTrio shots={LOCKS} className="fw-trio-lock" />
                </Near>
              </>
            }
            artClassName={T1_ART}
          >
            <p>{fill(t.tiles.lockScreen.text, { translations: facts.translationCount })}</p>
          </FeatureTile>

          <FeatureTile
            title={t.tiles.widget.title}
            scene="widget"
            ground={<Near className="fw-ground"><div className="fw-table" /></Near>}
            art={
              <>
                <div className="fw-narrow contents"><WidgetsArt /></div>
                {/* from 744px another photograph: the sunset sea is kept for the hero and the end of the page */}
                <Near className="absolute inset-0"><WidgetsArt photo="morning-light" /></Near>
              </>
            }
            artClassName={ROW1_ART}
            delay={0.06}
          >
            <p>{t.tiles.widget.text}</p>
          </FeatureTile>

          <FeatureTile title={t.tiles.reminders.title} scene="reminders"
            ground={<Near className="fw-ground"><Picture src="scenes/window-light" widths={[1650, 3300]} sizes="(min-width:1700px) 1632px, 96vw" /></Near>}
            art={
              <>
                <div className="fw-narrow contents"><ReminderArt /></div>
                <Near className="absolute inset-0"><ReminderScene /></Near>
              </>
            } artClassName={ROW2_ART}>
            <p>{t.tiles.reminders.text}</p>
          </FeatureTile>

          <FeatureTile title={t.tiles.wallpapers.title} scene="wallpapers" art={
            <>
              <div className="fw-narrow contents"><WallpapersArt /></div>
              <Near className="absolute inset-0"><WallStrip /></Near>
            </>
          } artClassName={ROW2_ART} delay={0.06}>
            <p>{t.tiles.wallpapers.text}</p>
          </FeatureTile>

          <FeatureTile
            title={t.tiles.preview.title}
            scene="preview"
            ground={<Near className="fw-night"><Picture src="scenes/night" widths={[2200, 3600]} sizes="(min-width:1500px) 66vw, (min-width:1024px) 1000px, 1300px" /></Near>}
            art={<div className="fw-narrow contents"><Customiser /></div>}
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
