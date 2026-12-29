import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import AppPage, { APP_LINK, AppSection, Steps } from '../components/AppPage';
import { AddShortcut, DailyVerseEnabled, HelpResult, TapAllow, ThereItIs, WidgetAdd } from '../components/app-demo/GuideScreens';
import facts from '../data/facts.json';

// Facts on this page: docs/app-facts.md (button names are the English app's, FaithWall 3.0).
const B = ({ children }: { children: ReactNode }) => <strong className="font-semibold text-white">{children}</strong>;

const CAUSES: [string, ReactNode][] = [
  ['A question is still waiting', <>Look at the very top of the screen and tap <B>Allow</B>. This is the usual reason when the update takes too long.</>],
  ['“Don’t Allow” was tapped', <>Open the help in the app and try again. Your iPhone asks once more; tap <B>Allow</B> each time.</>],
  ['The shortcut is missing', <>It was deleted or never added. The help adds it again.</>],
  ['The Shortcuts app is missing', <>It is Apple’s own app. Get it from the App Store, then try again.</>],
  ['Another Lock Screen is in front', <>Lock the iPhone, touch and hold the screen, swipe to the one with your verse and tap it.</>],
];

const QUESTIONS: [string, ReactNode][] = [
  ['Why does FaithWall need the Shortcuts app?', <>iOS doesn’t let an app set the wallpaper. Apple’s Shortcuts app is allowed to, so FaithWall makes the picture and the shortcut puts it on your Lock Screen.</>],
  ['Does it work without internet?', <>Yes, once your Bible translation is on the iPhone. Some translations download the first time you pick them.</>],
  ['Can I use my own photo or my own words?', <>Yes. Pick a photo from your library when you choose the look. For your own words, tap <B>Write my own</B> on the page <B>Change your verse</B>.</>],
  ['The text is too small. Can I change it?', <>Yes. Open <B>Settings</B>, then <B>Text Style</B>, move the size slider and tap <B>Update Wallpaper Now</B>. Very long verses are made smaller so they fit.</>],
  ['I changed the Bible, but my Lock Screen shows the old words.', <>The picture keeps the old words until the next update. Tap <B>Put it on my Lock Screen</B> on Home, or <B>Update Wallpaper Now</B> in Settings.</>],
  ['I have a new iPhone and my verses are gone.', <>FaithWall has no account, so your verses don’t move to a new iPhone by themselves. Unless you restored a backup, choose your verse again and set it up once more.</>],
  ['How do I take the verse off my Lock Screen?', <>Touch and hold the Lock Screen and swipe to another wallpaper. If the daily verse is on, also turn off <B>A new verse each day</B> in FaithWall and the time in the shortcut.</>],
];

