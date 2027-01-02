// n78-tracks.mjs - THE NEXT TRACK EACH FLIGHT (src/game/nexttrack.ts): round trips from the menu to
// the home and back, the track each one lands on, the worker's times, and the frames of the home and
// the menu meanwhile. node tools/scratch/n78-tracks.mjs   env: TRIPS=8 STAY=3000 (ms at each end)
//   NOWORKER=1 (the worker's code never comes: the flights land on tracks that are built)
//   CPU=4 EXTRA=,switch=1 HOME_ID=mansion OUTDIR=dir (the flights' posts: tools/flightrows.mjs)
import { appendFileSync, mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const { env } = process, STAY = Number(env.STAY || 3000), TRIPS = Number(env.TRIPS || 8);
const CPU = Number(env.CPU || 1), OUT = env.OUTDIR || 'shots/n78';
mkdirSync(OUT, { recursive: true });
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true, home: env.HOME_ID || 'mansion' } };
const QUERY = '&menu=1&loadscreen=1&tapgate=0&hubcar=hatch-rwd&flyhand=1&flylook=1&flyworld=1&report=1'
  + (env.EXTRA || '').replace(/,/g, '&') + extraQuery();

/** In the page: the save, the worker's times, and the gaps between frames. */
function prepare([store]) {
  localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  localStorage.setItem('carsim.clock.v1', String(10 * 86400 + 50400));
  window.__log = [];
  window.__gaps = [];
  const Real = window.Worker, note = (text) => window.__log.push(text);
  window.Worker = class extends Real {
    constructor(...given) {
      super(...given);
      note('worker starts');
    }

    postMessage(level) {
      const began = performance.now();
      note(`asked ${level}`);
      super.addEventListener('message', (event) => {
        note(`${level} answered after ${Math.round(performance.now() - began)} ms`);
        const get = Object.getOwnPropertyDescriptor(MessageEvent.prototype, 'data').get;
        Object.defineProperty(event, 'data', { get() {
          const from = performance.now(), data = get.call(event);
          note(`${level} opened in ${(performance.now() - from).toFixed(1)} ms`);
          return data;
        } });
      }, { once: true });
      super.postMessage(level);
    }

    terminate() {
      note('worker ends');
      super.terminate();
    }
  };
  let last = 0;
  const tick = (now) => {
    if (last) window.__gaps.push(now - last);
    last = now;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const server = await startServer(), browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 440, height: 746 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 3 });
await context.addInitScript(prepare, [STORE]);
const page = await context.newPage(), errors = [];
page.setDefaultTimeout(150000);
page.on('pageerror', (err) => errors.push(String(err.stack || err)));
page.on('console', (line) => line.type() === 'error' && errors.push(line.text()));
page.on('request', (asked) => {
  const body = asked.method() === 'POST' ? asked.postData() ?? '' : '';
  if (/"kind":"flight/.test(body)) appendFileSync(`${OUT}/posts.jsonl`,
    JSON.stringify({ at: new Date().toISOString(), ...JSON.parse(body) }) + '\n');
});
const flew = async (button) => {
  await page.locator('#menu button', { hasText: button }).first().click();
  await page.waitForFunction(() => window.__game.renderer.flyView.stats.phase, null,
    { timeout: 20000, polling: 20 }).catch(() => console.log('(no flight)'));
  await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
    { polling: 50 });
};
/** The frames while a place is stood in. */
const stay = async (name) => {
  await page.evaluate(() => { window.__gaps.length = 0; });
  await page.waitForTimeout(STAY);
  const { gaps, log, level } = await page.evaluate(() => ({ gaps: window.__gaps.splice(0),
    log: window.__log.splice(0), level: window.__game.level.id }));
  console.log(`${name} ${level}: ${gaps.length} frames, over 25 ms ${
    gaps.filter((gap) => gap > 25).length}, longest ${Math.max(...gaps).toFixed(0)} | ${
    log.join('; ')}`);
};
if (env.NOWORKER === '1') await page.route('**/__trackworker.js', (asked) => asked.abort());
await page.goto(`${server.url}/?touch=1${QUERY}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
await page.waitForFunction(() => {
  const bar = document.getElementById('bootbar');
  return !bar || bar.className === 'gone';
});
const cdp = await context.newCDPSession(page);
if (CPU > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
await stay('first menu');
for (let trip = 0; trip < TRIPS; trip++) {
  await flew(/^STORY$/);
  await stay('home');
  await flew(/MAIN MENU/);
  await stay('menu');
}
const held = await page.evaluate(() => Math.round((performance.memory?.usedJSHeapSize ?? 0) / 1e6));
console.log(`heap ${held} MB, page errors: ${errors.length}`, errors.slice(0, 3).join('\n'));
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
