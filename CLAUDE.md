# ProfileToPDF website

The website of ProfileToPDF, a free Chrome extension that turns a LinkedIn profile
into a PDF resume. Astro, plain CSS, one small script. It is published to GitHub
Pages at https://profiletopdf.com.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | The site while you work |
| `npm run typecheck` | Checks the code |
| `npm test` | Builds the site, then checks the built pages |
| `npm run ready` | Lists what blocks publishing, and fails while there is anything |
| `npm run policy -- <extension folder>` | Copies the privacy policy from the extension's repository |
| `npm run previews` | Builds the site, then makes each page's link-preview picture with the installed Chrome |
| `npm run build`, `npm run preview` | Builds the site, shows the built site |
| `node scripts/compare-text.mjs <approved.html> <built.html>` | Every difference in visible text |

`npm test` ends with 1 for a failed check and with 2 for a broken build.

## Folders

- `src/pages.ts`: the list of pages. Header, footer, sitemap, structured data and
  tests read it.
- `src/site.ts`: the shared facts, such as the store address and the version.
- `src/resumes.ts`: the five templates, each with its picture and its sample PDF.
- `src/pictures.ts`: the formats and widths of every picture.
- `src/open-checks.ts`: what still blocks publishing.
- `src/structured-data.ts`: the data for search engines.
- `src/policy/`: the privacy policy and where it came from. `npm run policy` writes
  both files. A test fails when the text is changed by hand.
- `src/layouts/Base.astro`: head, header, closing band, footer.
- `src/components/`: `StoreButton`, `PageLink`, and the parts pages share.
- `src/pages/`: one file per address.
- `src/site.css`: the whole look. `DESIGN.md` explains it.
- `src/assets/`: pictures that Astro makes smaller, and the font.
- `public/`: files that go out as they are.
- `tests/site.test.mjs`: the checks.

Each fact lives in one place. Do not write a version, a date, an address or a page
title a second time.

## How to add a page

1. Add its entry to `src/pages.ts`.
2. Create its file in `src/pages/`. Wrap it in `<Base page="...">`.
3. Link to our own pages with `PageLink`. While a page is planned, its links are
   plain text. They become links by themselves.
4. Link to the store with `StoreButton`. Give each one its own position.
5. Set the page's status to `live`.
6. Choose its resume in `scripts/previews.mjs`, add `preview` to its entry, and run
   `npm run previews`. Do that again when a headline changes.
7. Go through "Page done" below.

The tests cover the new page without a change.

## Rules

- Every run starts from `main` with all tests passing. If that is not so, stop.
- This repository is public. No committed file, ticket or lesson names a path
  outside it or quotes the plans.
- The design is approved. Match it, do not improve it.
- Approved words stay as they are. If one is untrue or does not fit, report it.
- A new package is the owner's decision. So is a request to any host except the
  counter.
- This is not a React project. Rules about scenes, stores, React Query or i18n do
  not apply.
- Publishing is the owner's job. Stop at the commit.

## Never write

- "free forever"
- "ATS score" as something we offer
- "beat the ATS"
- "nothing leaves your browser"
- "secure"
- anything about whether LinkedIn allows extensions

## Working with the loops

- `/feature` records its tests with `accept -- npm test`.
- `/fix` records its test with `red -- npm test`.
- Read the message it prints. It must be an assertion about the missing page or the
  bug. "exit 2" means the build is broken, which proves nothing.

## Limits

- 150 KB for a phone's first screen.
- 10 KB of script, the counter included.

## Page done

- [ ] `compare-text` shows only expected differences. Two are on every page: the
      skip link and the footer's version line.
- [ ] Every width from 320 to 1440 px, light and dark, at normal text size and at a
      20 px root: nothing is cut off and nothing scrolls sideways.
- [ ] With the keyboard, the focus is always visible.
- [ ] The page is readable with scripts off.

## Good to know

- `compressHTML` must stay `true`. Astro's default removes the space at a line
  break beside a link or a bold word. A test looks for glued words.
- An emulated phone needs touch turned on to get the phone button.
- Browsers allow sharing on `https` and `localhost` only. On a phone that opens a
  plain `http` address, the button reads "Copy the link".
