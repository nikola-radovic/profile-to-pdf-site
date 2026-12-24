// How every <Picture> on the site is made: AVIF with WebP behind it, at up to four widths.
// The widest is for the screens of the extension on a sharp display.
export const picture = {
  formats: ['avif' as const],
  fallbackFormat: 'webp' as const,
  widths: [400, 700, 1000, 1500],
};
