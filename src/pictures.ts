// How every <Picture> on the site is made: AVIF with WebP behind it, at three widths.
export const picture = {
  formats: ['avif' as const],
  fallbackFormat: 'webp' as const,
  widths: [400, 700, 1000],
};
