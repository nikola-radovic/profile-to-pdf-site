// Reads the built site in dist/ and checks what a person would miss. The pages
// come from src/pages.ts, so a new page is covered without a change here.
// Wording is free to change: no sentence is pinned.
import assert from 'node:assert/strict';
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { parse } from 'node-html-parser';
import { address, inSearch, pages } from '../src/pages.ts';
import { site, storeLink } from '../src/site.ts';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file) => readFileSync(join(dist, file), 'utf8');
/** The file in dist/ behind an address on our own site. */
const fileOf = (path) => decodeURI(path).replace(/^\//, '').replace(/(^|\/)$/, '$1index.html');

const KB = 1024;
const LIMIT = { page: 150 * KB, script: 10 * KB };
/** The counter comes from another host, so its size is a figure: 4,319 bytes on 2026-12-22. */
const COUNTER_SIZE = 4.5 * KB;
const NEVER = [
  /free forever/i,
  /(?<!["“])\bATS score/i, // in quotes it says what we don't offer
  /beat the ATS/i,
  /(nothing|never) leaves your (browser|device|computer)/i,
  /\bsecure(ly)?\b/i,
  /GDPR/i,
  /in two minutes/i,
  /(allowed|approved|permitted|endorsed) by LinkedIn(?!\.)|LinkedIn-approved/i,
  /LinkedIn (allows|permits|forbids|prohibits|bans)/i,
  /safe for your account|\bno risk\b/i,
];
const TYPES = {
  app: ['WebSite', 'Person', 'SoftwareApplication'],
  article: ['Article', 'BreadcrumbList'],
  page: ['BreadcrumbList'],
  none: [],
};

/** Every page of the list that was built, planned or live. */
const built = pages
  .filter((page) => existsSync(join(dist, fileOf(page.path))))
  .map((page) => {
    const html = read(fileOf(page.path));
    return { ...page, page, html, root: parse(html, { comment: false }) };
  });
const idsOf = (root) => root.querySelectorAll('[id]').map((element) => element.id);

/** One test per rule. `check` yields a sentence for each problem it finds. */
function rule(name, check) {
  test(name, () => {
    // Compared as text, so the last lines of a failure still name the problem.
    const problems = [...new Set(check())].join('\n');
    assert.equal(problems, '', problems);
  });
}

function* onEachPage(check) {
  for (const page of built) for (const problem of check(page)) yield `${page.path}: ${problem}`;
}

/** Every address a page names, with the element that names it. */
function addresses(root) {
  return root.querySelectorAll('[href], [src], [srcset], [poster], [action], [data]').flatMap((element) => {
    const { href, src, srcset, poster, action, data } = element.attributes;
    const candidates = srcset?.split(',').map((part) => part.trim().split(/\s+/)[0]) ?? [];
    return [href, src, poster, action, data, ...candidates]
      .filter((value) => value !== undefined)
      .map((value) => ({ element, value }));
  });
}

rule('every live page is built, and every built page is in the list', function* () {
  for (const { path, status } of pages) {
    if (status === 'live' && !existsSync(join(dist, fileOf(path)))) yield `${path}: the page is live in pages.ts but was not built`;
  }
  const known = pages.map(({ path }) => fileOf(path));
  for (const file of globSync('**/*.html', { cwd: dist })) {
    if (!known.includes(file)) yield `${file}: built, but not in pages.ts`;
  }
});

rule('page basics: one main heading, and the head matches the list', () =>
  onEachPage(function* ({ page, root }) {
    const meta = (name) => root.querySelector(`meta[name="${name}"]`)?.getAttribute('content');
    const headings = root.querySelectorAll('h1').length;
    const title = root.querySelector('title')?.text;
    if (headings !== 1) yield `${headings} main headings, not 1`;
    if (title !== page.title) yield `the title is "${title}", not the one in the list`;
    if (page.title.length > 60) yield `the title has ${page.title.length} characters, the limit is 60`;
    if (meta('description') !== page.description) yield 'the description is missing or differs from the list';
    if (page.description.length > 155) yield `the description has ${page.description.length} characters, the limit is 155`;
    if (root.querySelector('html')?.getAttribute('lang') !== 'en') yield 'lang is not "en"';
    if (root.querySelector('link[rel=canonical]')?.getAttribute('href') !== address(page)) yield 'the canonical address is missing or wrong';
    if ((meta('robots') === 'noindex') === inSearch(page)) yield 'noindex belongs on planned pages and the not-found page only';
  }));

rule('links: every page, section and file exists', () =>
  onEachPage(function* ({ page, root }) {
    const ids = idsOf(root);
    for (const id of new Set(ids)) if (ids.filter((other) => other === id).length > 1) yield `the id "${id}" is used twice`;
    const preview = root.querySelector('meta[property="og:image"]')?.getAttribute('content');
    const values = addresses(root).filter(({ element }) => element.getAttribute('rel') !== 'canonical');
    for (const { element, value } of [...values, ...(preview ? [{ value: preview }] : [])]) {
      const url = URL.parse(value, address(page));
      if (!url || value === '') { yield `"${value}" is not an address`; continue; }
      if (url.origin !== site.url) continue;
      const file = fileOf(url.pathname);
      const target = pages.find(({ path }) => path === url.pathname);
      if (!statSync(join(dist, file), { throwIfNoEntry: false })?.isFile()) yield `${value} does not exist`;
      else if (element?.tagName === 'A' && target?.status === 'planned' && target !== page) yield `${value} links to a page that is only planned`;
      else if (url.hash && !idsOf(parse(read(file))).includes(decodeURIComponent(url.hash.slice(1)))) yield `${value}: no such section`;
    }
  }));

rule('store links: tagged with the page, and counted with page and position', () =>
  onEachPage(function* ({ campaign, root }) {
    const links = root.querySelectorAll('a[href]').filter((link) => link.getAttribute('href').includes('chromewebstore.google.com'));
    const plain = links.filter((link) => link.getAttribute('href') === site.store);
    if (plain.length !== 1 || !plain[0].closest('footer')) yield `${plain.length} store links without a tag; there is one, in the footer`;
    const tagged = links.filter((link) => !plain.includes(link));
    if (!tagged.length) yield 'no tagged store link';
    for (const link of tagged) if (link.getAttribute('href') !== storeLink(campaign)) yield `wrong tag: ${link.getAttribute('href')}`;
    const events = [...tagged.map((link) => [link, 'store-click']), ...root.querySelectorAll('[data-send]').map((button) => [button, 'send-page-click'])];
    for (const [element, event] of events) {
      const { 'data-umami-event': name, 'data-umami-event-page': from, 'data-umami-event-position': position } = element.attributes;
      if (name !== event || from !== campaign || !position) yield `"${element.text.trim()}" is not counted as ${event} with page and position`;
    }
  }));

rule("contact: each email link writes to the address in site.ts, at the site's own domain", function* () {
  if (!site.email.endsWith(`@${site.domain}`)) yield `site.ts has ${site.email}, which is not at ${site.domain}`;
  yield* onEachPage(function* ({ root }) {
    const links = root.querySelectorAll('a[href^="mailto:"]');
    if (!links.some((link) => link.closest('footer'))) yield 'no email link in the footer';
    for (const link of links) {
      const to = link.getAttribute('href').slice('mailto:'.length);
      if (to !== site.email) yield `a link writes to ${to}, not to ${site.email}`;
      if (link.text.trim() !== to) yield `a link to ${to} reads "${link.text.trim()}"`;
    }
  });
});

rule('pictures: each has a description and a size', () =>
  onEachPage(function* ({ root }) {
    for (const image of root.querySelectorAll('img')) {
      const { alt, width, height, src } = image.attributes;
      if (alt === undefined) yield `${src} has no description (alt)`;
      if (!(Number(width) > 0 && Number(height) > 0)) yield `${src} has no width and height`;
    }
  }));

rule('pictures: each page in the sitemap has its own 1200 x 630 link preview', function* () {
  const used = new Set();
  yield* onEachPage(function* ({ page, root }) {
    if (!inSearch(page)) return;
    const meta = (name) => root.querySelector(`meta[property="${name}"], meta[name="${name}"]`)?.getAttribute('content');
    const image = meta('og:image');
    if (!image?.startsWith(`${site.url}/`)) { yield 'it has no link preview'; return; }
    if (used.has(image)) yield `${image} belongs to another page`;
    used.add(image);
    const file = join(dist, fileOf(new URL(image).pathname));
    // A PNG keeps its width and height in bytes 16 to 23.
    const png = existsSync(file) ? readFileSync(file) : Buffer.alloc(24);
    const size = `${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}`;
    if (size !== '1200 x 630' || size !== `${meta('og:image:width')} x ${meta('og:image:height')}`) yield `${image} is ${size}`;
    if (!meta('og:image:alt')) yield 'the link preview has no description';
    if (meta('twitter:card') !== 'summary_large_image') yield 'the link preview is shown small';
  });
});

rule('access: everything on a page stands in a named part of it', () =>
  onEachPage(function* ({ root }) {
    for (const part of root.querySelector('body').children) {
      if (['HEADER', 'MAIN', 'FOOTER', 'SCRIPT'].includes(part.tagName) || part.classList.contains('skip')) continue;
      const { 'aria-label': label, 'aria-labelledby': by } = part.attributes;
      const name = label ?? (by && root.getElementById(by)?.text);
      if (part.tagName !== 'SECTION' || !name?.trim()) yield `<${part.tagName.toLowerCase()} class="${part.classNames}"> is no landmark: it is a section without a name, or no section`;
    }
  }));

rule('access: a sign drawn by the CSS on a question is not read out', function* () {
  for (const file of globSync('**/*.css', { cwd: dist })) {
    for (const [, selector, body] of read(file).matchAll(/([^{}]*summary:{1,2}after[^{}]*)\{([^{}]*)\}/g)) {
      const contents = [...body.matchAll(/content:((?:"[^"]*"|[^;}"])*)/g)].map(([, value]) => value.trim());
      // The last one counts. The one before it is for browsers that do not know the "/".
      if (contents.length && !/^"[^"]+"\s*\/\s*""$/.test(contents.at(-1))) yield `${selector}: content is ${contents.at(-1)}, without / ""`;
    }
  }
});

/** Whether a media query of widths alone holds on a screen this wide. Any other condition counts as not met. */
const holds = (query, width) =>
  query.split(/\s+and\s+/).every((part) => {
    const [, sign, pixels] = part.match(/^\(\s*(width\s*[<>]=|min-width\s*:|max-width\s*:)\s*(\d+)px\s*\)$/) ?? [];
    return sign && (/>|min/.test(sign) ? width >= pixels : width <= pixels);
  });

/** What the site's CSS gives an element on a screen this wide: the most specific rule wins, then the last. */
function styleOf(element, property, width) {
  let won = { weight: -1 };
  for (const file of globSync('**/*.css', { cwd: dist })) {
    const css = read(file).replace(/@media\s*([^{]+?)\s*\{((?:[^{}]*\{[^{}]*\})*)[^{}]*\}/g, (_, query, rules) => (holds(query, width) ? rules : ''));
    for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const value = body.match(new RegExp(`(?:^|;)\\s*${property}\\s*:([^;]+)`))?.[1].trim();
      if (!value) continue;
      for (const selector of selectors.split(',').map((one) => one.trim())) {
        // Classes and tags in a row, and :not() of one, are enough to reach a table's cells and a breadcrumb's link.
        if (!/^([\w.\s>-]|:not\([\w.-]+\))+$/.test(selector)) continue;
        const weight = 100 * (selector.match(/\./g) ?? []).length + (selector.match(/(^|[\s>])[a-z]/g) ?? []).length;
        if (weight >= won.weight && element.closest('html').querySelectorAll(selector).includes(element)) won = { weight, value, selector };
      }
    }
  }
  return won;
}

rule('phones: a row name takes the whole width of its card', () =>
  onEachPage(function* ({ root }) {
    for (const table of root.querySelectorAll('table')) {
      const name = table.querySelector('tbody th');
      for (const width of [320, 640]) {
        const { value, selector } = styleOf(name, 'width', width);
        if (value !== 'auto') yield `"${name.text.trim()}" gets ${value} of its card at ${width} px, from ${selector}`;
      }
    }
  }));

rule('phones: a long word in a row name can break after a dot, not inside', () =>
  onEachPage(function* ({ root }) {
    // The narrowest card has room for about 20 letters at a 20 px root.
    for (const name of root.querySelectorAll('tbody th')) {
      const pieces = name.innerHTML.split('<wbr>').map((piece) => parse(piece).text);
      for (const word of pieces.flatMap((piece) => piece.split(/\s+/))) if (word.length > 20) yield `"${word}" is ${word.length} letters without a place to break`;
      for (const piece of pieces.slice(0, -1)) if (!piece.endsWith('.')) yield `"${piece}" breaks, but not after a dot`;
    }
  }));

rule('tables: a bold word in a row name has the weight of the words around it', () =>
  onEachPage(function* ({ root }) {
    for (const bold of root.querySelectorAll('tbody th strong')) {
      const name = bold.closest('th');
      for (const width of [320, 640, 641, 1440]) {
        const { value, selector } = styleOf(bold, 'font-weight', width);
        const around = styleOf(name, 'font-weight', width).value;
        if (value !== 'inherit' && value !== around) yield `"${bold.text}" is ${value} inside "${name.text.trim()}" at ${around}, at ${width} px, from ${selector}`;
      }
    }
  }));

rule('access: the link in a breadcrumb is underlined, not marked by its color alone', () =>
  onEachPage(function* ({ root }) {
    for (const link of root.querySelectorAll('.crumb a[href]')) {
      for (const width of [320, 1440]) {
        const { value, selector } = styleOf(link, 'text-decoration', width);
        if (!/\bunderline\b/.test(value)) yield `the breadcrumb link "${link.text}" has text-decoration ${value} at ${width} px, from ${selector}`;
      }
    }
  }));

rule('privacy: nothing loads from another host, except the counter', function* () {
  yield* onEachPage(function* ({ root }) {
    for (const { element, value } of addresses(root)) {
      if (element.tagName === 'A' || value === site.counter.src) continue;
      if (URL.parse(value, site.url)?.origin !== site.url) yield `<${element.tagName.toLowerCase()}> loads ${value}`;
    }
    for (const code of root.querySelectorAll('script:not([type="application/ld+json"]), style')) {
      for (const [found] of code.text.matchAll(/(https?:)?\/\/[\w-]+\.[\w.-]+/g)) yield `inline code names ${found}`;
    }
    const counters = root.querySelectorAll(`script[src="${site.counter.src}"]`);
    const { 'data-website-id': id, 'data-domains': domains } = counters[0]?.attributes ?? {};
    if (counters.length !== 1 || id !== site.counter.websiteId || domains !== site.domain) yield 'the counter is missing, doubled, or not limited to our domain';
  });
  for (const file of globSync('**/*.{css,js}', { cwd: dist })) {
    for (const [found] of read(file).matchAll(/(https?:)?\/\/[\w-]+\.[\w.-]+/g)) yield `${file} names ${found}`;
  }
});

rule('search: the sitemap is the list of live pages, and robots.txt lets everyone in', function* () {
  const listed = [...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)].map(([, loc, date]) => `${loc} ${date}`);
  const wanted = pages.filter(inSearch).map((page) => `${address(page)} ${page.modified}`);
  for (const entry of wanted) if (!listed.includes(entry)) yield `the sitemap lacks ${entry}`;
  for (const entry of listed) if (!wanted.includes(entry)) yield `the sitemap should not hold ${entry}`;
  const robots = read('robots.txt');
  if (!/^User-agent: \*\nAllow: \/$/m.test(robots) || /^Disallow: *\S/m.test(robots)) yield 'robots.txt does not allow everything';
  if (!robots.includes(`Sitemap: ${site.url}/sitemap.xml`)) yield 'robots.txt does not name the sitemap';
});