/** The three moments of the set-up people stop at, as the app draws them. */
function SetupPictures() {
  const steps: [string, ReactNode][] = [
    ['Tap Add Shortcut', <AddShortcut />],
    ['Tap Allow, twice', <TapAllow />],
    ['There it is', <ThereItIs />],
  ];
  return (
    <ul className="mb-8 grid grid-cols-3 gap-3 sm:gap-6">
      {steps.map(([name, picture]) => (
        <li key={name} className="text-center">
          {picture}
          <span className="mt-3 block text-sm leading-snug text-white/70">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function AppHelp() {
  return (
    <AppPage
      path="/help"
      title="FaithWall Help: Set-Up for iOS 27, 26 and Older"
      description="Set up FaithWall step by step on your iOS version, switch on the daily verse, add the widget, and fix a verse that is not showing on your Lock Screen."
      crumb="Help"
      h1="FaithWall help"
      installBar={false}
      intro={
        <p>
          The app shows you every tap on a drawn iPhone. These are the same steps to read. To see your iOS version, open
          the iPhone’s Settings, then General, then About.
        </p>
      }
      jump={[
        { id: 'not-showing', label: 'Verse not showing' },
        { id: 'ios-27-26', label: 'Set-up: iOS 27 and 26' },
        { id: 'ios-18', label: 'iOS 18, 17 and 16' },
        { id: 'ios-15', label: 'iOS 15' },
        { id: 'daily-verse', label: 'Daily verse' },
        { id: 'widget', label: 'Widget' },
        { id: 'blurry', label: 'Blurry screen' },
        { id: 'questions', label: 'Questions' },
      ]}
    >
      <AppSection id="not-showing" title="Your verse is not showing" aside={<HelpResult />}>
        <p>
          Open FaithWall and tap the line under your verse, <B>Not there? Fix it</B>. You can also go to <B>Settings</B> and
          tap <B>Wallpaper not showing?</B> The app tries again, names the reason and gives you one button for it. These
          are the usual ones:
        </p>
        <dl className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
          {CAUSES.map(([k, v]) => (
            <div key={k} className="p-4">
              <dt className="font-semibold text-white">{k}</dt>
              <dd className="mt-1">{v}</dd>
            </div>
          ))}
        </dl>
        <p>If you use the widget, the app’s help shows you the widget steps again.</p>
      </AppSection>

      <AppSection id="ios-27-26" title="Set-up on iOS 27 and iOS 26">
        <SetupPictures />
        <Steps
          items={[
            <>Under <B>Pick your look</B>, choose a picture, a color or your own photo. Tap <B>Looks good</B>.</>,
            <>Tap <B>Add it</B>. Apple’s Shortcuts app opens. Tap the blue <B>Add Shortcut</B> button.</>,
            <>Go back: tap <B>FaithWall</B> at the very top left.</>,
            <>Tap <B>Put it on my Lock Screen</B>. Your iPhone asks two questions at the top. Tap <B>Allow</B> on both.</>,
            <>Stay in the app until it is done. Then swipe down from the top, in the middle, and look.</>,
          ]}
        />
        <p>
          The two questions are whether the shortcut may run actions from FaithWall, and whether it may set a wallpaper. If
          the iPhone says you already have this shortcut, tap <B>Cancel</B>. The one you have keeps working.
        </p>
      </AppSection>

      <AppSection id="ios-18" title="Set-up on iOS 18, 17 and 16">
        <p>On iOS 18, only the shortcut comes another way:</p>
        <Steps
          items={[
            <>Under <B>Pick your look</B>, choose your picture and tap <B>Looks good</B>.</>,
            <>Tap <B>Add it</B>. A page from Apple opens and offers the shortcut. Add it.</>,
            <>Go back to FaithWall and tap <B>Put it on my Lock Screen</B>.</>,
            <>Tap <B>Allow</B> each time your iPhone asks, then look at your Lock Screen.</>,
          ]}
        />
        <p>
          <B>On iOS 17 and 16</B> FaithWall uses the same kind of shortcut. Apple’s pages can look different there, so follow
          the drawn iPhone in the app.
        </p>
      </AppSection>

      <AppSection id="ios-15" title="Set-up on iOS 15">
        <p>
          On iOS 15 the shortcut can’t set a wallpaper. FaithWall saves the picture to your Photos instead, and you set it as
          your Lock Screen wallpaper from there. The app shows you how.
        </p>
      </AppSection>

      <AppSection id="daily-verse" title="Switch on a new verse every morning" aside={<DailyVerseEnabled />}>
        <p>On iOS 27, your wallpaper can change by itself at 6:00 every morning. You switch it on once:</p>
        <Steps
          items={[
            <>In FaithWall, open <B>Settings</B>, then <B>Wallpaper Settings</B>, and turn on <B>A new verse each day</B>.</>,
            <>Tap <B>Switch on the daily time</B>. The Shortcuts app opens.</>,
            <>Tap <B>Edit</B>, then the blue arrow next to the time.</>,
            <>Turn on <B>Enabled</B>, and go back to FaithWall.</>,
          ]}
        />
        <p>
          It works while the iPhone is locked. If another Lock Screen is showing at that moment, FaithWall leaves it alone.
        </p>
        <p>
          <B>On iOS 16 to 26</B> the wallpaper doesn’t change by the clock. Turn on <B>A new verse each day</B>, and your
          first tap on <B>Update Wallpaper Now</B> each day brings the next verse.
        </p>
      </AppSection>

      <AppSection id="widget" title="Add the widget to your Lock Screen" aside={<WidgetAdd />}>
        <p>Lock Screen widgets need iOS 16 or later. The widget doesn’t need the shortcut.</p>
        <Steps
          items={[
            <>Swipe down from the top, then touch and hold the wallpaper. Tap <B>Customize</B>.</>,
            <>On iOS 16 to 18, your iPhone asks which screen. Tap <B>Lock Screen</B>, not Home Screen.</>,
            <>Tap the empty area below the clock.</>,
            <>Find <B>FaithWall</B>, add <B>FaithWall Verse</B> and tap <B>Done</B>.</>,
          ]}
        />
        <p>
          For a new verse without a tap, open <B>Settings</B> in FaithWall, then <B>Widget</B>, and turn on{' '}
          <B>Auto-rotate verses</B>. Choose daily, every 8 hours or every hour. More on sizes and places:{' '}
          <Link to="/blog/bible-verse-widget-iphone" className={APP_LINK}>the Bible verse widget guide</Link>.
        </p>
      </AppSection>

      <AppSection id="blurry" title="Blurry words or a blurry Home Screen">
        <p>
          <B>The words are blurry while the iPhone rests.</B> This is the Always On display. Open the iPhone’s Settings, then
          Display &amp; Brightness, then Always On Display. Turn <B>Show Wallpaper</B> on and <B>Blur Wallpaper Photo</B> off.
        </p>
        <p><B>The Home Screen is blurry.</B> Give it a plain color of its own:</p>
        <ul className="list-disc space-y-2 pl-5 marker:text-brand">
          <li><B>iOS 27:</B> touch and hold the Home Screen, tap the brush, then Edit Wallpaper, then Color.</li>
          <li><B>iOS 26:</B> touch and hold the Home Screen, tap Edit, then Edit Wallpaper, then Color.</li>
          <li><B>iOS 16 to 18:</B> touch and hold the Lock Screen, tap Customize, then Home Screen, then Color.</li>
        </ul>
      </AppSection>

      <AppSection id="questions" title="Common questions">
        <div className="space-y-6">
          {QUESTIONS.map(([q, a]) => (
            <div key={q}>
              <h3 className="text-lg font-semibold text-white">{q}</h3>
              <p className="mt-1.5">{a}</p>
            </div>
          ))}
        </div>
      </AppSection>

      <AppSection id="contact" title="Still stuck?">
        <p>
          Open <B>Settings</B>, then <B>Help</B> in the app and write to me, or send a mail to{' '}
          <a href={`mailto:${facts.contactEmail}`} className={APP_LINK}>{facts.contactEmail}</a>. I built FaithWall myself, and
          I read every message. Tell me your iPhone model and iOS version.
        </p>
        <p>Karol, who makes FaithWall</p>
        <p>
          New here? See <Link to="/features" className={APP_LINK}>what FaithWall does</Link>.
        </p>
      </AppSection>
    </AppPage>
  );
}
