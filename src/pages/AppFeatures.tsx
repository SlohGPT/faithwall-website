import { Link } from 'react-router-dom';
import AppNudge from '../components/AppNudge';
import AppPage, { APP_LINK, AppSection } from '../components/AppPage';
import AppShot from '../components/AppShot';
import PhotoLockScreens from '../components/showcase/PhotoLockScreens';
import { APP_PHOTOS, APP_PHOTO_H, APP_PHOTO_W, type AppPhotoId } from '../data/appPhotos';
import facts from '../data/facts.json';

// Facts on this page: docs/app-facts.md. A number that changes in the app changes there first.
const GALLERY: AppPhotoId[] = ['unto-the-hills', 'evening-prayer', 'steadfast', 'olive-branch', 'above-the-clouds', 'the-white-cross', 'evening-tide', 'firmly-rooted'];

const LISTS = ['When I’m anxious', 'Hope in a hard season', 'God is near', 'Strength'];

const DAILY = [
  ['Wallpaper, iOS 27', 'A new verse is set for 6:00 every morning, after you switch it on once'],
  ['Wallpaper, iOS 16 to 26', 'Your first update of the day brings the next verse, with one tap in the app'],
  ['Widget', 'Changes by itself once a day, every 8 hours or every hour, with Auto-rotate verses on'],
];

export default function AppFeatures() {
  return (
    <AppPage
      path="/features"
      title="FaithWall Features: Daily Verse, Widgets and Bibles"
      description={`What the FaithWall iPhone app does: a new verse every morning on iOS 27, ${facts.translationCount} Bible translations, lists for anxious days, widgets and 32 backgrounds.`}
      crumb="Features"
      h1="What FaithWall does"
      intro={
        <p>
          FaithWall puts a Bible verse on your iPhone Lock Screen: large, as your wallpaper, or small, as a widget under
          the clock. Here is everything it can do, and what it can’t.
        </p>
      }
      jump={[
        { id: 'every-day', label: 'A new verse every day' },
        { id: 'lists', label: 'Verses for hard days' },
        { id: 'bibles', label: 'Bibles' },
        { id: 'pictures', label: 'Pictures' },
        { id: 'widgets', label: 'Widgets' },
        { id: 'limits', label: 'What it can’t do' },
      ]}
    >
      <div className="mt-12">
        <PhotoLockScreens photos={['three-crosses', 'one-candle', 'firmly-rooted']} verses={[5, 3, 0]} />
      </div>

      <AppSection id="every-day" title="A new verse every day" aside={<AppShot id="daily-verse" />}>
        <p>
          On iOS 27, FaithWall can bring a new verse to your wallpaper every morning, even while the iPhone is locked. It
          stays off until you switch it on. What changes by itself depends on your iPhone:
        </p>
        <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
          {DAILY.map(([k, v]) => (
            <div key={k} className="p-4 sm:flex sm:gap-4">
              <dt className="font-semibold text-white sm:w-48 sm:flex-none">{k}</dt>
              <dd className="mt-1 sm:mt-0">{v}</dd>
            </div>
          ))}
        </dl>
        <p>
          Prefer one verse for a whole season? Leave the daily change off, and your verse stays until you choose another.{' '}
          <Link to="/help#daily-verse" className={APP_LINK}>How to switch the daily verse on</Link>
        </p>
      </AppSection>

      <AppSection id="lists" title="Verses for what you’re facing" aside={<AppShot id="your-verses" />}>
        <p>Choose a list, and your next verses come from it. Each of these four has 30 short verses:</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {LISTS.map((name) => (
            <li key={name} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 font-semibold text-white">
              {name}
            </li>
          ))}
        </ul>
        <p>
          The everyday list has 365 verses, one for each day of the year. For Lent 2027 there is a list from Ash Wednesday
          to Easter. All of them appear in the Bible translation you use.
        </p>
      </AppSection>

      <AppSection id="bibles" title={`${facts.translationCount} Bible translations`}>
        <p>
          They cover 14 languages. English has 16, among them the KJV, NIV, ESV, NKJV, NLT, NASB, CSB and
          Douay-Rheims. Seventeen are already inside the app, and the others download once when you pick them. After that
          they work without internet.
        </p>
        <p>
          Find a verse in three ways: browse by book and chapter, search for a reference or a phrase, or write your own
          words, such as a prayer.
        </p>
      </AppSection>

      <AppSection id="pictures" title="Pictures that fit the verse" aside={<AppShot id="faith-wallpapers" />}>
        <p>
          Choose from 32 Faith Wallpapers, with crosses, hills and quiet water, or from 12 gradients, any plain color, or a
          photo from your library.
        </p>
        <p>
          Then set the words: 13 fonts, size, color, shadow and alignment. If you use Lock Screen widgets, one switch leaves
          room for them.
        </p>
      </AppSection>
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {GALLERY.map((id) => (
          <li key={id}>
            <img
              src={`/app/photos/${APP_PHOTOS[id].file}.webp`}
              alt={`${APP_PHOTOS[id].name}, a Faith Wallpaper in the FaithWall app`}
              width={APP_PHOTO_W}
              height={APP_PHOTO_H}
              loading="lazy"
              decoding="async"
              className="aspect-[3/4] h-auto w-full rounded-2xl object-cover object-[50%_70%]"
            />
            <span className="mt-2 block text-sm text-white/65">{APP_PHOTOS[id].name}</span>
          </li>
        ))}
      </ul>

      <AppSection id="widgets" title="Widgets for both screens">
        <p>
          The FaithWall Verse widget comes in small and medium for the Home Screen. On iOS 16 or later it also fits under
          the Lock Screen clock, or in the single line above it. The FaithWall Logo widget shows a cross and the reference.
        </p>
        <p>
          Your widget shows the verse you picked. With Auto-rotate verses on, it brings a new one by itself.{' '}
          <Link to="/help#widget" className={APP_LINK}>How to add the widget</Link>
        </p>
      </AppSection>

      <AppSection id="setup" title="Set-up, shown tap by tap" aside={<AppShot id="there-it-is" />}>
        <p>
          A drawn iPhone inside the app shows every tap before you make it, for the iOS version you have. If your verse is
          ever missing, tap the line under it. FaithWall tries again, names the reason and gives you one button to fix it.
        </p>
        <p>
          <Link to="/help" className={APP_LINK}>Read the set-up steps and help</Link>
        </p>
      </AppSection>

      <AppSection id="limits" title="What it can’t do">
        <ul className="list-disc space-y-2 pl-5 marker:text-brand">
          <li>Apple doesn’t let any app change the wallpaper alone, so FaithWall works with Apple’s Shortcuts app.</li>
          <li>The wallpaper can’t change every hour or each time you unlock. The widget can change every hour.</li>
          <li>It is made for the iPhone, on {facts.minIOSText}. There is no iPad, Mac or Apple Watch version.</li>
          <li>It has no audio Bible, reading plans, devotionals or commentary.</li>
          <li>There is no account, so your verses stay on your iPhone and don’t sync to another one.</li>
        </ul>
      </AppSection>

      <AppNudge campaign="web-site" variant="install" placement="end" className="mt-16" />
    </AppPage>
  );
}
