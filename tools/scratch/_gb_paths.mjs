// _gb_paths.mjs - THE PAGE'S WAYS OF LOADING THE GAME, each reaching window.__game with the boot
// bar up (the automation flag hidden, as a phone): (1) the itch.io build (tools/build.mjs, dist/)
// as the phone loads it; (2) that build with ?bundle=0; (3) the test server with the bundle's
// first fetch failing (the page falls back to loading it as a plain module); (4) the test server
// with ?bundle=0 (the modules).
// node tools/scratch/_gb_paths.mjs
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2',
  '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

/**
 * Serves dist/ as a static site (the itch.io page).
 * @returns {Promise<{ url: string, stop: () => void }>} the site
 */
async function serveDist() {
  const port = Number(process.env.DIST_PORT || 8195);
  const server = createServer(async (req, res) => {
    const asked = new URL(req.url, 'http://x').pathname;
    const path = asked === '/' ? '/index.html' : asked;
    try {
      const body = await readFile(join('dist', path));
      res.writeHead(200, { 'Content-Type': TYPES[extname(path)] || 'application/octet-stream' });
      res.end(body);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(port, resolve));
  return { url: `http://localhost:${port}`, stop: () => server.close() };
}

/**
 * Opens a page and reports whether the game started, how long it took and what the bar and the
 * page said.
 * @param {import('playwright').Browser} browser the browser
 * @param {string} name the case
 * @param {string} url the page
 * @param {(page: import('playwright').Page) => Promise<void>} [prepare] before the page opens
 */
async function tryPage(browser, name, url, prepare) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  if (prepare) await prepare(page);
  const start = Date.now();
  await page.goto(url, { waitUntil: 'commit' });
  const started = await page.waitForFunction('window.__game', null, { timeout: 90000,
    polling: 250 }).then(() => Date.now() - start).catch(() => -1);
  const seen = await page.evaluate(() => ({ bar: !!document.getElementById('bootbar'),
    text: document.querySelector('#boot p')?.textContent, tap: /TAP/i.test(document.body.innerText),
    kept: localStorage.getItem('rac3r.bootbar'),
    bytes: localStorage.getItem('rac3r.bundlebytes') })).catch(() => null);
  console.log(name, JSON.stringify({ startedMs: started, errors: errors.slice(0, 2), seen }));
  await context.close();
}

execFileSync(process.execPath, ['tools/build.mjs'], { stdio: 'ignore' });
const dist = await serveDist();
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-blink-features=AutomationControlled',
  '--disable-gpu'] });
try {
  await tryPage(browser, 'itch', dist.url + '/?touch=1');
  await tryPage(browser, 'itch-bundle0', dist.url + '/?touch=1&bundle=0');
  let failed = false;
  await tryPage(browser, 'fetch-fails-once', server.url + '/?touch=1', (page) =>
    page.route('**/__bundle.js', (route) => {
      if (failed) return route.continue();
      failed = true;
      return route.abort();
    }));
  console.log('fetch aborted:', failed);
  await tryPage(browser, 'server-bundle0', server.url + '/?touch=1&bundle=0');
} finally {
  await browser.close();
  server.stop?.();
  dist.stop();
}
process.exit(0);
