import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import AppNudge from '../components/AppNudge';
import AppPage, { APP_LINK, AppSection } from '../components/AppPage';
import PhotoLockScreens from '../components/showcase/PhotoLockScreens';
import { DemoStill } from '../components/app-demo/AppDemo';
import { DailyVerse, FaithWallpapers, HomeLine, PickYourLook } from '../components/app-demo/GuideScreens';
import LockWidgetPhone from '../components/showcase/LockWidgetPhone';
import { useShowcaseVerses } from '../data/showcaseVerses';
import facts from '../data/facts.json';

// Facts on this page: docs/app-facts.md. A number that changes in the app changes there first.
function Row({ id, title, phone, more, children }: { id: string; title: string; phone: ReactNode; more: [string, string]; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      className="group mt-20 grid scroll-mt-28 items-center gap-10 md:mt-28 md:grid-cols-2 md:gap-16"
    >
      <div className="mx-auto w-[min(70vw,260px)] md:group-odd:order-2">{phone}</div>
      <div className="text-center md:text-left">
        <h2 id={`${id}-h`} className="text-3xl font-bold tracking-tight text-white [text-wrap:balance] md:text-4xl">{title}</h2>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-white/65 md:mx-0">{children}</p>
        <Link to={more[0]} className="mt-3 inline-flex min-h-[44px] items-center font-semibold text-brand transition-colors hover:text-brand-light">
          {more[1]}
        </Link>
      </div>
    </section>
  );
}

export default function AppFeatures() {
  const verse = useShowcaseVerses()[0];
  return (
    <AppPage
      path="/features"
      title="FaithWall Features: Daily Verse, Widgets and Bibles"
      description={`What the FaithWall iPhone app does: a new verse every morning on iOS 27, ${facts.translationCount} Bible translations, verses for anxious days, widgets and 32 backgrounds.`}
      crumb="Features"
      h1="What FaithWall does"
      intro={
        <p>
          FaithWall puts a Bible verse on your iPhone Lock Screen: large, as your wallpaper, or small, as a widget under
          the clock.
        </p>
      }
    >
      <div className="mt-14">
        <PhotoLockScreens photos={['three-crosses', 'one-candle', 'firmly-rooted']} verses={[5, 3, 0]} />
      </div>

      <div>
        <Row id="your-verse" title="A verse for how you feel" phone={<DemoStill show="choose" />} more={['/features/change-your-verse', 'Try it on a drawn iPhone']}>
          Anxious, waiting, or in need of strength? Tap the line that fits and choose a verse. You can also search the whole
          Bible, or write your own words.
        </Row>
        <Row id="every-day" title="A new verse every morning" phone={<DailyVerse />} more={['/features/daily-verse', 'How the daily verse works']}>
          On iOS 27, a new verse can be on your Lock Screen at 6:00 every morning. You switch it on once. On older versions the
          widget changes by itself.
        </Row>
        <Row id="pictures" title="Pictures that fit the words" phone={<FaithWallpapers />} more={['/features/wallpapers', 'See the wallpapers']}>
          Choose from 32 Faith Wallpapers, a color, or a photo of your own. Then set the font, the size and the color of the
          verse.
        </Row>
        <Row id="widgets" title="Or small, under the clock" phone={<LockWidgetPhone verse={verse} photo="three-crosses" />} more={['/features/widgets', 'What the widgets show']}>
          Keep the wallpaper you have. The FaithWall widget puts the verse below the time, or on your Home Screen.
        </Row>
        <Row id="setup" title="Set-up, shown tap by tap" phone={<PickYourLook />} more={['/help', 'Read the set-up steps']}>
          A drawn iPhone inside the app shows every tap before you make it, for the iOS version you have.
        </Row>
        <Row id="help" title="Help that names the reason" phone={<HomeLine />} more={['/help#not-showing', 'What can be wrong, and the fix']}>
          If your verse is ever missing, tap the line under it. FaithWall tries again, tells you why, and gives you one button
          to fix it.
        </Row>
      </div>

      <AppSection id="bibles" title={`${facts.translationCount} Bible translations`}>
        <p>
          They cover 14 languages. English has 16, among them the KJV, NIV, ESV, NKJV, NLT, NASB, CSB and Douay-Rheims.
          Seventeen are already inside the app, and the others download once when you pick them. After that they work without
          internet.
        </p>
      </AppSection>

      <AppSection id="limits" title="What it can’t do">
        <ul className="list-disc space-y-2 pl-5 marker:text-brand">
          <li>Apple doesn’t let any app change the wallpaper alone, so FaithWall works with Apple’s Shortcuts app.</li>
          <li>The wallpaper can’t change every hour or each time you unlock. The widget can change every hour.</li>
          <li>It is made for the iPhone, on {facts.minIOSText}. There is no iPad, Mac or Apple Watch version.</li>
          <li>It has no audio Bible, reading plans, devotionals or commentary.</li>
          <li>There is no account, so your verses don’t sync to another iPhone.</li>
        </ul>
        <p>
          Something else on your mind? <Link to="/help" className={APP_LINK}>Read the help page</Link>.
        </p>
      </AppSection>

      <AppNudge campaign="web-site" variant="install" placement="end" className="mt-16" />
    </AppPage>
  );
}
