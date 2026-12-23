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
  const urls = new Map(), done = [];
  cdp.on('Network.requestWillBeSent', (ev) => urls.set(ev.requestId, ev.request.url));
  cdp.on('Network.loadingFinished', (ev) => done.push([Date.now() - start,
    (urls.get(ev.requestId) || '').replace(/^https?:\/\/[^/]+/, '').split('?')[0],
    ev.encodedDataLength]));
  const errors = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto(url, { waitUntil: 'commit', timeout: 120000 });
  const samples = [];
  let gameAt = -1, tapAt = -1;
  while (Date.now() - start < 150000) {
    const state = await page.evaluate(() => {
      const fill = document.querySelector('.fill');
      const scale = fill ? new DOMMatrix(getComputedStyle(fill).transform).a : -1;
      return { scale, game: !!window.__game, tap: /TAP/i.test(document.body.innerText) };
    }).catch(() => null);
    const now = Date.now() - start;
    if (state) {
      samples.push([now, +state.scale.toFixed(2)]);
      if (state.game && gameAt < 0) gameAt = now;
      if (state.tap && tapAt < 0) { tapAt = now; break; }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  const full = samples.findIndex((row) => row[1] >= 0.999);
  const bar = samples.slice(0, full < 0 ? undefined : full + 1).filter((row) => row[1] >= 0);
  // longest time the bar stood within 0.002 (half a pixel) of where it is until it first reached
  // the full bar, and the biggest step back
  let stall = 0, back = 0;
  bar.forEach((row, index) => {
    if (index && row[1] < bar[index - 1][1]) back = Math.max(back, bar[index - 1][1] - row[1]);
    let lower = -1;
    for (let before = index - 1; before >= 0 && lower < 0; before--)
      if (bar[before][1] <= row[1] - 0.002) lower = before;
    stall = Math.max(stall, row[0] - (lower < 0 ? 0 : bar[lower][0]));
  });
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
