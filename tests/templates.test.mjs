// What the templates page must hold, beyond the rules every page follows in site.test.mjs.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { address, getPage } from '../src/pages.ts';

const page = getPage('templates');
const ORDER = ['Flow', 'Anchor', 'Stack', 'Split', 'Timeline'];
const fileOf = (path) => fileURLToPath(new URL(`../dist${path}`, import.meta.url));
const open = (path) => {
  const file = fileOf(`${path}index.html`);
  return parse(existsSync(file) ? readFileSync(file, 'utf8') : '', { comment: false });
};
const root = open(page.path);
const home = open(getPage('home').path);
const words = (element) => element?.text.replace(/\s+/g, ' ').trim();
const main = () => {
  const found = root.querySelector('main');
  assert.ok(found, `${page.path} was not built`);
  return found;
};
const templates = () => {
  const found = main().querySelectorAll('.five > article');
  assert.equal(found.length, ORDER.length, 'the page does not show five templates');
  return found;
};

test('templates: the page is live', () => {
  assert.equal(page.status, 'live', 'pages.ts still has the page as planned');
});

test('templates: the opening, the table, the five templates and the four sections stand in the approved order', () => {
  assert.deepEqual(
    main().querySelectorAll('.phead, .pick, .five, .five > article, .solo:not(.pick) section').map((block) => block.id || block.classNames.replace('wrap ', '')),
    [
      'phead',
      'doc solo pick',
      'five',
      'flow',
      'anchor',
      'stack',
      'split',
      'timeline',
      'one-column-or-two',
      'what-you-can-change',
      'good-to-know',
      'questions',
    ],
  );
  assert.equal(main().querySelectorAll('.phead h1').length, 1, 'the main heading is not in the opening');
  for (const block of main().querySelectorAll('section, .five > article')) assert.ok(block.querySelector('h2'), `"${block.id || 'pick'}" has no heading`);
});

test('templates: each picture and its text link open the PDF of that template', () => {
  templates().forEach((template, index) => {
    const name = ORDER[index];
    const pdf = `/samples/alex-morgan-${name.toLowerCase()}.pdf`;
    assert.ok(words(template.querySelector('h2')).startsWith(`${name}:`), `template ${index + 1} is not ${name}`);
    const links = template.querySelectorAll('a');
    assert.deepEqual(links.map((link) => link.getAttribute('href')), [pdf, pdf], `${name} does not have two links to its PDF`);
    assert.equal(links[0].querySelector('img')?.getAttribute('alt'), `Page one of the ${name} resume template, filled in for Alex Morgan`);
    assert.equal(words(links[1]), `Open the ${name} sample (PDF)`);
    assert.ok(existsSync(fileOf(pdf)), `${pdf} does not exist`);
    assert.equal(readFileSync(fileOf(pdf)).subarray(0, 5).toString(), '%PDF-', `${pdf} is not a PDF`);
  });
});

test('templates: only the first resume page loads at once', () => {
  const pictures = templates().map((template) => template.querySelector('img'));
  assert.deepEqual(pictures.map((picture) => picture.getAttribute('loading')), ['eager', 'lazy', 'lazy', 'lazy', 'lazy']);
  assert.equal(root.querySelector('.band img').getAttribute('loading'), 'lazy', "the closing band's picture loads at once");
  assert.ok(home.querySelectorAll('.tpl img').every((picture) => picture.getAttribute('loading') === 'lazy'), "Home's template pictures load at once");
});

test('templates: the pictures are big enough to read, up to the full size of the original', () => {
  for (const template of templates()) {
    for (const source of template.querySelectorAll('source, img')) assert.match(source.getAttribute('srcset'), / 1000w/);
    assert.ok(template.querySelector('source').getAttribute('sizes'), 'the browser is not told how wide the picture is drawn');
  }
});

test('templates: search engines get the way back to Home, and nothing else', () => {
  const data = root.querySelector('script[type="application/ld+json"]');
  assert.ok(data, 'there is no structured data');
  const graph = JSON.parse(data.text)['@graph'];
  assert.deepEqual(graph.map((entry) => entry['@type']), ['BreadcrumbList']);
  assert.deepEqual(graph[0].itemListElement.map(({ item }) => item), [address(getPage('home')), address(page)]);
});

test('templates: each link to another page is there and leads to it', () => {
  for (const [where, to, text] of [
    ['.crumb', 'home', 'Home'],
    ['#questions', 'save-to-pdf', "LinkedIn's own PDF"],
    ['#questions', 'tailor', 'tailor it to a job description'],
  ]) {
    const link = main().querySelectorAll(`${where} a`).find((entry) => words(entry) === text);
    assert.equal(link?.getAttribute('href'), getPage(to).path, `"${text}" does not lead to its page`);
  }
});

test("templates: Home's templates block, the header, the menu and the footer lead here", () => {
  for (const [where, text] of [
    ['main .tpl a', 'See all five templates'],
    ['header nav > a', page.menu],
    ['header details a', page.menu],
    ['footer nav a', page.footer],
  ]) {
    const link = home.querySelectorAll(where).find((entry) => words(entry) === text);
    assert.equal(link?.getAttribute('href'), page.path, `"${text}" in "${where}" does not lead to the page`);
  }
});

test('templates: the store and phone buttons name their positions, and the last pair is in the closing band', () => {
  const positions = (event) => root.querySelectorAll(`[data-umami-event="${event}"]`).map((button) => button.getAttribute('data-umami-event-position'));
  assert.deepEqual(positions('store-click'), ['header', 'top', 'end']);
  assert.deepEqual(positions('send-page-click'), ['top', 'end']);
  assert.equal(main().querySelectorAll('.phead .acts [data-umami-event-position=top]').length, 2, 'the top buttons are not in the opening');
  assert.equal(root.querySelectorAll('.band [data-umami-event-position=end]').length, 2, 'the last buttons are not in the closing band');
  assert.equal(main().querySelector('[data-send]').getAttribute('data-send'), address(page), 'the phone button does not send this page');
});

test('templates: the table names a template for each of the five situations', () => {
  const rows = main().querySelectorAll('.pick tbody tr');
  assert.equal(rows.length, 5);
  for (const row of rows) assert.ok(ORDER.some((name) => words(row.querySelector('td')).includes(name)), `"${words(row)}" names no template`);
});

test('templates: each of the three questions opens to an answer, and the first is open', () => {
  const questions = main().querySelectorAll('#questions details');
  assert.deepEqual(questions.map((question) => question.hasAttribute('open')), [true, false, false]);
  for (const question of questions) assert.ok(words(question.querySelector('p')), `"${words(question)}" has no answer`);
});

test('templates: the text has no note for the makers, and no space before a punctuation mark', () => {
  assert.ok(main().text.length > 2000, 'the page has hardly any text');
  assert.doesNotMatch(main().text, /\[HOLD|Note:|mock-up|placeholder/i);
  assert.doesNotMatch(main().text, /\S\s+[.,;:](\s|$)/, 'a space stands before a punctuation mark');
});
