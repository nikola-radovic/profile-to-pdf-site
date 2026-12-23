// What the tests of a single page share: reading files and the built pages.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { getPage } from '../src/pages.ts';

/** A file of this project as text, or nothing when it does not exist. */
export function read(path) {
  const file = fileURLToPath(new URL(`../${path}`, import.meta.url));
  return existsSync(file) ? readFileSync(file, 'utf8') : '';
}

/** A built page. One that was not built is empty. */
export function open(id) {
  const { path } = getPage(id);
  return parse(read(`dist${path.endsWith('/') ? `${path}index.html` : path}`), { comment: false });
}

/** The page's own content, without header, closing band and footer. */
export function mainOf(id) {
  const main = open(id).querySelector('main');
  assert.ok(main, `${getPage(id).path} was not built`);
  return main;
}

/** An element's text with single spaces. */
export const words = (element) => element?.text.replace(/\s+/g, ' ').trim();

/** The link with this text inside an element. */
export const linkIn = (element, text) => element?.querySelectorAll('a').find((link) => words(link) === text);
