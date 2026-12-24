// Makes the 1200 x 630 link-preview picture of each page in the sitemap: the page's
// headline beside a real resume page, in the site's own look.
//   npm run previews
// It reads the headlines from dist/, draws with the installed Chrome (or the one in
// CHROME_PATH), and writes to public/og/. Run it again after changing a headline.
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'node-html-parser';
import { inSearch, pages } from '../src/pages.ts';

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
/** The template beside each headline. */
const RESUME = {
  home: 'anchor',
  templates: 'stack',
  tailor: 'flow',
  'save-to-pdf': 'anchor',
  about: 'split',
  privacy: 'flow',
};

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => readFileSync(join(root, file));
const inline = (file, type) => `data:${type};base64,${read(file).toString('base64')}`;

const head = `<!doctype html><html lang="en"><meta charset="utf-8"><style>
@font-face{font-family:Hanken;src:url(${inline('src/assets/fonts/hanken-grotesk.woff2', 'font/woff2')});font-weight:400 800}
:root{--font-hanken:Hanken}
${read('src/site.css')}
body{width:1200px;height:630px;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:64px;padding:32px 48px 32px 64px}
.name{font-size:1.75rem;gap:14px;align-self:start;margin-top:24px}.name img{width:42px;height:42px;border-radius:10px}
.text{display:grid;grid-template-rows:auto 1fr}
h1{font-size:3.625rem;align-self:center;padding-bottom:40px;text-wrap:balance}
.paper{height:566px}
</style>`;

function picture(page) {
  const headline = parse(read(join('dist', page.path, 'index.html')).toString()).querySelector('main h1').text;
  return `${head}<div class="text">
<div class="name"><img src="${inline('public/icon128.png', 'image/png')}" alt=""><span>Profile<i>to</i><b>PDF</b></span></div>
<h1>${headline.replace(/\s+/g, ' ').trim()}</h1></div>
<div class="paper"><img src="${inline(`src/assets/${RESUME[page.id]}.png`, 'image/png')}" alt=""></div>`;
}

/** The installed Chrome with an empty profile, spoken to through a pipe. */
function openChrome(profile) {
  const chrome = spawn(
    CHROME,
    ['--headless=new', '--remote-debugging-pipe', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${profile}`],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] },
  );
  const waiting = new Map();
  let received = Buffer.alloc(0);
  chrome.stdio[4].on('data', (data) => {
    received = Buffer.concat([received, data]);
    for (let end; (end = received.indexOf(0)) >= 0; received = received.subarray(end + 1)) {
      const { id, result, error } = JSON.parse(received.subarray(0, end));
      const answer = waiting.get(id);
      waiting.delete(id);
      if (error) answer?.reject(new Error(error.message));
      else answer?.resolve(result);
    }
  });
  let last = 0;
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      waiting.set(++last, { resolve, reject });
      chrome.stdio[3].write(`${JSON.stringify({ id: last, method, params, sessionId })}\0`);
    });
  return { send, closed: new Promise((resolve) => chrome.on('exit', resolve)) };
}

const profile = mkdtempSync(join(tmpdir(), 'previews-'));
const { send, closed } = openChrome(profile);
try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const tab = (method, params) => send(method, params, sessionId);
  await tab('Emulation.setDeviceMetricsOverride', { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false });
  await tab('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  const { frameTree } = await tab('Page.getFrameTree');
  for (const page of pages.filter(inSearch)) {
    await tab('Page.setDocumentContent', { frameId: frameTree.frame.id, html: picture(page) });
    const { result } = await tab('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `Promise.all([document.fonts.load('800 58px Hanken'), ...[...document.images].map((image) => image.decode())])
        .then(() => document.fonts.ready)
        .then(() => document.documentElement.scrollHeight <= 630 && document.querySelector('h1').scrollWidth <= document.querySelector('h1').clientWidth)`,
    });
    if (result.value !== true) throw new Error(`${page.path}: the headline does not fit`);
    const { data } = await tab('Page.captureScreenshot', { format: 'png' });
    const file = join(root, 'public', page.preview.src);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, Buffer.from(data, 'base64'));
    console.log(`${page.path} ${file.slice(root.length)}`);
  }
} finally {
  await send('Browser.close').catch(() => {});
  await closed;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