rule('search: the structured data is valid and has the types of its page', () =>
  onEachPage(function* ({ page, root }) {
    let graph = [];
    try {
      graph = root.querySelectorAll('script[type="application/ld+json"]').flatMap((script) => JSON.parse(script.text)['@graph']);
    } catch (error) {
      yield `it does not parse: ${error.message}`;
      return;
    }
    const types = graph.map((entry) => entry?.['@type']);
    if (types.join() !== TYPES[page.data].join()) yield `the types are [${types}], not [${TYPES[page.data]}]`;
    if (/FAQPage|aggregateRating|"review"/.test(JSON.stringify(graph))) yield 'it holds a FAQPage or a rating';
    const article = graph.find((entry) => entry?.['@type'] === 'Article');
    if (article && (article.author?.name !== site.maker || article.datePublished !== page.published || article.dateModified !== page.modified)) yield 'the article lacks its author or dates';
  }));

rule('words: nothing we agreed never to write', () =>
  onEachPage(function* ({ root }) {
    const attributes = root.querySelectorAll('*').flatMap((element) => Object.values(element.attributes));
    const words = [root.text, ...attributes].join('\n').replace(/\s+/g, ' ');
    for (const never of NEVER) if (never.test(words)) yield `it says "${words.match(never)[0]}"`;
  }));

