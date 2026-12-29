import en from '../../data/i18n/en/home.json';
import { useCopy } from '../../i18n/LangContext';
import DeviceMockup from '../DeviceMockup';
import { SYSTEM_FONT, useLockDate } from '../showcase/utils';
import './reminder-scene.css';

/** A Lock Screen and the app's reminder, the notification drawn large across it. */
export default function ReminderScene() {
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
