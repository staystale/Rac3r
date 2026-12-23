// _gb_boot.mjs - WHAT THE PHONE WAITS FOR AT THE START, as the phone loads it (the bundle, the boot
// bar; the automation flag hidden), at CPU x4 and a throttled network, with the owner's link
// switches. Per run: when the bundle finished, when window.__game was set, the boot bar's fill
// sampled every 250 ms, every file's transferred bytes (gzip as sent) and the time it finished.
// node tools/scratch/_gb_boot.mjs     env: NET_MBPS (10), NET_MS (50), CPU (4), TWICE (1: reload too)
import { startServer, launchBrowser } from '../lib/browser.mjs';

const FULL = 'story=1&storyhub=1&storybank=1&storymoney=1&flylive=1&flogger=1&licacc=1&hwnonum=1'
  + '&sponsorboards=1&testgrounds2=1&wideline=1&albertpark=1&indcancel=1&compassfinish=1&tracks=1'
  + '&linevary=1&hwcards=1&tcmissions2=1&tcexaminer=1&tclayout4=1&dakarvoice=1&pitsall=1'
  + '&interlagos=1&redbullring=1&imola=1&zandvoort=1&montreal=1&raceownstats=1&fluidcool=1'
  + '&saltsplit=1&stagesigns=1&trackdressing=1&tyrebrand=1&fieldbase=1&soundvariants=1'
  + '&codriverreact=1';
const MBPS = Number(process.env.NET_MBPS || 10), LATENCY = Number(process.env.NET_MS || 50);
const CPU = Number(process.env.CPU || 4);

/**
 * The bar's share in each screencast frame (what the compositor drew: the page's own style reads
 * stand still while its main thread is busy), found by scanning the bar's row for its fill.
 * @param {import('playwright').Browser} browser the browser (a page of its own decodes)
 * @param {{ at: number, data: string }[]} frames the frames
 * @param {{ x: number, y: number, width: number, height: number }} well the bar's box
 * @returns {Promise<number[][]>} [ms, share] a frame
 */
async function barSeries(browser, frames, well) {
  const reader = await browser.newPage();
  const shares = await reader.evaluate(async ({ pictures, box }) => {
    const out = [];
    for (const { at, data } of pictures) {
      const image = new Image();
      image.src = 'data:image/jpeg;base64,' + data;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width; canvas.height = image.height;
      const context = canvas.getContext('2d');
      context.drawImage(image, 0, 0);
      const scale = image.width / 390;
      const row = context.getImageData(Math.round(box.x * scale), Math.round((box.y + box.height / 2)
        * scale), Math.round(box.width * scale), 1).data;
      const pixel = (index) => [row[index * 4], row[index * 4 + 1], row[index * 4 + 2]];
      const empty = pixel(row.length / 4 - 4);
      let filled = 3;
      const differs = (index) => pixel(index).reduce((sum, value, channel) =>
        sum + Math.abs(value - empty[channel]), 0) > 90;
      while (filled < row.length / 4 - 3 && differs(filled)) filled++;
      out.push([at, +((filled - 3) / (row.length / 4 - 6)).toFixed(3)]);
    }
    return out;
  }, { pictures: frames, box: well });
  await reader.close();
  return shares;
}

/**
 * The stretches over 1 s in which the drawn bar did not move by a pixel and a half.
 * @param {number[][]} bar [ms, share] a frame
 * @param {number} pixel one pixel of the bar as a share
 * @returns {number[][]} [from ms, to ms, share] a stretch
 */
function gaps(bar, pixel) {
  const found = [];
  let mark = bar[0];
  for (const row of bar) {
    if (row[1] >= mark[1] + pixel * 1.5) {
      if (row[0] - mark[0] > 1000) found.push([mark[0], row[0], mark[1]]);
      mark = row;
    }
  }
  return found;
}

/**
 * One page load in the given context, timed.
 * @param {import('playwright').BrowserContext} context the context (keeps localStorage)
 * @param {string} url the page
 * @param {string} label the run's name
 */