rule('words: none is glued to the link or bold word beside it', () =>
  onEachPage(function* ({ html }) {
    for (const [found] of html.matchAll(/[\p{L}\p{N},.;:]<(a|strong|em|mark)\b[^>]*>[^<]*|<\/(a|strong|em|mark)>[\p{L}\p{N}]+/gu)) yield `a space is missing at "${found}"`;
  }));

rule('size: a phone\'s first screen stays under 150 KB, with at most 10 KB of script', () =>
  onEachPage(function* ({ html, root }) {
    // GitHub Pages compresses text. For a picture, count the largest version of its first format.
    const size = (url) => (/\.(css|js|svg)$/.test(url) ? gzipSync(read(url)).length : statSync(join(dist, url), { throwIfNoEntry: false })?.size ?? 0);
    const largest = (srcset) => srcset?.split(',').map((part) => part.trim().split(/\s+/)).sort((a, b) => parseInt(b[1]) - parseInt(a[1]))[0][0];
    const scripts = root.querySelectorAll('script:not([type="application/ld+json"])');
    const inline = scripts.reduce((sum, script) => sum + gzipSync(script.text).length * (script.text ? 1 : 0), 0);
    const own = scripts.map((script) => script.getAttribute('src')).filter((src) => src?.startsWith('/'));
    const eager = root.querySelectorAll('img:not([loading=lazy])').map((image) =>
      largest(image.closest('picture')?.querySelector('source')?.getAttribute('srcset') ?? image.getAttribute('srcset')) ?? image.getAttribute('src'));
    const linked = root.querySelectorAll('link[rel=stylesheet], link[rel=preload]').map((link) => link.getAttribute('href'));
    const sum = (urls) => [...new Set(urls)].reduce((total, url) => total + size(url), 0);
    const script = inline + sum(own) + COUNTER_SIZE;
    const total = gzipSync(html).length + sum([...linked, ...eager, ...own]) + COUNTER_SIZE;
    if (script > LIMIT.script) yield `${(script / KB).toFixed(1)} KB of script`;
    if (total > LIMIT.page) yield `${(total / KB).toFixed(1)} KB on the first screen`;
  }));
