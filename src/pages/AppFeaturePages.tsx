import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import AppNudge from '../components/AppNudge';
import AppPage, { APP_LINK, AppSection, Steps } from '../components/AppPage';
import { TryStage } from '../components/TryApp';
import { BigOrSmall, DailyVerse, DailyVerseEnabled, WidgetAdd, YourVerses } from '../components/app-demo/GuideScreens';
import LockWidgetPhone from '../components/showcase/LockWidgetPhone';
import FaithWallWidget from '../components/showcase/FaithWallWidget';
import { useShowcaseVerses } from '../data/showcaseVerses';
import { APP_PHOTOS, APP_PHOTO_H, APP_PHOTO_W, type AppPhotoId } from '../data/appPhotos';

/*
 * One page per feature of the app, under /features. Facts: docs/app-facts.md. The guides on the blog answer the search
 * questions; these pages only say what FaithWall itself does, so the two don't compete.
 */
const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-white">{children}</strong>;

const PAGES: [string, string, string][] = [
  ['/features/change-your-verse', 'Change your verse', 'By feeling, by search, or in your own words'],
  ['/features/daily-verse', 'The daily verse', 'A new one each morning on iOS 27'],
  ['/features/wallpapers', 'Faith Wallpapers', '32 pictures, 13 fonts, or your own photo'],
  ['/features/widgets', 'Widgets', 'Small, under the clock or on the Home Screen'],
];

function End() {
  const { pathname } = useLocation();
  return (
    <>
      <nav aria-label="More features" className="mt-20 border-t border-white/10">
        {PAGES.filter(([path]) => path !== pathname.replace(/\/$/, '')).map(([path, name, text]) => (
          <Link key={path} to={path} className="group flex min-h-[72px] items-center justify-between gap-6 border-b border-white/10 py-4">
            <span>
              <span className="block text-lg font-semibold text-white transition-colors group-hover:text-brand-light">{name}</span>
              <span className="mt-0.5 block text-white/60">{text}</span>
            </span>
            <span aria-hidden="true" className="text-2xl text-white/35 transition-colors group-hover:text-brand-light">›</span>
          </Link>
        ))}
      </nav>
      <AppNudge campaign="web-site" variant="install" placement="end" className="mt-16" />
    </>
  );
}
const PARENT = { label: 'Features', to: '/features' };
const phone = 'mx-auto w-[min(70vw,260px)]';

export function ChangeYourVerse() {
  return (
    <AppPage
      path="/features/change-your-verse"
      title="Change Your Verse in FaithWall: Try It Here"
      description="Pick a Bible verse by how you feel, search for one, or write your own, and see it on the Lock Screen. A drawn FaithWall app you can use on this page."
      crumb="Change your verse"
      parent={PARENT}
      h1="Change your verse"
      intro={<p>This iPhone works. Pick how you feel, tap a verse, then tap Make It Mine.</p>}
    >
      <TryStage />
      <AppSection id="feeling" title="Start with how you are">
        <p>
          Under <B>How are you today?</B> there are four lines: When I’m anxious, Hope in a hard season, God is near, and
          Strength. Each one opens a list of 30 verses, the best known first. A tap shows the verse on an iPhone with your own
          picture.
        </p>
      </AppSection>
      <AppSection id="search" title="Or go to the verse you know">
        <p>
          Type a reference, such as John 3:16, or a word you remember. <B>All books</B> lets you browse by book and chapter.
          The Bible translation sits next to the search field, so you can switch it in the same place.
        </p>
      </AppSection>
      <AppSection id="own-words" title="Or write your own">
        <p>
          <B>Write my own</B> takes any words: a prayer, a line from a sermon, a verse in a translation the app doesn’t have.
          It needs the words and where they are from.
          With <B>Edit Verse Text</B> you can shorten a long verse before you set it.
        </p>
      </AppSection>
      <AppSection id="keep" title="Nothing changes until you say so">
        <p>
          You see the verse on your own Lock Screen picture first. <B>Make It Mine</B> sets it. If you close the page before
          that, your old verse stays.
        </p>
      </AppSection>
      <End />
    </AppPage>
  );
}

