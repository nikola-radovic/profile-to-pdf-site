// What the Save to PDF page must hold, beyond the rules every page follows in site.test.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { address, getPage } from '../src/pages.ts';
import { longDate, site } from '../src/site.ts';

const page = getPage('save-to-pdf');
const open = (path) => {
  const file = fileURLToPath(new URL(`../dist${path}index.html`, import.meta.url));
  return parse(existsSync(file) ? readFileSync(file, 'utf8') : '', { comment: false });
};
const root = open(page.path);
const words = (element) => element?.text.replace(/\s+/g, ' ').trim();
const main = () => {
  const found = root.querySelector('main');
  assert.ok(found, `${page.path} was not built`);
  return found;
};
/** The section with this place in the page, from 0. */
const section = (index) => {
  const found = main().querySelectorAll('article > section')[index];
  assert.ok(found, `the page has no section ${index + 1}`);
  return found;
};
const [STEPS, MISSING, PHONE, , RESUME, QUESTIONS] = [0, 1, 2, 3, 4, 5];

test('save to pdf: the page is live', () => {
  assert.equal(page.status, 'live', 'pages.ts still has the page as planned');
});

test('save to pdf: the opening, the page links and the six sections stand in the approved order', () => {
  assert.deepEqual(
    main().querySelectorAll('.head, .toc, article > section').map((block) => block.id || block.classNames),
    [
      'head',
      'toc',
      'how-to-save-your-linkedin-profile-as-a-pdf',
      'save-to-pdf-is-missing-or-not-working',
      'can-i-do-it-on-my-phone',
      'what-the-file-gives-you',
      'turn-linkedin-s-pdf-into-a-resume-you-can-edit',
      'questions',
    ],
  );
  assert.equal(main().querySelectorAll('.head h1').length, 1, 'the main heading is not in the opening');
  for (const block of main().querySelectorAll('article > section')) assert.ok(block.querySelector('h2'), `#${block.id} has no heading`);
});

test('save to pdf: "On this page" leads to each section, in order', () => {
  const targets = main().querySelectorAll('nav.toc a').map((link) => link.getAttribute('href'));
  assert.deepEqual(targets, main().querySelectorAll('article > section').map(({ id }) => `#${id}`));
  assert.equal(targets.length, 6);
});

test('save to pdf: search engines get the article with its author and dates, and the way back to Home', () => {
  const data = root.querySelector('script[type="application/ld+json"]');
  assert.ok(data, 'there is no structured data');
  const [article, breadcrumb] = JSON.parse(data.text)['@graph'];
  assert.equal(article['@type'], 'Article');
  assert.equal(article.author.name, site.maker);
  assert.deepEqual([article.datePublished, article.dateModified], [page.published, page.modified]);
  assert.equal(breadcrumb['@type'], 'BreadcrumbList');
  assert.deepEqual(breadcrumb.itemListElement.map(({ item }) => item), [address(getPage('home')), address(page)]);
});

test('save to pdf: each link to another page is there, as plain text while that page is planned', () => {
  const links = [
    [main().querySelector('.crumb'), 'home', 'Home'],
    [section(RESUME), 'templates', 'single-column resume templates'],
    [section(RESUME), 'home', 'turn your LinkedIn profile into a resume'],
  ];
  for (const [where, to, text] of links) {
    const link = where?.querySelectorAll('a').find((entry) => words(entry) === text);
    assert.ok(link, `"${text}" is missing`);
    const { path, status } = getPage(to);
    assert.equal(link.getAttribute('href'), status === 'live' ? path : undefined, `"${text}" leads to the wrong place`);
  }
});

