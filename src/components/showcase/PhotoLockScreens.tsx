import type { CSSProperties } from 'react';
import { useShowcaseVerses } from '../../data/showcaseVerses';
import { APP_PHOTOS, type AppPhotoId } from '../../data/appPhotos';
import AppLockScreen from './AppLockScreen';

/**
 * Three Lock Screens side by side, each with a photograph from the app and a verse from the site's own list. The verse is
 * white: use only photographs that are dark behind it (firmly-rooted, three-crosses, one-candle).
 */
export default function PhotoLockScreens({
  photos,
  verses: order,
}: {
  photos: [AppPhotoId, AppPhotoId, AppPhotoId];
  /** Positions in the home page's verse list (src/data/i18n/<lang>/home.json `verses`). */
  verses: [number, number, number];
}) {
  const verses = useShowcaseVerses();
  return (
    <div aria-hidden="true" className="mx-auto flex max-w-3xl items-start justify-center sm:gap-[3%]">
      {photos.map((id, i) => (
        <div key={id} style={{ '--i': i } as CSSProperties} className={`lc-up w-[36%] max-w-[230px] sm:w-[30%] ${i === 1 ? 'relative z-10 -mx-[4%] sm:mx-0' : 'mt-6 sm:mt-10'}`}>
          <AppLockScreen verse={verses[order[i]]} wallpaper={`photo:${APP_PHOTOS[id].file}`} veil />
        </div>
      ))}
    </div>
  );
}
