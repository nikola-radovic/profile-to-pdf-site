// What the privacy page must hold, and what scripts/policy.mjs must refuse.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'node-html-parser';
import { readOriginal, takePolicy } from '../scripts/policy.mjs';
import { address, getPage, pages } from '../src/pages.ts';
import { linkIn, mainOf, open, read, words } from './page.mjs';

const page = getPage('privacy');
const main = () => mainOf('privacy');
const policy = read('src/policy/policy.html');
const source = JSON.parse(read('src/policy/source.json') || '{}');
/** Each block of the page's text, in order, and where our own section starts and ends. */
const blocks = () => {
  const all = main().querySelector('article').children;
  const at = (id) => all.findIndex((block) => block.id === id);
  return { all, ours: at('this-website'), contact: at('contact-us') };
};
const flat = (element) => element.outerHTML.replace(/\s+/g, ' ');

test('privacy: the page is live', () => {
  assert.equal(page.status, 'live', 'pages.ts still has the page as planned');
});

test('privacy: the copied policy is the one that was recorded', () => {
  assert.ok(policy, 'src/policy/policy.html is missing');
  assert.match(source.commit ?? '', /^[0-9a-f]{40}$/, 'the source commit is not recorded');
  assert.equal(createHash('sha256').update(policy).digest('hex'), source.sha256, 'policy.html was changed by hand. Change the original, then run "npm run policy"');
});

test('privacy: the page shows the whole policy, and only our own section on top of it', () => {
  const { all, ours, contact } = blocks();
  assert.ok(ours > 0, 'the section "This website" is missing');
  assert.deepEqual([...all.slice(0, ours), ...all.slice(contact)].map(flat), parse(policy).children.map(flat));
});

test('privacy: "This website" stands right before "Contact Us", as a heading and four paragraphs', () => {
  const { all, ours, contact } = blocks();
  assert.deepEqual(all.slice(ours, contact).map(({ tagName }) => tagName), ['H2', 'P', 'P', 'P', 'P']);
  assert.equal(words(all[ours]), 'This website');
  assert.equal(all.slice(contact).filter(({ tagName }) => tagName === 'H2').length, 1, 'something follows "Contact Us"');
});

test('privacy: every heading has an address of its own', () => {
  const headings = main().querySelectorAll('article h2, article h3');
  assert.ok(headings.length > 20, `only ${headings.length} headings`);
  for (const heading of headings) assert.match(heading.id, /^[a-z][a-z0-9-]*$/, `"${words(heading)}" has no address`);
  assert.equal(new Set(headings.map(({ id }) => id)).size, headings.length, 'two headings share an address');
});

test("privacy: the opening has the short version and the policy's date", () => {
  const head = main().querySelector('.doc > .head');
  assert.ok(head?.querySelector('h1'), 'the main heading is not in the opening');
  assert.match(words(head.querySelector('.lead')), /^In short: /);
  assert.match(source.updated ?? '', /^\d{2}\.\d{2}\.\d{4}$/, 'the date is not recorded');
  assert.equal(words(head.querySelector('.small')), `Last Updated: ${source.updated}`);
});

test('privacy: the page has no closing band', () => {
  main();
  assert.equal(open('privacy').querySelector('.band'), null);
});

test('privacy: the footer and the end of About lead here, and the breadcrumb leads back', () => {
  assert.equal(linkIn(open('home').querySelector('footer nav'), page.footer)?.getAttribute('href'), page.path);
  assert.equal(linkIn(mainOf('about'), 'Read the privacy policy')?.getAttribute('href'), page.path);
  assert.equal(linkIn(main().querySelector('.crumb'), 'Home')?.getAttribute('href'), '/');
  const [breadcrumb] = JSON.parse(open('privacy').querySelector('script[type="application/ld+json"]').text)['@graph'];
  assert.deepEqual(breadcrumb.itemListElement.map(({ item }) => item), [address(getPage('home')), address(page)]);
});

test('privacy: once no page is planned, no link on the site is plain text', () => {
  main();
  if (pages.some(({ status }) => status === 'planned')) return;
  for (const { id, path } of pages) {
    assert.deepEqual(open(id).querySelectorAll('a:not([href])').map(words), [], `${path} has links without an address`);
  }
});

