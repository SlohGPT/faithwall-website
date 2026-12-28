/**
 * Photographs from the app's Faith Wallpapers (FaithWall 3.0), as small WebP files in public/app/photos.
 * `name` is the name the app gives the picture.
 */
export const APP_PHOTOS = {
  'three-crosses': { file: 'three-crosses', name: 'Three Crosses' },
  'evening-shore': { file: 'evening-shore', name: 'Evening Shore' },
  'evening-prayer': { file: 'evening-prayer', name: 'Evening Prayer' },
  steadfast: { file: 'steadfast', name: 'Steadfast' },
  'unto-the-hills': { file: 'unto-the-hills', name: 'Unto the Hills' },
  'still-waters': { file: 'still-waters', name: 'Still Waters' },
  'above-the-clouds': { file: 'above-the-clouds', name: 'Above the Clouds' },
  'olive-branch': { file: 'olive-branch', name: 'Olive Branch' },
  'evening-tide': { file: 'evening-tide', name: 'Evening Tide' },
  'one-candle': { file: 'one-candle', name: 'One Candle' },
  'the-white-cross': { file: 'the-white-cross', name: 'The White Cross' },
  'firmly-rooted': { file: 'firmly-rooted', name: 'Firmly Rooted' },
} as const;

export type AppPhotoId = keyof typeof APP_PHOTOS;
export const APP_PHOTO_W = 540;
export const APP_PHOTO_H = 1173;
