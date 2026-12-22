/**
 * Filters out legacy/stock demo video and placeholder image URLs so they never
 * render on the live website even if previously cached in MongoDB site content.
 */

const LEGACY_VIDEO_PATTERNS = [
  'w3schools.com/html/mov_bbb',
  'w3schools.com/tags/movie',
  'interactive-examples.mdn.mozilla.net/media/cc0-videos',
  'media.w3.org/2010/05/sintel',
];

const LEGACY_IMAGE_PATTERNS = [
  'images.unsplash.com/',
  'the-role-of-hygienic-homogenization-in-the-pharmaceutical-industry',
];

export function isLegacyVideo(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return LEGACY_VIDEO_PATTERNS.some((pat) => lower.includes(pat));
}

export function isLegacyImage(url) {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return LEGACY_IMAGE_PATTERNS.some((pat) => lower.includes(pat));
}

export function cleanVideoUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || isLegacyVideo(trimmed)) return '';
  return trimmed;
}

export function cleanImageUrl(url) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || isLegacyImage(trimmed)) return '';
  return trimmed;
}
