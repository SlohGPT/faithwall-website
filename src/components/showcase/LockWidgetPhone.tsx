import DeviceMockup from '../DeviceMockup';
import type { ShowcaseVerse } from '../../data/showcaseVerses';
import FaithWallWidget from './FaithWallWidget';
import Wallpaper from './Wallpaper';
import { SYSTEM_FONT, useLockDate } from './utils';

/** A Lock Screen with the clock and, under it, the FaithWall Verse widget (accessory rectangle). */
export default function LockWidgetPhone({ verse, photo = 'evening-shore' }: { verse: ShowcaseVerse; photo?: string }) {
  const date = useLockDate();
  return (
    <DeviceMockup device="iphone" width={1290} height={2796} showUi uiTone="light" dateLabel={date} variant="showcase">
      <Wallpaper variant={`photo:${photo}`} />
      <div className="absolute inset-0" style={{ background: 'rgba(0,0,0,0.14)' }} />
      <div className="absolute inset-x-0 flex justify-center text-white" style={{ top: '57cqw', fontFamily: SYSTEM_FONT }}>
        <FaithWallWidget size="rectangular" verse={verse} />
      </div>
    </DeviceMockup>
  );
}
