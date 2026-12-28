// _homewait.mjs - the first fly to the Story home, watched: its phase, frames drawn and what is on
// the page every 10 s. LINKQ: the link's switches; NOBLEND=1: also without ?allblend; GPU=1: real
// graphics.
import { startServer, launchBrowser } from '../lib/browser.mjs';

const LINK = '&' + (process.env.LINKQ || '').replaceAll(',', '&') + '&menu=1&noaudio=1';
const LV = { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
const SAVE = { v: 1, diff: 'game', money: 3845, rep: 259, licences: ['driving'], pick: 'coarsa-c',
  owned: [{ id: 'c1', carId: 'coarsa-c', condition: 'good', levels: LV }], done: ['tc5', 'hw-first'],
  tried: true, started: true, opened: [], told: { rep: 2000, licences: ['driving'] },
  market: { seed: 4242, bought: [], saved: [] } };
const LIMIT_MS = 420000;
let failed = 0;
const server = await startServer();
const browser = await launchBrowser({ args: process.env.GPU
  ? ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
  : ['--disable-gpu', '--mute-audio'] });
const links = process.env.NOBLEND ? [LINK, LINK.replace('&allblend=1', '')] : [LINK];
for (const link of links) for (const [width, height] of [[390, 760], [844, 390]]) {
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((save) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save }));
    let frames = 0;
    const count = () => { frames++; window.__frames = frames; requestAnimationFrame(count); };
    requestAnimationFrame(count);
  }, SAVE);
  const page = await context.newPage();
  page.on('pageerror', (err) => { failed++; console.log('FAIL page error', String(err)); });
  await page.goto(`${server.url}/?touch=1${link}`);
  await page.waitForFunction(() => window.__game?.menu && [...document.querySelectorAll(
    '#menu button')].some((each) => each.innerText.includes('STORY')
    && each.checkVisibility({ visibilityProperty: true })), null, { timeout: 400000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .find((each) => each.innerText.includes('STORY')).click());
  const began = Date.now();
  console.log(`--- ${width}x${height}`, link.includes('allblend') ? 'new races' : 'old races');
  let isUp = false;
  while (!isUp && Date.now() - began < LIMIT_MS) {
    const seen = await page.evaluate(() => {
      const cell = document.querySelector('.hrank'), menu = document.getElementById('menu');
      const stats = window.__game.renderer?.flyView?.stats ?? {};
      return { isUp: !!cell?.checkVisibility({ visibilityProperty: true }),
        frames: window.__frames, phase: stats.phase, trips: stats.trips, dropped: stats.dropped,
        waits: stats.waits, menu: menu.className };
    });
    ({ isUp } = seen);
    console.log(Math.round((Date.now() - began) / 1000) + ' s', JSON.stringify(seen));
    if (!isUp) await page.waitForTimeout(10000);
  }
  if (!isUp) failed++;
  console.log((isUp ? 'ok   ' : 'FAIL ') + 'the home shows');
  await context.close();
}
await browser.close();
server.stop();
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
