// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { site } from './src/site.ts';

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  // The default, 'jsx', removes the space at a line break beside a link or a bold word.
  compressHTML: true,
  devToolbar: { enabled: false },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Hanken Grotesk',
      cssVariable: '--font-hanken',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          { src: ['./src/assets/fonts/hanken-grotesk.woff2'], weight: '400 800', style: 'normal' },
        ],
      },
    },
  ],
});
