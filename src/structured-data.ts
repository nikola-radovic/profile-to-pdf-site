// The JSON-LD of each page, made from pages.ts and site.ts.
// No FAQPage: Google no longer shows it. No rating: there are too few to show.
import { address, getPage, type Page } from './pages.ts';
import { site } from './site.ts';

const home = getPage('home');
const about = address(getPage('about'));

const maker = {
  '@type': 'Person',
  '@id': `${about}#maker`,
  name: site.maker,
  url: about,
};

const app = [
  { '@type': 'WebSite', '@id': `${site.url}/#website`, url: address(home), name: site.name },
  maker,
  {
    '@type': 'SoftwareApplication',
    '@id': `${site.url}/#app`,
    name: site.name,
    url: address(home),
    description:
      'A free Chrome extension that turns your LinkedIn profile into a PDF resume you can edit.',
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Windows, macOS, Linux, ChromeOS',
    browserRequirements: `Requires Google Chrome ${site.chrome} or later on a computer`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    author: { '@id': maker['@id'] },
  },
];

function article(page: Page) {
  return {
    '@type': 'Article',
    headline: page.title,
    description: page.description,
    url: address(page),
    mainEntityOfPage: address(page),
    datePublished: page.published,
    dateModified: page.modified,
    author: maker,
    ...(page.preview && { image: site.url + page.preview.src }),
  };
}

function breadcrumb(page: Page) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [home, page].map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: entry.footer ?? entry.title,
      item: address(entry),
    })),
  };
}

/** The page's JSON-LD as text, or null for a page that gets none. */
export function structuredData(page: Page): string | null {
  const graph = {
    app: () => app,
    article: () => [article(page), breadcrumb(page)],
    page: () => [breadcrumb(page)],
    none: () => null,
  }[page.data]();
  return graph && JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
}
