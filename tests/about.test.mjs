// What the About page must hold, beyond the rules every page follows in site.test.mjs.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { address, getPage } from '../src/pages.ts';
import { site } from '../src/site.ts';
import { linkIn, mainOf, open, words } from './page.mjs';

const page = getPage('about');
const main = () => mainOf('about');
const section = (id) => {
  const found = main().querySelector(`article > section[id="${id}"]`);
  assert.ok(found, `the page has no section #${id}`);
  return found;
};

test('about: the page is live', () => {
  assert.equal(page.status, 'live', 'pages.ts still has the page as planned');
});

test('about: the seven sections stand in the approved order, each with a heading', () => {
  const sections = main().querySelectorAll('article > section');
  assert.deepEqual(sections.map(({ id }) => id), [
    'maker',
    'leaves',
    'check',
    'what-each-permission-is-for',
    'profiletopdf-and-linkedin',
    'what-it-doesn-t-do-well-yet',
    'could-any-of-this-change',
  ]);
  for (const block of sections) assert.equal(block.querySelectorAll('h2').length, 1, `#${block.id} does not have one heading`);
  assert.ok(main().querySelector('.doc > .head h1'), 'the main heading is not in the opening');
});

test('about: #maker names the maker, holds the signed letter and says where to write', () => {
  const maker = section('maker');
  assert.ok(words(maker).includes(site.maker), 'the maker is not named');
  const letter = maker.querySelector('blockquote.letter');
  assert.ok(letter, 'the letter is missing');
  assert.equal(words(letter.querySelectorAll('p').at(-1)), site.maker.split(' ')[0], 'the letter is not signed');
  assert.equal(linkIn(maker, site.email)?.getAttribute('href'), `mailto:${site.email}`);
});

test('about: #leaves marks the two things that can leave, and lists the three smaller ones', () => {
  const leaves = section('leaves');
  assert.equal(leaves.querySelectorAll('tbody tr').length, 2);
  assert.equal(leaves.querySelectorAll('tbody th mark').length, 2, 'a row name is not marked');
  assert.equal(leaves.querySelectorAll('ul > li').length, 3);
});

test('about: #check gives four numbered steps', () => {
  assert.equal(section('check').querySelectorAll('ol > li').length, 4);
});

test('about: every permission of the extension has its reason', () => {
  assert.deepEqual(section('what-each-permission-is-for').querySelectorAll('tbody th').map(words), [
    'Side panel',
    'Storage',
    'Scripting',
    'linkedin.com',
    'licdn.com',
    'google-analytics.com',
    'generativelanguage.googleapis.com',
  ]);
});

test("about: on a phone, each cell of the two tables shows its column's name", () => {
  for (const id of ['leaves', 'what-each-permission-is-for']) {
    const table = section(id).querySelector('table');
    const columns = table.querySelectorAll('thead th').slice(1).map(words);
    for (const row of table.querySelectorAll('tbody tr')) {
      assert.deepEqual(row.querySelectorAll('td').map((cell) => cell.getAttribute('data-l')), columns);
      for (const cell of row.querySelectorAll('td')) assert.ok(words(cell), `#${id} has an empty cell`);
    }
  }
});

test('about: each link to another page is there, as plain text while that page is planned', () => {
  const links = [
    [main().querySelector('.crumb'), 'home', 'Home'],
    [section('profiletopdf-and-linkedin'), 'save-to-pdf', "LinkedIn's own PDF"],
    [section('could-any-of-this-change'), 'privacy', 'Read the privacy policy'],
  ];
  for (const [where, to, text] of links) {
    const link = linkIn(where, text);
    assert.ok(link, `"${text}" is missing`);
    const { path, status } = getPage(to);
    assert.equal(link.getAttribute('href'), status === 'live' ? path : undefined, `"${text}" leads to the wrong place`);
  }
  assert.equal(words(main().querySelectorAll('a').at(-1)), 'Read the privacy policy', 'the text does not end with the privacy policy');
});

test('about: Home, the tailoring page, the header, the menu and the footer lead here', () => {
  const home = open('home');
  for (const [where, text, hash] of [
    [home.querySelector('.catch'), 'Read the whole story', '#maker'],
    [home.querySelector('.catch'), 'How to check this yourself', '#check'],
    [open('tailor').querySelector('main'), 'what leaves your device', '#leaves'],
    [home.querySelector('header nav'), page.menu, ''],
    [home.querySelector('header details'), page.menu, ''],
    [home.querySelector('footer nav'), page.footer, ''],
  ]) {
    assert.equal(linkIn(where, text)?.getAttribute('href'), page.path + hash, `"${text}" does not lead to ${page.path}${hash}`);
    if (hash) section(hash.slice(1));
  }
});

test('about: search engines get the way back to Home, and Home names a maker who has a section here', () => {
  const graph = (id) => {
    const data = open(id).querySelector('script[type="application/ld+json"]');
    assert.ok(data, `${id} has no structured data`);
    return JSON.parse(data.text)['@graph'];
  };
  assert.deepEqual(graph('about')[0].itemListElement.map(({ item }) => item), [address(getPage('home')), address(page)]);
  const maker = graph('home').find((entry) => entry['@type'] === 'Person');
  assert.equal(maker['@id'], `${address(page)}#maker`);
  section('maker');
});

test('about: the store and phone buttons name their positions', () => {
  const root = open('about');
  const positions = (event) => root.querySelectorAll(`[data-umami-event="${event}"]`).map((button) => button.getAttribute('data-umami-event-position'));
  assert.deepEqual(positions('store-click'), ['header', 'end']);
  assert.deepEqual(positions('send-page-click'), ['end']);
  assert.equal(root.querySelector('[data-send]').getAttribute('data-send'), address(page), 'the phone button does not send this page');
});

test('about: the text has no note for the makers, and no space before a punctuation mark', () => {
  assert.ok(main().text.length > 2000, 'the page has hardly any text');
  assert.doesNotMatch(main().text, /\[HOLD|Note:|mock-up|placeholder/i);
  assert.doesNotMatch(main().text, /\S\s+[.,;:](\s|$)/, 'a space stands before a punctuation mark');
});
