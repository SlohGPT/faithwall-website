import en from '../../data/i18n/en/home.json';
import { useShowcaseVerses } from '../../data/showcaseVerses';
import { useCopy } from '../../i18n/LangContext';
import DeviceMockup from '../DeviceMockup';
import AppLockScreen from '../showcase/AppLockScreen';
import { SYSTEM_FONT, useLockDate } from '../showcase/utils';

/* The big phones and photographs of the wide home page. All decoration; the words are in the sections themselves. */

const photo = (name: string) => ({ src: `/app/${name}.webp`, media: '(min-width:744px)' });

/** Three of the app's photographs as Lock Screens, the middle one large. */
export function PhoneTrio({ shots, className }: { shots: { photo: string; verse: number }[]; className: string }) {
  const verses = useShowcaseVerses();
  return (
    <div className={className}>
      {shots.map((s) => (
        <div key={s.photo}>
          <AppLockScreen verse={verses[s.verse]} wallpaper="night" photo={photo(s.photo)} />
        </div>
      ))}
    </div>
  );
}

/** A Lock Screen and the app's reminder, the notification drawn large across it. */
export function ReminderScene() {
  const t = useCopy('home', en).features.art.notification;
  const date = useLockDate();
  return (
    <div className="fw-reminder">
      <div className="fw-reminder-phone">
        <DeviceMockup device="iphone" width={1290} height={2796} showUi uiTone="light" dateLabel={date} variant="showcase">
          <img src="/app/scenes/wp-above-the-clouds.webp" alt="" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        </DeviceMockup>
      </div>
      <div className="fw-notification" style={{ fontFamily: SYSTEM_FONT }}>
        <img src="/icon-app-180.png" alt="" width={180} height={180} decoding="async" />
        <div>
          <p>
            <b>FaithWall</b>
            <span>{t.time}</span>
          </p>
          <p>
            <b>{t.title}</b>
          </p>
          <p>{t.body}</p>
        </div>
      </div>
    </div>
  );
}

const STRIP = ['steadfast', 'above-the-clouds', 'evening-prayer', 'evening-shore', 'unto-the-hills', 'the-white-cross', 'firmly-rooted'];

/** The app's wallpapers, edge to edge. */
export function WallStrip() {
  return (
    <div className="fw-strip">
      {STRIP.map((name) => (
        <img
          key={name}
          srcSet={`/app/photos/${name}.webp 540w, /app/scenes/wp-${name}.webp 760w`}
          sizes="(min-width:1800px) 15vw, 270px"
          src={`/app/photos/${name}.webp`}
          alt=""
          width={540}
          height={1173}
          decoding="async"
        />
      ))}
    </div>
  );
}

/** The last call: the candle once more, and the sunset on the phone. */
export function LastPhone() {
  const verses = useShowcaseVerses();
  return (
    <div className="fw-last">
      <div className="fw-last-phone">
        <AppLockScreen verse={verses[4]} wallpaper="night" photo={photo('hero/shore')} />
      </div>
      {/* the hero's candle */}
      <img
        srcSet="/app/hero/pillar-720.webp 720w, /app/hero/pillar-1157.webp 1157w"
        sizes="210px"
        src="/app/hero/pillar-720.webp"
        alt=""
        width={1157}
        height={2043}
        decoding="async"
        className="fw-last-candle"
      />
      <div className="fw-last-flame" />
    </div>
  );
}