/** A small file of the expected shape. */
const file = ({ date = 'Last Updated: 01.02.2027', start = '<h2>Introduction</h2>', text = '', end = '<h2>2. Contact Us</h2>\n<p><a href="mailto:a@example.com">a@example.com</a></p>', footer = '<footer>The end</footer>' } = {}) => `<html><body><div class="container">
<h1>Policy</h1><div class="last-updated">${date}</div>
${start}
<p>We respect "you" &amp; your data.</p>
<div class="highlight-box"><p><strong>Key:</strong> it stays.</p></div>
<h2>1. What's kept</h2>
<h3>Import of LinkedIn's PDF</h3>
<ul><li>Drafts, in <code>storage</code>.</li></ul>
<p>See <a href="https://example.com/terms" target="_blank" rel="noopener noreferrer">the terms</a>.</p>
${text}
${end}
${footer}</div></body></html>`;

test('policy script: it copies from the introduction up to the footer, and changes no word', () => {
  const { html, updated } = takePolicy(file());
  assert.equal(updated, '01.02.2027');
  assert.ok(html.startsWith('<h2 id="introduction">Introduction</h2>'), html.slice(0, 60));
  assert.ok(!html.includes('The end') && !html.includes('Policy'), 'it copied what stands around the policy');
  const original = file();
  const part = original.slice(original.indexOf('<h2>Introduction'), original.indexOf('<footer>'));
  assert.equal(words(parse(html)), words(parse(part)));
  assert.deepEqual([...html.matchAll(/<h[23] id="(.*?)">/g)].map(([, id]) => id), ['introduction', 'what-s-kept', 'import-of-linkedin-s-pdf', 'contact-us']);
});

test('policy script: it stops when the file does not have the expected shape', () => {
  const wrong = {
    'no date': file({ date: '' }),
    'two dates': file({ text: '<p>Last Updated: 02.02.2027</p>' }),
    'no introduction': file({ start: '<h2>Welcome</h2>' }),
    'two introductions': file({ text: '<h2>Introduction</h2>' }),
    'no footer': file({ footer: '' }),
    'two footers': file({ footer: '<footer></footer><footer></footer>' }),
    'a footer before the introduction': file({ start: '<footer></footer><h2>Introduction</h2>', footer: '' }),
    'no contact section': file({ end: '' }),
    'a section after contact': file({ end: '<h2>2. Contact Us</h2><h2>3. More</h2>' }),
    'two headings with one id': file({ text: "<h3>What's kept</h3>" }),
    "a heading with our own section's id": file({ text: '<h2>This website</h2>' }),
    'a heading with a tag in it': file({ text: '<h3>In <code>storage</code></h3>' }),
    'an empty heading': file({ text: '<h3></h3>' }),
    'a coded space in a heading': file({ text: '<h2>This&nbsp;website</h2>' }),
    'a look-alike letter in a heading': file({ text: '<h2>\u0422his website</h2>' }),
    'a list item that ends the box around it': file({ text: '<ul><li><div class="highlight-box"><li>x</li></div></li></ul>' }),
    'the contact section inside a box': file({ end: '<div class="highlight-box"><h2>2. Contact Us</h2></div>' }),
    'a comment': file({ text: '<!-- later -->' }),
    'a tag that is not closed': file({ text: '<p>One' }),
    'a last tag that is not closed': file({ end: '<h2>2. Contact Us</h2><p>One' }),
    'a tag that closes nothing': file({ text: 'One</p>' }),
    'tags closed in the wrong order': file({ text: '<p><strong>One</p></strong>' }),
    'half a tag': file({ text: '<p>One</p' }),
  };
  for (const [name, text] of Object.entries(wrong)) assert.throws(() => takePolicy(text), Error, `it copied a file with ${name}`);
});

