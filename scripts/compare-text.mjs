// Prints every difference in visible text between an approved page and a built one.
//   node scripts/compare-text.mjs <approved.html> <built.html>
// Lines with - are only in the approved page, lines with + only in the built one.
// Exit code: 0 for no difference, 1 for differences, 2 for a wrong call.
import { readFileSync } from 'node:fs';
import { NodeType, parse } from 'node-html-parser';

const UNSEEN = 'script, style, template, .review';
const INLINE = new Set(
  'A ABBR B CITE CODE DEL EM I INS KBD LABEL MARK Q S SMALL SPAN STRONG SUB SUP TIME U WBR'.split(' '),
);

/** A row of links or buttons: each one is its own line, however the file spaces them. */
function isRow(element) {
  const own = element.childNodes.some((node) => node.nodeType === NodeType.TEXT_NODE && node.text.trim());
  return !own && element.children.length > 1 && element.children.every(({ tagName }) => ['A', 'BUTTON'].includes(tagName));
}

/** The page's visible text, one line per block, with the spaces a browser would show. */
function lines(file) {
  const root = parse(readFileSync(file, 'utf8'), { comment: false });
  for (const element of root.querySelectorAll(UNSEEN)) element.remove();
  const text = (node) => {
    // A no-break space stays: a browser shows it as one.
    if (node.nodeType === NodeType.TEXT_NODE) return node.text.replace(/[ \t\r\n]+/g, ' ');
    if (node.tagName === 'BR') return '\n';
    const inside = node.childNodes.map(text).join('');
    const parent = node.parentNode;
    const inline = INLINE.has(node.tagName) && !node.classList.contains('btn') && !(parent?.tagName && isRow(parent));
    return inline ? inside : `\n${inside}\n`;
  };
  return text(root.querySelector('body') ?? root).split('\n').map((line) => line.replace(/ +/g, ' ').trim()).filter(Boolean);
}

/** The shortest list of removed and added lines that turns `a` into `b`. */
function difference(a, b) {
  const common = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      common[i][j] = a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }
  const found = [];
  for (let i = 0, j = 0; i < a.length || j < b.length; ) {
    if (i < a.length && j < b.length && a[i] === b[j]) [i, j] = [i + 1, j + 1];
    else if (j >= b.length || (i < a.length && common[i + 1][j] >= common[i][j + 1])) found.push(`- ${a[i++]}`);
    else found.push(`+ ${b[j++]}`);
  }
  return found;
}

const [approved, built, ...extra] = process.argv.slice(2);
if (!approved || !built || extra.length) {
  console.error('Usage: node scripts/compare-text.mjs <approved.html> <built.html>');
  process.exit(2);
}
const before = lines(approved);
const after = lines(built);
const found = difference(before, after);
for (const line of found) console.log(line);
console.log(`${found.length} different lines. Approved: ${before.length} lines, built: ${after.length}.`);
process.exitCode = found.length ? 1 : 0;
