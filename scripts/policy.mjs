// Copies the privacy policy from the extension's repository into this one.
//   npm run policy -- <extension folder>
// The original is docs/index.html there, and it is only read. The part from the
// "Introduction" heading up to the footer goes to src/policy/policy.html. Its
// words stay as they are; each heading gets an id. src/policy/source.json keeps
// the commit, the policy's own date, and a hash that a test compares.
// It stops when the file has uncommitted changes, or holds anything unexpected:
// the page writes this HTML out as it is.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ORIGINAL = 'docs/index.html';

/**
 * What the policy may hold: each tag, what it may stand directly in ('' is the
 * policy itself), and its attributes with their values. A browser repairs tags
 * in the wrong place, and could end our own page's blocks early.
 */
const ALLOWED = {
  h2: { in: [''] },
  h3: { in: [''] },
  p: { in: ['', 'div'] },
  ul: { in: ['', 'li'] },
  li: { in: ['ul'] },
  strong: { in: ['p', 'li'] },
  code: { in: ['p', 'li'] },
  div: { in: [''], class: /^highlight-box$/ },
  a: { in: ['p', 'li'], href: /^(https:\/\/|mailto:)/, target: /^_blank$/, rel: /^noopener noreferrer$/ },
};
/** Ids the page itself uses. */
const TAKEN = ['main', 'this-website'];

/** The committed policy file, and the commit that last changed it. */
export function readOriginal(folder) {
  const git = (...args) => execFileSync('git', ['-C', folder, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  if (git('status', '--porcelain', '--', ORIGINAL)) throw new Error(`${ORIGINAL} has uncommitted changes`);
  const commit = git('log', '-1', '--format=%H', '--', ORIGINAL).trim();
  if (!commit) throw new Error(`${ORIGINAL} is not in the repository`);
  return { file: git('show', `HEAD:./${ORIGINAL}`), commit };
}

/** The policy out of the whole file, with an id on every heading, and its own date. */
export function takePolicy(file) {
  const one = (pattern, name) => {
    const found = [...file.matchAll(pattern)];
    if (found.length !== 1) throw new Error(`expected one ${name}, found ${found.length}`);
    return found[0];
  };
  const [, updated] = one(/Last Updated: (\d{2}\.\d{2}\.\d{4})/g, '"Last Updated" date');
  const start = one(/<h2>Introduction<\/h2>/g, '"Introduction" heading').index;
  const end = one(/<footer>/g, 'footer').index;
  if (end < start) throw new Error('the footer stands before the "Introduction" heading');

  const open = [];
  const checked = file.slice(start, end).trimEnd().replace(/<[^>]*>?/g, (tag) => {
    const [, slash, name, attributes] = /^<(\/?)([a-z][a-z0-9]*)((?:[ \n]+[a-z]+="[^"<]*")*)>$/.exec(tag) ?? [];
    if (!Object.hasOwn(ALLOWED, name ?? '')) throw new Error(`unexpected in the policy: ${tag}`);
    if (slash) {
      if (attributes || open.pop() !== name) throw new Error(`${tag} closes nothing`);
      return tag;
    }
    const { in: parents, ...known } = ALLOWED[name];
    if (!parents.includes(open.at(-1) ?? '')) throw new Error(`${tag} stands in <${open.at(-1) ?? 'body'}>`);
    for (const [, key, value] of attributes.matchAll(/[ \n]([a-z]+)="([^"]*)"/g)) {
      if (!Object.hasOwn(known, key) || !known[key].test(value)) throw new Error(`unexpected in the policy: ${tag}`);
    }
    open.push(name);
    // The key principle looks like the site's other sheets.
    return tag.replace('class="highlight-box"', 'class="sheet key"');
  });
  if (open.length) throw new Error(`<${open.at(-1)}> is not closed`);

  const ids = [...TAKEN];
  const html = checked.replace(/<(h[23])>(.*?)<\/\1>/gs, (heading, tag, text) => {
    // Without its number, so a link still works when the sections are numbered anew.
    const id = text.toLowerCase().replace(/^\d+\./, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    // Plain letters only: a look-alike or a coded character would hide a doubled heading.
    if (!id || !/^[ -~]+$/.test(text) || /&\S/.test(text)) throw new Error(`a heading is not plain text: ${heading}`);
    if (ids.includes(id)) throw new Error(`the id "${id}" is taken: ${heading}`);
    ids.push(id);
    return `<${tag} id="${id}">${text}</${tag}>`;
  });
  // The page puts "This website" before it.
  if (ids.at(-1) !== 'contact-us') throw new Error('the last heading is not "Contact Us"');
  return { html: `${html}\n`, updated };
}

if (import.meta.main) {
  const [folder, ...extra] = process.argv.slice(2);
  if (!folder || extra.length) {
    console.error('Usage: npm run policy -- <extension folder>');
    process.exit(2);
  }
  try {
    const { file, commit } = readOriginal(folder);
    const { html, updated } = takePolicy(file);
    const sha256 = createHash('sha256').update(html).digest('hex');
    const target = fileURLToPath(new URL('../src/policy/', import.meta.url));
    mkdirSync(target, { recursive: true });
    writeFileSync(`${target}policy.html`, html);
    writeFileSync(`${target}source.json`, `${JSON.stringify({ commit, updated, sha256 }, null, 2)}\n`);
    console.log(`Copied the policy of ${updated}, last changed in ${commit.slice(0, 7)}. See what changed: git diff src/policy`);
  } catch (error) {
    console.error(`Nothing was copied: ${error.stderr?.trim() || error.message}`);
    process.exit(1);
  }
}