test("save to pdf: Home's first step, the header and the footer lead here", () => {
  const home = open(getPage('home').path);
  for (const [where, text] of [
    ['main .steps', "Where to find LinkedIn's Save to PDF"],
    ['header nav > a', page.menu],
    ['header details', page.menu],
    ['footer nav', page.footer],
  ]) {
    const link = home.querySelectorAll(where).flatMap((entry) => [entry, ...entry.querySelectorAll('a')]).find((entry) => entry.tagName === 'A' && words(entry) === text);
    assert.equal(link?.getAttribute('href'), page.path, `"${text}" in "${where}" does not lead to the page`);
  }
});

test('save to pdf: the text shows the date of the last check from pages.ts', () => {
  assert.ok(page.checked, 'pages.ts has no checked date');
  assert.ok(words(main().querySelector('.head'))?.includes(longDate(page.checked)), `the opening does not name ${longDate(page.checked)}`);
});

test('save to pdf: the store and phone buttons name their positions, and one of each stands in the text', () => {
  const positions = (event) => root.querySelectorAll(`[data-umami-event="${event}"]`).map((button) => button.getAttribute('data-umami-event-position'));
  assert.deepEqual(positions('store-click'), ['header', 'steps', 'end']);
  assert.deepEqual(positions('send-page-click'), ['phone', 'end']);
  assert.ok(section(RESUME).querySelector('li a[data-umami-event-position=steps]'), 'the store link is not in the steps');
  const send = section(PHONE).querySelector('[data-send]');
  assert.equal(send?.getAttribute('data-send'), address(page), 'the phone section does not send this page');
});

test('save to pdf: no space stands between a link and the full stop or comma after it', () => {
  assert.doesNotMatch(main().text, /\S\s+[.,;:](\s|$)/, 'a space stands before a punctuation mark');
});

test('save to pdf: the missing-button table labels each cell, and names the two buttons in bold', () => {
  const table = section(MISSING).querySelector('table');
  assert.ok(table, 'there is no table');
  const columns = table.querySelectorAll('thead th').map(words);
  assert.equal(columns.length, 3);
  const rows = table.querySelectorAll('tbody tr');
  assert.equal(rows.length, 5);
  for (const row of rows) {
    assert.ok(row.querySelector('th[scope=row]'), `no row heading in "${words(row)}"`);
    assert.deepEqual(row.querySelectorAll('td').map((cell) => cell.getAttribute('data-l')), columns.slice(1));
  }
  assert.deepEqual(table.querySelectorAll('strong').map(words), ['More', 'Resources']);
});

test('save to pdf: the steps are numbered, four to get the file and four to use it', () => {
  for (const index of [STEPS, RESUME]) assert.equal(section(index).querySelectorAll('ol > li').length, 4);
});

test('save to pdf: the picture of the import screen loads late, as AVIF and WebP', () => {
  const pictures = main().querySelectorAll('picture');
  assert.equal(pictures.length, 1);
  const image = pictures[0].querySelector('img');
  assert.equal(image.getAttribute('alt'), "ProfileToPDF asking for the PDF that LinkedIn's Save to PDF downloaded");
  assert.equal(image.getAttribute('loading'), 'lazy');
  assert.match(pictures[0].querySelector('source[type="image/avif"]')?.getAttribute('srcset') ?? '', /\.avif 700w/);
  assert.match(image.getAttribute('srcset') ?? '', /\.webp 700w/);
  assert.equal(section(RESUME).querySelectorAll('picture').length, 1, 'it does not stand beside the steps');
});

test('save to pdf: each question opens to an answer, and the first is open', () => {
  const questions = section(QUESTIONS).querySelectorAll('details');
  assert.equal(questions.length, 4);
  for (const question of questions) {
    const summary = question.querySelector('summary');
    assert.ok(words(question).length > words(summary).length, `"${words(summary)}" has no answer`);
  }
  assert.deepEqual(questions.map((question) => question.hasAttribute('open')), [true, false, false, false]);
});

test('save to pdf: no note for the makers is left in the text', () => {
  assert.ok(main().text.length > 2000, 'the page has hardly any text');
  assert.doesNotMatch(main().text, /\[HOLD|Note:|mock-up|placeholder/i);
});
