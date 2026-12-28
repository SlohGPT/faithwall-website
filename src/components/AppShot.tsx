import { APP_SHOTS, type AppShotId } from '../data/appShots';

/** A real screenshot of the app in a plain rounded frame. Renders nothing while the picture is not in src/data/appShots.ts. */
export default function AppShot({ id, className = '' }: { id: AppShotId; className?: string }) {
  const shot = APP_SHOTS[id];
  if (!shot) return null;
  return (
    <figure className={`mx-auto w-full max-w-[240px] ${className}`}>
      <img
        src={shot.src}
        alt={shot.alt}
        width={shot.width}
        height={shot.height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-[28px] border border-white/10"
      />
    </figure>
  );
}
