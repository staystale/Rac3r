// fc-picload.mjs - THE OPENING LOAD ON A THROTTLED CONNECTION, ?picload off and on. A fresh
// context each (no cache), Network.emulateNetworkConditions (NET=fast3g|slow4g), the page opened
// as a phone does (menu, loading bar, tap gate): ms to the TAP TO START button, ms until the last
// hand-made picture (art/*.png) finished, the picture bytes and requests, and (picload on) that a
// scenery card draws without a new request.
// [NET=fast3g] [Q=] CHECK_PORT=8196 node tools/scratch/fc-picload.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from '../lib/browser.mjs';

// the BUILT game (node tools/build.mjs: dist/), served gzipped as a host does
const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.css': 'text/css', '.woff2': 'font/woff2', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg', '.map': 'application/json' };
/** Starts the static server of dist on CHECK_PORT. */
async function startServer() {
  const port = Number(process.env.CHECK_PORT || 8196);
  const http = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (path.endsWith('/')) path += 'index.html';
      const file = join(DIST, normalize(path));
      let body = await readFile(file);
      const type = TYPES[extname(file)] || 'application/octet-stream';
      const headers = { 'content-type': type, 'cache-control': 'max-age=60' };
      if (['.js', '.html', '.json', '.css'].includes(extname(file))) { body = gzipSync(body); headers['content-encoding'] = 'gzip'; }
      res.writeHead(200, headers);
      res.end(body);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((resolve) => http.listen(port, resolve));
  return { url: 'http://localhost:' + port, stop: () => http.close() };
}

const PROFILES = {
  fast3g: { latency: 562.5, downloadThroughput: 1.6 * 1024 * 1024 / 8 * 0.9, uploadThroughput: 750 * 1024 / 8 * 0.9 },
  slow4g: { latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 },
};
const net = PROFILES[process.env.NET || 'fast3g'];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const results = [];
try {
  for (const flag of ['', '&picload=1']) {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(String(err)));
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: false });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, ...net });
    const art = new Map();
    let artRequests = 0, totalBytes = 0, requests = 0;
    cdp.on('Network.requestWillBeSent', (event) => {
      requests++;
      if (/\/assets\/thumbs\/art\//.test(event.request.url)) { artRequests++; art.set(event.requestId, { url: event.request.url }); }
    });
    cdp.on('Network.loadingFinished', (event) => {
      totalBytes += event.encodedDataLength;
      const entry = art.get(event.requestId);
      if (entry) { entry.bytes = event.encodedDataLength; entry.doneAt = Date.now(); }
    });
    const began = Date.now();
    await page.goto(`${server.url}/?menu=1&guide=0&rules=0&noaudio=1${flag}${process.env.Q || ''}`, { waitUntil: 'commit' });
    // (the screen is done when the page asks for the tap: its button, or the bar gone)
    await page.waitForFunction(() => window.__game && (document.querySelector('.tapbtn') || /fading|gone/.test(document.getElementById('bootbar')?.className ?? 'gone')), null,
      { timeout: 300000, polling: 100 }).catch(async () => {
      console.log('timeout; requests', requests, JSON.stringify(await page.evaluate(() => document.body.innerText.slice(0, 200))));
    });
    const tapMs = Date.now() - began;
    await page.screenshot({ path: process.env.TEMP + '/fc-pic-' + (flag ? 'on' : 'off') + '.png' });
    // (let the background reads finish)
    await page.waitForTimeout(20000);
    const doneAts = [...art.values()].filter((entry) => entry.doneAt).map((entry) => entry.doneAt - began);
    const artBytes = [...art.values()].reduce((sum, entry) => sum + (entry.bytes || 0), 0);
    results.push({ flag: flag || 'off', net: process.env.NET || 'fast3g', msToBarEnd: tapMs,
      artRequests, artDoneByBarEnd: doneAts.filter((at) => at <= tapMs).length, artFinishedBy: Math.max(0, ...doneAts), artBytes, requests, totalBytes, errors: errors.length });
    console.log(JSON.stringify(results[results.length - 1]));
    await ctx.close();
  }
} finally {
  await browser.close();
  server.stop();
}
process.exit(0);