async function load(context, url, label) {
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: LATENCY,
    downloadThroughput: MBPS * 125000, uploadThroughput: MBPS * 125000 });
  const start = Date.now();
  const frames = [];
  cdp.on('Page.screencastFrame', (ev) => {
    frames.push({ at: Math.round(ev.metadata.timestamp * 1000 - start), data: ev.data });
    cdp.send('Page.screencastFrameAck', { sessionId: ev.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 50, maxWidth: 390,
    maxHeight: 844, everyNthFrame: 1 });
  const urls = new Map(), done = [];
  cdp.on('Network.requestWillBeSent', (ev) => urls.set(ev.requestId, ev.request.url));
  cdp.on('Network.loadingFinished', (ev) => done.push([Date.now() - start,
    (urls.get(ev.requestId) || '').replace(/^https?:\/\/[^/]+/, '').split('?')[0],
    ev.encodedDataLength]));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(url, { waitUntil: 'commit', timeout: 120000 });
  const samples = [];
  let gameAt = -1, tapAt = -1, well = null;
  while (Date.now() - start < 150000) {
    const state = await page.evaluate(() => {
      const fill = document.querySelector('.fill');
      const scale = fill ? new DOMMatrix(getComputedStyle(fill).transform).a : -1;
      const box = document.querySelector('.well')?.getBoundingClientRect();
      return { scale, box: box && { x: box.x, y: box.y, width: box.width, height: box.height },
        game: !!window.__game, tap: /TAP/i.test(document.body.innerText) };
    }).catch(() => null);
    const now = Date.now() - start;
    if (state) {
      if (state.box && !well) well = state.box;
      samples.push([now, +state.scale.toFixed(2)]);
      if (state.game && gameAt < 0) gameAt = now;
      if (state.tap && tapAt < 0) { tapAt = now; break; }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  await cdp.send('Page.stopScreencast').catch(() => undefined);
  const seen = well ? await barSeries(context.browser(), frames, well) : [];
  // (up to the full bar, or the frame where the bar is replaced by the tap button)
  const full = seen.findIndex((row, index) => row[1] >= 0.99
    || (index && row[1] < seen[index - 1][1] - 0.3));
  const bar = full < 0 ? seen : seen.slice(0, seen[full][1] >= 0.99 ? full + 1 : full);
  // longest time the drawn bar stood within 1 px of where it is, until it first reached the full
  // bar, and the biggest step back
  const pixel = 1 / (well ? well.width : 250);
  let stall = 0, back = 0;
  bar.forEach((row, index) => {
    if (index && row[1] < bar[index - 1][1]) back = Math.max(back, bar[index - 1][1] - row[1]);
    let lower = -1;
    for (let before = index - 1; before >= 0 && lower < 0; before--)
      if (bar[before][1] <= row[1] - pixel * 1.5) lower = before;
    stall = Math.max(stall, row[0] - (lower < 0 ? 0 : bar[lower][0]));
  });
  console.log(label, 'GAPS', JSON.stringify(gaps(bar, pixel)));
  console.log(label, 'FRAMES', frames.length, 'SERIES', JSON.stringify(bar.filter((row, index) =>
    index % Math.max(1, Math.floor(bar.length / 40)) === 0)));
  const kept = await page.evaluate(() => localStorage.getItem('rac3r.bootbar')).catch(() => null);
  console.log(label, 'BARCHECK', JSON.stringify({ longestStillMs: stall, maxBack: +back.toFixed(3),
    last: bar.length ? bar[bar.length - 1] : null, kept }));
  const bundle = done.find((row) => row[1] === '/__bundle.js');
  const bytes = done.reduce((sum, row) => sum + row[2], 0);
  const byKind = {};
  for (const [, path, size] of done) {
    const kind = /sound/.test(path) ? 'sound' : /woff|font/.test(path) ? 'font'
      : /thumbs|art/.test(path) ? 'pictures' : /__bundle/.test(path) ? 'bundle' : 'other';
    byKind[kind] = (byKind[kind] || 0) + size;
  }
  console.log(label, JSON.stringify({ net: `${MBPS}Mbps/${LATENCY}ms/cpu${CPU}`,
    bundleDoneMs: bundle && bundle[0], bundleKB: bundle && Math.round(bundle[2] / 1000),
    gameMs: gameAt, tapMs: tapAt, files: done.length, totalKB: Math.round(bytes / 1000),
    byKindKB: Object.fromEntries(Object.entries(byKind).map(([k, v]) => [k, Math.round(v / 1000)])),
    errors: errors.slice(0, 2) }));
  console.log(label, 'BAR', JSON.stringify(samples.filter((row, i) => i % 5 === 0)));
  console.log(label, 'LAST', JSON.stringify(done.slice(-6)));
  await page.close();
}

const server = await startServer();
await fetch(`${server.url}/__bundle.js`).then((res) => res.arrayBuffer());
const browser = await launchBrowser({ args: ['--disable-blink-features=AutomationControlled',
  '--disable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  const url = `${server.url}/?touch=1&${FULL}`;
  await load(context, url, 'first');
  if (process.env.TWICE !== '0') await load(context, url, 'second');
  await context.close();
} finally {
  await browser.close();
  server.stop?.();
}
process.exit(0);