test('policy script: it copies no tag, attribute or address it does not know', () => {
  const passed = [];
  let tried = 0;
  const attempt = (text) => {
    tried++;
    try {
      takePolicy(file({ text }));
      passed.push(text);
    } catch {}
  };
  // Each known tag, where it may stand.
  const known = { h3: '*', p: '*', ul: '*', div: '*', li: '<ul>*</ul>', strong: '<p>*</p>', code: '<p>*</p>', a: '<p>*</p>' };
  for (const tag of ['script', 'style', 'img', 'iframe', 'object', 'form', 'input', 'svg', 'math', 'base', 'link', 'meta', 'h1', 'h4', 'table', 'span', 'em', 'br', 'P', 'Script', 'constructor', 'x-y']) {
    for (const text of [`<${tag}>x</${tag}>`, `<${tag}/>`, `<p><${tag}>x</${tag}></p>`]) attempt(text);
  }
  for (const [tag, place] of Object.entries(known)) {
    for (const attribute of ['onclick="x()"', 'style="color:red"', 'id="x"', 'src="https://example.com"', 'class="band"', 'hidden', "title='x'", 'href=x', 'constructor="x"', '/']) attempt(place.replace('*', `<${tag} ${attribute}>x</${tag}>`));
  }
  for (const to of ['javascript:alert(1)', 'JavaScript:alert(1)', ' https://example.com', 'data:text/html,x', 'http://example.com', '//example.com', '/privacy/', '#x', '']) attempt(`<p><a href="${to}">x</a></p>`);
  // The same on a new line, with and without an indent.
  for (const gap of ['\n', '\n    ', '\t']) attempt(`<p><a href="https://example.com"${gap}onclick="x()">x</a></p>`);
  assert.deepEqual(passed, []);
  assert.ok(tried > 150, `only ${tried} tried`);
  assert.doesNotThrow(() => takePolicy(file({ text: '<p><a href="https://example.com">x</a></p>' })), 'it refuses a good link too');
  assert.doesNotThrow(() => takePolicy(file({ text: '<p><a href="https://example.com" target="_blank"\n    rel="noopener noreferrer">x</a></p>' })), 'it refuses a good link written on two lines');
});

test('policy script: each tag stands only where a browser leaves it', () => {
  // What it takes to stand in each tag. The box needs its class, and an item its list.
  const around = { h3: '<h3>*</h3>', p: '<p>*</p>', ul: '<ul>*</ul>', li: '<ul><li>*</li></ul>', strong: '<p><strong>*</strong></p>', code: '<p><code>*</code></p>', div: '<div class="highlight-box">*</div>', a: '<p><a href="https://example.com">*</a></p>' };
  const start = { div: '<div class="highlight-box">', a: '<a href="https://example.com">' };
  const allowed = [];
  for (const [parent, place] of Object.entries(around)) {
    for (const child of ['h2', ...Object.keys(around)]) {
      try {
        takePolicy(file({ text: place.replace('*', `${start[child] ?? `<${child}>`}x</${child}>`) }));
        allowed.push(`${child} in ${parent}`);
      } catch {}
    }
  }
  assert.deepEqual(allowed, ['strong in p', 'code in p', 'a in p', 'li in ul', 'ul in li', 'strong in li', 'code in li', 'a in li', 'p in div']);
});

test('policy script: it reads a committed file, and stops when the file has uncommitted changes', () => {
  const folder = mkdtempSync(join(tmpdir(), 'policy-'));
  const git = (...args) => execFileSync('git', ['-C', folder, '-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  const write = (text) => writeFileSync(join(folder, 'docs/index.html'), text);
  try {
    git('init', '-q');
    mkdirSync(join(folder, 'docs'));
    write(file());
    assert.throws(() => readOriginal(folder), /uncommitted/, 'the file was never committed');
    git('add', 'docs/index.html');
    assert.throws(() => readOriginal(folder), /uncommitted/, 'the file is only staged');
    git('commit', '-qm', 'one');
    const commit = git('rev-parse', 'HEAD');
    writeFileSync(join(folder, 'other.txt'), 'x');
    git('add', 'other.txt');
    git('commit', '-qm', 'two');
    writeFileSync(join(folder, 'other.txt'), 'changed');
    assert.deepEqual(readOriginal(folder), { file: file(), commit }, 'a change to another file must not matter');
    write(`${file()} `);
    assert.throws(() => readOriginal(folder), /uncommitted/, 'the file was changed');
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
  assert.throws(() => readOriginal(folder), Error, 'the folder does not exist');
});
