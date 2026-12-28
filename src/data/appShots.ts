/**
 * Real screenshots of FaithWall 3.0 for /features and /help. Empty until the pictures of the released build are there:
 * put the WebP into public/app/shots and add its line here, and the page shows it at its place. Never a drawn screen.
 */
export type AppShotId =
  | 'pick-your-look'
  | 'add-the-shortcut'
  | 'tap-allow'
  | 'there-it-is'
  | 'daily-verse'
  | 'daily-verse-enabled'
  | 'your-verses'
  | 'faith-wallpapers'
  | 'line-under-verse'
  | 'help-result';

export interface Shot {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const APP_SHOTS: Partial<Record<AppShotId, Shot>> = {};
