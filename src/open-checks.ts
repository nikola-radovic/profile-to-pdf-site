// What still blocks publishing. `npm run ready` prints this list and fails while
// it holds anything. Remove an entry only when it is really done.

export interface OpenCheck {
  id: string;
  /** What must be true before the entry goes. */
  needs: string;
}

export const openChecks: readonly OpenCheck[] = [
  { id: 'extract', needs: 'Extract has read a full, real profile correctly, checked by hand.' },
  { id: 'tailor-button', needs: 'Tailor to this job has read real job pages correctly, checked by hand.' },
  { id: 'rewrite', needs: 'The rewritten sentence on the site is real output from the extension.' },
  { id: 'network', needs: 'The steps for checking what leaves the browser give the described result.' },
  { id: 'release', needs: 'The version in the Chrome Web Store has everything the site describes.' },
  { id: 'pictures', needs: 'The stand-in pictures are replaced with final ones.' },
  { id: 'previews', needs: 'Each page in the sitemap has its 1200 x 630 link-preview picture.' },
];
