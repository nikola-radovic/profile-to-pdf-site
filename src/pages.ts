// The list of pages. The header, the footer, the sitemap, the structured data
// and the tests read it. To add a page: one entry here and one file in src/pages/.
import { site } from './site.ts';

export type PageId =
  | 'home'
  | 'save-to-pdf'
  | 'tailor'
  | 'templates'
  | 'about'
  | 'privacy'
  | 'not-found';

export interface Page {
  id: PageId;
  /** The address, with its slashes. */
  path: string;
  /** At most 60 characters. */
  title: string;
  /** At most 155 characters. */
  description: string;
  /** The tag on this page's store links. */
  campaign: string;
  /** Its name in the header. Without one, the header leaves it out. */
  menu?: string;
  /** Its name in the footer and in the breadcrumb. Without one, the footer leaves it out. */
  footer?: string;
  published: string;
  modified: string;
  /** When somebody last checked the page's facts, on pages that show that date. */
  checked?: string;
  /** Which structured data the page gets. */
  data: 'app' | 'article' | 'page' | 'none';
  /** A planned page is not finished: links to it are plain text, and search engines are kept out. */
  status: 'live' | 'planned';
  /** The 1200 x 630 link-preview picture in public/. `npm run previews` makes it. */
  preview?: { src: string; alt: string };
}

const preview = (id: PageId) => ({
  src: `/og/${id}.png`,
  alt: "The page's headline beside page one of Alex Morgan's finished resume",
});

export const pages: readonly Page[] = [
  {
    id: 'home',
    path: '/',
    title: 'LinkedIn Profile to PDF Resume, Free: ProfileToPDF',
    description:
      'Turn your LinkedIn profile into a PDF resume you can edit. A free Chrome extension with no account and no watermark. Runs on your device by default.',
    campaign: 'home',
    footer: 'Home',
    published: '2026-12-22',
    modified: '2026-12-24',
    checked: '2026-12-22',
    data: 'app',
    status: 'live',
    preview: preview('home'),
  },
  {
    id: 'templates',
    path: '/resume-templates/',
    title: 'Single-Column Resume Templates and More, Free PDF',
    description:
      'Five free resume templates, three of them single-column. Open each finished PDF, then fill one from your LinkedIn profile. No watermark.',
    campaign: 'templates',
    menu: 'Templates',
    footer: 'Resume templates',
    published: '2026-12-22',
    modified: '2026-12-24',
    data: 'page',
    status: 'live',
    preview: preview('templates'),
  },
  {
    id: 'tailor',
    path: '/tailor-resume-to-job-description/',
    title: 'Tailor Your Resume to a Job Description, Free',
    description:
      'Compare your resume with a job description, see what is missing, and approve every change. It asks before it adds a skill. Free, no account.',
    campaign: 'tailor',
    menu: 'Tailor to a job',
    footer: 'Tailor to a job description',
    published: '2026-12-22',
    modified: '2026-12-24',
    data: 'article',
    status: 'live',
    preview: preview('tailor'),
  },
  {
    id: 'save-to-pdf',
    path: '/linkedin-save-to-pdf/',
    title: "LinkedIn Save to PDF: Where It Is and Why It's Missing",
    description:
      "Find LinkedIn's Save to PDF button, see why it may be missing or not working, and turn the file it gives you into a resume you can edit.",
    campaign: 'save-to-pdf',
    menu: 'Save to PDF help',
    footer: 'LinkedIn Save to PDF',
    published: '2026-12-22',
    modified: '2026-12-24',
    checked: '2026-12-22',
    data: 'article',
    status: 'live',
    preview: preview('save-to-pdf'),
  },
  {
    id: 'about',
    path: '/about/',
    title: 'About ProfileToPDF: Who Makes It and How to Check It',
    description:
      'Who makes ProfileToPDF, what can leave your device, what each permission is for, and how to check it yourself in Chrome.',
    campaign: 'about',
    menu: 'About',
    footer: 'About',
    published: '2026-12-22',
    modified: '2026-12-22',
    data: 'page',
    status: 'live',
    preview: preview('about'),
  },
  {
    id: 'privacy',
    path: '/privacy/',
    title: 'Privacy Policy: ProfileToPDF Extension and Website',
    description:
      'What the ProfileToPDF extension and this website store, what they send, to whom, and how to turn it off.',
    campaign: 'privacy',
    footer: 'Privacy',
    published: '2026-12-22',
    modified: '2026-12-22',
    data: 'page',
    status: 'live',
    preview: preview('privacy'),
  },
  {
    id: 'not-found',
    path: '/404.html',
    title: 'Page Not Found: ProfileToPDF',
    description:
      'This page does not exist. Find the LinkedIn to PDF resume extension, the templates and the guides here.',
    campaign: 'not-found',
    published: '2026-12-22',
    modified: '2026-12-22',
    data: 'none',
    status: 'live',
  },
];

export function getPage(id: PageId): Page {
  const page = pages.find((entry) => entry.id === id);
  if (!page) throw new Error(`pages.ts has no page "${id}"`);
  return page;
}

/** The full address, for canonical links, the sitemap and structured data. */
export function address(page: Page): string {
  return site.url + page.path;
}

/** Whether search engines may list the page. The sitemap holds exactly these. */
export function inSearch(page: Page): boolean {
  return page.status === 'live' && page.id !== 'not-found';
}
