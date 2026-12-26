// The shared facts. Each one lives here and nowhere else.

const store =
  'https://chromewebstore.google.com/detail/profiletopdf/gpbgffnegobikooiplkloaecihcdeehd';

export const site = {
  name: 'ProfileToPDF',
  domain: 'profiletopdf.com',
  url: 'https://profiletopdf.com',
  email: 'profiletopdf@gmail.com',
  maker: 'Nikola Radović',
  /** The store page, without a tag. Buttons use `storeLink`. */
  store,
  /** The version of the extension the site was checked against, and when. */
  extension: { version: '1.7.1', checked: '2026-12-26' },
  /** The oldest Chrome the extension runs in. */
  chrome: 138,
  /** The website ID is shared with another site, so `domains` keeps the counter to this one. */
  counter: {
    src: 'https://cloud.umami.is/script.js',
    websiteId: '110cc8f6-4800-4f0d-930b-2c3fd7026b46',
    domains: 'profiletopdf.com',
  },
} as const;

/** The store page, tagged so the store's own statistics show which page sent the visitor. */
export function storeLink(campaign: string): string {
  const tag = new URLSearchParams({
    utm_source: 'website',
    utm_medium: 'site',
    utm_campaign: campaign,
  });
  return `${store}?${tag}`;
}

/** 2026-12-22 as "December 22, 2026". */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' }).format(
    new Date(date),
  );
}
