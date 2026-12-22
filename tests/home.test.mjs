// What the home page must hold, beyond the rules every page follows in site.test.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { getPage } from '../src/pages.ts';

const dist = (file) => fileURLToPath(new URL(`../dist/${file}`, import.meta.url));
const root = parse(readFileSync(dist('index.html'), 'utf8'), { comment: false });
const blocks = root.querySelectorAll('main section, .band');
const nameOf = (block) => block.classNames.split(' ').find((name) => name !== 'wrap');
const block = (name) => {
  const found = blocks.find((entry) => nameOf(entry) === name);
  assert.ok(found, `the home page has no "${name}" block`);
  return found;
};
const words = (element) => element.text.replace(/\s+/g, ' ').trim();

test('home: the page is live', () => {
  assert.equal(getPage('home').status, 'live', 'pages.ts still has the home page as planned');
});

test('home: the nine blocks stand in the approved order', () => {
  assert.deepEqual(blocks.map(nameOf), ['hero', 'steps', 'compare', 'tpl', 'tailor', 'catch', 'req', 'ask-us', 'band']);
  assert.equal(block('hero').querySelectorAll('h1').length, 1, 'the main heading is not in the opening');
});

test('home: #requirements leads to the block about the computer', () => {
  assert.equal(root.querySelector('#requirements'), block('req'));
});

test('home: each link to another page is there, as plain text while that page is planned', () => {
  const links = [
    ['steps', 'save-to-pdf', '', "Where to find LinkedIn's Save to PDF"],
    ['tpl', 'templates', '', 'See all five templates'],
    ['tailor', 'tailor', '', 'How to tailor your resume to a job description'],
    ['catch', 'about', '#maker', 'Read the whole story'],
    ['catch', 'about', '#check', 'How to check this yourself'],
  ];
  for (const [where, to, section, text] of links) {
    const link = block(where).querySelectorAll('a').find((entry) => words(entry) === text);
    assert.ok(link, `"${text}" is missing in "${where}"`);
    const { path, status } = getPage(to);
    assert.equal(link.getAttribute('href'), status === 'live' ? path + section : undefined, `"${text}" leads to the wrong place`);
  }
});

test('home: the store and phone buttons name their positions', () => {
  const positions = (event) =>
    root.querySelectorAll(`[data-umami-event="${event}"]`).map((button) => {
      assert.equal(button.getAttribute('data-umami-event-page'), 'home');
      return button.getAttribute('data-umami-event-position');
    });
  assert.deepEqual(positions('store-click'), ['header', 'top', 'end']);
  assert.deepEqual(positions('send-page-click'), ['top', 'end']);
});

test("home: each table cell carries its column's label, for the cards on a phone", () => {
  const tables = root.querySelectorAll('main table');
  assert.equal(tables.length, 2, 'the page has two tables');
  for (const table of tables) {
    const columns = table.querySelectorAll('thead th, thead td').map(words);
    for (const row of table.querySelectorAll('tbody tr')) {
      assert.ok(row.querySelector('th[scope=row]'), `no row heading in "${words(row)}"`);
      assert.deepEqual(row.querySelectorAll('td').map((cell) => cell.getAttribute('data-l')), columns.slice(1));
    }
  }
});

test("home: only the opening's picture loads at once, and each comes as AVIF and WebP", () => {
  const pictures = root.querySelectorAll('picture');
  assert.equal(pictures.length, 8, 'the opening, three steps, three templates and the closing band');
  const eager = pictures.filter((picture) => picture.querySelector('img').getAttribute('loading') !== 'lazy');
  assert.deepEqual(eager, [block('hero').querySelector('picture')]);
  for (const picture of pictures) {
    const sets = [picture.querySelector('source[type="image/avif"]'), picture.querySelector('img')].map((element) => element?.getAttribute('srcset') ?? '');
    for (const [index, format] of ['avif', 'webp'].entries()) {
      const widths = [...sets[index].matchAll(new RegExp(`\\.${format} (\\d+)w`, 'g'))].map(([, width]) => width);
      assert.deepEqual(widths.slice(0, 2), ['400', '700'], `${format} widths: ${widths}`);
    }
  }
});

test('home: the finished resumes open as PDFs', () => {
  const sample = (name) => `/samples/alex-morgan-${name}.pdf`;
  for (const name of ['flow', 'anchor', 'stack', 'split', 'timeline']) {
    assert.ok(existsSync(dist(sample(name).slice(1))), `${sample(name)} is not published`);
  }
  const opened = (where) => block(where).querySelectorAll('a[href$=".pdf"]').map((link) => link.getAttribute('href'));
  assert.deepEqual(opened('hero'), [sample('anchor')]);
  assert.deepEqual(opened('tpl'), ['flow', 'anchor', 'timeline'].map(sample));
});

test('home: each question opens to an answer, and the first is open', () => {
  const questions = block('ask-us').querySelectorAll('details');
  assert.ok(questions.length > 0, 'there are no questions');
  for (const question of questions) {
    const summary = question.querySelector('summary');
    assert.ok(words(question).length > words(summary).length, `"${words(summary)}" has no answer`);
  }
  assert.deepEqual(questions.map((question) => question.hasAttribute('open')), questions.map((_, index) => index === 0));
});

test('home: no note for the makers is left in the text', () => {
  const main = root.querySelector('main').text;
  assert.ok(main.length > 2000, 'the page has hardly any text');
  assert.doesNotMatch(main, /\[HOLD|mock-up|placeholder/i);
});