export function DailyVerseFeature() {
  return (
    <AppPage
      path="/features/daily-verse"
      title="The Daily Verse in FaithWall: iOS 27 and Older"
      description="On iOS 27, FaithWall can put a new Bible verse on your Lock Screen at 6:00 every morning. How you switch it on once, and what changes on older iPhones."
      crumb="Daily verse"
      parent={PARENT}
      h1="A new verse every morning"
      intro={
        <p>
          On iOS 27, a new verse can be waiting on your Lock Screen when you wake up. FaithWall changes it at 6:00,
          even while the iPhone is locked.
        </p>
      }
    >
      <div className="mt-14 grid gap-10 sm:grid-cols-2">
        <div className={phone}><DailyVerse /></div>
        <div className={`${phone} max-sm:hidden`}><DailyVerseEnabled /></div>
      </div>
      <AppSection id="switch-on" title="You switch it on once">
        <Steps
          items={[
            <>In FaithWall, open <B>Settings</B>. Under <B>Wallpaper Settings</B>, turn on <B>A new verse each day</B>.</>,
            <>Tap <B>Switch on the daily time</B>. Apple’s Shortcuts app opens.</>,
            <>Tap <B>Edit</B>, then the blue arrow next to the time.</>,
            <>Turn on <B>Enabled</B>, and go back to FaithWall.</>,
          ]}
        />
        <p>If another Lock Screen is showing at that moment, FaithWall leaves it alone.</p>
      </AppSection>
      <AppSection id="older" title="On iOS 16 to 26">
        <p>
          The wallpaper doesn’t change by the clock there. With <B>A new verse each day</B> on, your first tap on{' '}
          <B>Update Wallpaper Now</B> each day brings the next verse. The{' '}
          <Link to="/features/widgets" className={APP_LINK}>widget</Link> does change by itself, once a day, every 8 hours or
          every hour.
        </p>
      </AppSection>
      <AppSection id="lists" title="You choose where the verses come from" aside={<YourVerses />}>
        <p>
          The everyday list has 365 verses, one for each day of the year. Or let the next verses come from a list of 30: When
          I’m anxious, Hope in a hard season, God is near, or Strength.
        </p>
        <p>For Lent 2027 there is a list from Ash Wednesday to Easter Sunday. All of them appear in the translation you use.</p>
      </AppSection>
      <AppSection id="one-verse" title="One verse for a whole season">
        <p>Leave the daily change off, and your verse stays until you choose another. That is how the app starts.</p>
      </AppSection>
      <End />
    </AppPage>
  );
}

export function WallpapersFeature() {
  return (
    <AppPage
      path="/features/wallpapers"
      title="Faith Wallpapers in the FaithWall iPhone App"
      description="The pictures inside the FaithWall app: crosses, hills, quiet water and a single candle, with your verse on top. Plus fonts, sizes, colors and your own photos."
      crumb="Wallpapers"
      parent={PARENT}
      h1="Pictures that fit the words"
      intro={<p>32 Faith Wallpapers come with the app. They are calm on purpose, so the verse is what you read first.</p>}
    >
      <ul className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {(Object.keys(APP_PHOTOS) as AppPhotoId[]).map((id) => (
          <li key={id}>
            <img
              src={`/app/photos/${APP_PHOTOS[id].file}.webp`}
              alt={`${APP_PHOTOS[id].name}, a Faith Wallpaper in the FaithWall app`}
              width={APP_PHOTO_W}
              height={APP_PHOTO_H}
              loading="lazy"
              decoding="async"
              className="aspect-[9/16] h-auto w-full rounded-[22px] object-cover object-[50%_70%]"
            />
            <span className="mt-2 block text-sm text-white/65">{APP_PHOTOS[id].name}</span>
          </li>
        ))}
      </ul>
      <AppSection id="own" title="Your photo, or just a color">
        <p>
          Pick a photo from your library, one of 12 gradients, or any plain color. To see your verse on a picture before you
          have the app, try the <Link to="/bible-verse-wallpaper-maker" className={APP_LINK}>wallpaper maker</Link>.
        </p>
      </AppSection>
      <AppSection id="text" title="Words you can read">
        <p>
          Under <B>Text Style</B> you choose from 13 fonts and set the size, color, shadow and alignment. On a busy photo, a
          background behind the text keeps it clear. If you use Lock Screen widgets, one switch moves the verse to leave room
          for them.
        </p>
      </AppSection>
      <End />
    </AppPage>
  );
}

