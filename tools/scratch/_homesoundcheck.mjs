// _homesoundcheck.mjs - THE HOME SOUNDS IN A BROWSER (?homesounds): the home on screen, then
//  1. SECONDS (default 180) of sources, files and decoded MB every 10 s, with the page errors;
//  2. going home and leaving 5 times (the game's frame word on, then off): no source left running;
//  3. the app in the background and back: no source doubled;
//  4. a recorded level (the unweighted RMS of the live output over 30 s) at the caravan by day
//     and the castle by night, to set beside tools' demo3 mixes.
// node tools/scratch/_homesoundcheck.mjs [seconds 180]    env: SIZE=440x746
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const SECONDS = Number(process.argv[2]) || 180;
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: 4 }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 5) % POOL.length],
    condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i * 3 })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--autoplay-policy=no-user-gesture-required'] });
// A HARD END: whatever happens (a timeout, a throw, a hang) the browser and the server are closed
// and the process exits by itself, HARD_S seconds at the most (default 540), so no leftover
// holds the job's port
const closeAll = async (code) => {
  // (a browser that will not close must not keep the process: it is given 5 s)
  await Promise.race([browser.close().catch(() => {}), new Promise((done) => setTimeout(done, 5000))]);
  try { server.stop?.(); } catch { /* (gone) */ }
  process.exit(code);
};
setTimeout(() => { console.log('HARD END: time limit'); closeAll(3); },
  (Number(process.env.HARD_S) || 540) * 1000);
for (const kind of ['uncaughtException', 'unhandledRejection']) {
  process.on(kind, (err) => { console.log('FAILED', String(err).slice(0, 300)); closeAll(2); });
}
const errors = [];

/**
 * Opens a home with the sound on and the clock at an hour.
 * @param id the home ('caravan' is the default level)
 * @param hour the game's hour
 * @returns the page
 */
async function openHome(id, hour) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await context.addInitScript((data) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    // (every connection to the speakers also feeds a level meter: the unweighted RMS)
    window.__rms = { sum: 0, count: 0 };
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...rest) {
      if (dest instanceof AudioDestinationNode && !this.__tapped) {
        this.__tapped = true;
        const meter = this.context.createScriptProcessor(4096, 1, 1);
        meter.onaudioprocess = (event) => {
          const input = event.inputBuffer.getChannelData(0);
          for (let i = 0; i < input.length; i++) window.__rms.sum += input[i] * input[i];
          window.__rms.count += input.length;
        };
        connect.call(this, meter);
        connect.call(meter, dest);
      }
      return connect.call(this, dest, ...rest);
    };
  }, store);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${id}: ${err}`));
  const shown = id === 'caravan' ? '' : `&homeshow=${id}`;
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&menu=1&story=1&storyhub=1&storybank=1`
    + `&storymoney=1&homecars=1&homeclock=1&homepass=1${process.env.BASE ? '' : '&homesounds=1'}&night=0${shown}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  await page.waitForTimeout(1500);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  const levelId = id === 'caravan' ? 'storyhub' : 'storyhub-' + id;
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  // (the game's frame word can be replaced from here: leaving a home on demand)
  await page.evaluate(() => {
    const audio = window.__game.audio, ask = audio.homeSounds;
    window.__homeOverride = null;
    audio.homeSounds = (frame) => ask(window.__homeOverride ?? frame);
  });
  await page.evaluate(async (at) => {
    const { CLOCK } = await import('/src/world/clock.ts');
    CLOCK.globalS = Math.floor(CLOCK.globalS / 86400) * 86400 + at * 3600;
  }, hour);
  return page;
}

const debug = (page) => page.evaluate(() => window.__game.audio.homeSoundDebug);

/**
 * Samples the sound every 10 s.
 * @param page the page
 * @param seconds how long
 * @returns the rows
 */
async function watch(page, seconds) {
  const rows = [];
  for (let at = 0; at < seconds; at += 10) {
    await page.waitForTimeout(10000);
    const state = await debug(page);
    rows.push(state ? `${at + 10}s ${state.home} src ${state.sources} files ${state.files} `
      + `decoded ${state.decodedMb} MB pools ${state.pools.length} gain ${state.gain.toFixed(2)}`
      : `${at + 10}s no home sound`);
  }
  return rows;
}

/**
 * The unweighted RMS of the live output over some seconds, dBFS.
 * @param page the page
 * @param seconds how long
 * @returns the level
 */
async function level(page, seconds) {
  const rain = await page.evaluate(async () => (await import('/src/world/weather.ts')).WEATHER.rain);
  console.log('  (rain now:', rain, ')');
  await page.evaluate(() => { window.__rms.sum = 0; window.__rms.count = 0; });
  await page.waitForTimeout(seconds * 1000);
  return page.evaluate(() => 10 * Math.log10(window.__rms.sum / Math.max(1, window.__rms.count) + 1e-12));
}

const caravan = await openHome('caravan', 12);
console.log('CARAVAN, noon');
for (const row of await watch(caravan, SECONDS)) console.log(' ', row);
console.log('  recorded level (unweighted RMS dBFS):', (await level(caravan, 30)).toFixed(1));
// leaving and coming back five times (the game's frame word), then the app in the background
console.log('LEAVE AND COME BACK x5');
for (let round = 1; round <= 5; round++) {
  await caravan.evaluate(() => { window.__homeOverride = { home: null, isOn: false, hour: 12, rain: 0,
    isDucked: false }; });
  await caravan.waitForTimeout(7000);
  const after = await debug(caravan);
  console.log(' ', round, 'left:', after ? `still ${after.sources} sources` : 'nothing running');
  await caravan.evaluate(() => { window.__homeOverride = null; });
  await caravan.waitForTimeout(6000);
  const back = await debug(caravan);
  console.log('   back:', back ? `${back.sources} sources, ${back.files} files` : 'not yet');
}
await caravan.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true });
  document.dispatchEvent(new Event('visibilitychange')); });
await caravan.waitForTimeout(2000);
await caravan.evaluate(() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true });
  document.dispatchEvent(new Event('visibilitychange')); });
await caravan.waitForTimeout(8000);
console.log('BACKGROUND AND BACK:', JSON.stringify(await debug(caravan)));
await caravan.context().close();
const castle = await openHome('carstle', 23);
console.log('CASTLE, night');
for (const row of await watch(castle, 60)) console.log(' ', row);
console.log('  recorded level (unweighted RMS dBFS):', (await level(castle, 30)).toFixed(1));
await castle.context().close();
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
