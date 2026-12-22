// What the tailoring page must hold, beyond the rules every page follows in site.test.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { address, getPage } from '../src/pages.ts';
import { site } from '../src/site.ts';

const page = getPage('tailor');
const read = (path) => {
  const file = fileURLToPath(new URL(`../${path}`, import.meta.url));
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
};
const open = (path) => parse(read(`dist${path}index.html`), { comment: false });
const root = open(page.path);
const home = open(getPage('home').path);
const words = (element) => element?.text.replace(/\s+/g, ' ').trim();
const main = () => {
  const found = root.querySelector('main');
  assert.ok(found, `${page.path} was not built`);
  return found;
};
/** The section with this place in the text, from 0. */
const section = (index) => {
  const found = main().querySelectorAll('article > section')[index];
  assert.ok(found, `the page has no section ${index + 1}`);
  return found;
};
const [HOW, , , BY_HAND, NEEDS, QUESTIONS] = [0, 1, 2, 3, 4, 5];

test('tailor: the page is live', () => {
  assert.equal(page.status, 'live', 'pages.ts still has the page as planned');
});

test('tailor: the opening, the question cards and the six sections stand in the approved order', () => {
  assert.deepEqual(
    main().querySelectorAll('.phead, .tailor, .tailor .intro, .tailor .flow, .tailor .outcomes, article > section').map((block) => block.id || block.classNames.replace('wrap ', '')),
    [
      'phead',
      'tailor',
      'intro',
      'flow',
      'outcomes',
      'how-it-works',
      'what-it-won-t-do',
      'read-every-line-before-you-send-it',
      'how-to-tailor-a-resume-by-hand',
      'what-you-need',
      'questions',
    ],
  );
  assert.equal(main().querySelectorAll('.phead h1').length, 1, 'the main heading is not in the opening');
  for (const block of main().querySelectorAll('.tailor .intro, article > section')) assert.ok(block.querySelector('h2'), `"${block.id || 'intro'}" has no heading`);
});

test('tailor: search engines get the article with its author and dates, and the way back to Home', () => {
  const data = root.querySelector('script[type="application/ld+json"]');
  assert.ok(data, 'there is no structured data');
  const [article, breadcrumb] = JSON.parse(data.text)['@graph'];
  assert.equal(article['@type'], 'Article');
  assert.equal(article.author.name, site.maker);
  assert.deepEqual([article.datePublished, article.dateModified], [page.published, page.modified]);
  assert.equal(breadcrumb['@type'], 'BreadcrumbList');
  assert.deepEqual(breadcrumb.itemListElement.map(({ item }) => item), [address(getPage('home')), address(page)]);
});

test('tailor: each link to another page is there, as plain text while that page is planned', () => {
  const links = [
    [main().querySelector('.crumb'), 'home', '', 'Home'],
    [section(NEEDS), 'home', '#requirements', 'See the full requirements'],
    [section(NEEDS), 'about', '#leaves', 'what leaves your device'],
    [section(QUESTIONS), 'templates', '', 'a single-column template'],
  ];
  for (const [where, to, hash, text] of links) {
    const link = where?.querySelectorAll('a').find((entry) => words(entry) === text);
    assert.ok(link, `"${text}" is missing`);
    const { path, status } = getPage(to);
    assert.equal(link.getAttribute('href'), status === 'live' ? path + hash : undefined, `"${text}" leads to the wrong place`);
  }
});

test("tailor: Home's tailoring block, the header, the menu and the footer lead here", () => {
  for (const [where, text] of [
    ['main .tailor', 'How to tailor your resume to a job description'],
    ['header nav > a', page.menu],
    ['header details', page.menu],
    ['footer nav', page.footer],
  ]) {
    const link = home.querySelectorAll(where).flatMap((entry) => [entry, ...entry.querySelectorAll('a')]).find((entry) => entry.tagName === 'A' && words(entry) === text);
    assert.equal(link?.getAttribute('href'), page.path, `"${text}" in "${where}" does not lead to the page`);
  }
});

test('tailor: the question cards and the two sentences are the ones on Home, not a second copy', () => {
  const here = main().querySelector('.tailor .flow');
  assert.ok(here, 'the question cards are missing');
  assert.equal(here.outerHTML, home.querySelector('main .tailor .flow').outerHTML);
  const source = read('src/pages/tailor-resume-to-job-description.astro').replace(/\s+/g, ' ');
  assert.ok(source, 'the page has no source file at the expected place');
  for (const text of here.querySelectorAll('.ask h3, .yours p').map(words)) assert.ok(!source.includes(text), `the page's own file repeats "${text}"`);
});

test('tailor: the store and phone buttons name their positions, and the first pair is in the opening', () => {
  const positions = (event) => root.querySelectorAll(`[data-umami-event="${event}"]`).map((button) => button.getAttribute('data-umami-event-position'));
  assert.deepEqual(positions('store-click'), ['header', 'top', 'end']);
  assert.deepEqual(positions('send-page-click'), ['top', 'end']);
  assert.equal(main().querySelectorAll('.phead .acts [data-umami-event-position=top]').length, 2, 'the top buttons are not in the opening');
  assert.equal(main().querySelector('[data-send]').getAttribute('data-send'), address(page), 'the phone button does not send this page');
});

test('tailor: the steps are numbered, five with the tool and six by hand', () => {
  for (const [index, count] of [[HOW, 5], [BY_HAND, 6]]) assert.equal(section(index).querySelectorAll('ol > li').length, count);
});

test('tailor: each question opens to an answer, and the first is open', () => {
  const questions = section(QUESTIONS).querySelectorAll('details');
  assert.equal(questions.length, 5);
  for (const question of questions) {
    const summary = question.querySelector('summary');
    assert.ok(words(question).length > words(summary).length, `"${words(summary)}" has no answer`);
  }
  assert.deepEqual(questions.map((question) => question.hasAttribute('open')), [true, false, false, false, false]);
});

test('tailor: the text has no note for the makers, and no space before a punctuation mark', () => {
  assert.ok(main().text.length > 2000, 'the page has hardly any text');
  assert.doesNotMatch(main().text, /\[HOLD|Note:|mock-up|placeholder/i);
  assert.doesNotMatch(main().text, /\S\s+[.,;:](\s|$)/, 'a space stands before a punctuation mark');
});