/** A widget at a size where its words can be read (its sizes are parts of the box width). */
function HomeWidget({ size, name, text }: { size: 'small' | 'medium'; name: string; text: string }) {
  const verse = useShowcaseVerses()[0];
  return (
    <figure className="w-full max-w-[380px]">
      <div aria-hidden="true" className="flex justify-center" style={{ containerType: 'inline-size' }}>
        <FaithWallWidget size={size} verse={verse} />
      </div>
      <figcaption className="mt-4 text-center text-white/60"><B>{name}</B><span className="block text-sm">{text}</span></figcaption>
    </figure>
  );
}

export function WidgetsFeature() {
  const verse = useShowcaseVerses()[0];
  return (
    <AppPage
      path="/features/widgets"
      title="FaithWall Widgets for Lock Screen and Home Screen"
      description="The FaithWall widget shows your Bible verse under the iPhone clock or on the Home Screen, and can change by itself once you turn on Auto-rotate verses."
      crumb="Widgets"
      parent={PARENT}
      h1="Your verse, small"
      intro={<p>Keep the wallpaper you love. The widget shows your verse under the clock or on the Home Screen.</p>}
    >
      <div className="mt-14 grid items-center gap-12 md:grid-cols-2">
        <figure className={phone}>
          <LockWidgetPhone verse={verse} photo="three-crosses" />
          <figcaption className="mt-4 text-center text-white/60"><B>Lock Screen</B><span className="block text-sm">Under the clock, on iOS 16 or later</span></figcaption>
        </figure>
        <div className="flex flex-col items-center gap-12">
          <HomeWidget size="medium" name="Home Screen, medium" text="Room for a longer verse" />
          <HomeWidget size="small" name="Home Screen, small" text="A short verse in a square" />
        </div>
      </div>
      <AppSection id="changes" title="It can change by itself">
        <p>
          In FaithWall, open <B>Settings</B>. Under <B>Widget</B>, turn on <B>Auto-rotate verses</B> and choose daily, every 8
          hours or every hour. This works on every iOS version that has the widget, not only on iOS 27. With the switch off,
          the widget keeps the verse you picked.
        </p>
      </AppSection>
      <AppSection id="add" title="Add it to your Lock Screen" aside={<WidgetAdd />}>
        <Steps
          items={[
            <>Touch and hold the Lock Screen, then tap <B>Customize</B>.</>,
            <>If your iPhone asks which screen, tap <B>Lock Screen</B>.</>,
            <>Tap the empty area below the clock.</>,
            <>Find <B>FaithWall</B>, add <B>FaithWall Verse</B> and tap <B>Done</B>.</>,
          ]}
        />
        <p>
          There is also a single line above the clock, and a FaithWall Logo widget with a cross and the reference. More on
          sizes and places: <Link to="/blog/bible-verse-widget-iphone" className={APP_LINK}>the Bible verse widget guide</Link>.
        </p>
      </AppSection>
      <AppSection id="big-or-small" title="Big or small, you can switch" aside={<BigOrSmall />}>
        <p>
          The app asks at the start whether you want the verse big, as your wallpaper, or small, as a widget. To change it
          later, tap <B>Change Setup Mode</B> in Settings. Your verse and your look stay.
        </p>
      </AppSection>
      <End />
    </AppPage>
  );
}
