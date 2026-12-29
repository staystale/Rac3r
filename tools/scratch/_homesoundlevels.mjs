// _homesoundlevels.mjs - THE HOME SOUNDS' OWN BUS LEVEL, every home by day (12:00) and by night (23:00):
// the unweighted RMS at the home sounds' master gain (audiohomes.ts tapHomeSounds), 45 s after 40 s
// of settling; to be compared with tools/scratch/_homerefs.mjs. env HOMES=caravan,flat,...
// node tools/scratch/_homesoundlevels.mjs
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
  try { await browser.close(); } catch { /* (gone) */ }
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


/**
 * The home bus level over some seconds (tapped at the home sounds' own master, not the speakers).
 * @param page the page
 * @param seconds how long
 * @returns dBFS, unweighted RMS
 */
async function busLevel(page, seconds) {
  await page.evaluate(() => window.__game.audio.homeTapLevel);
  await page.waitForTimeout(seconds * 1000);
  return page.evaluate(() => window.__game.audio.homeTapLevel);
}

const HOMES = (process.env.HOMES || 'caravan,flat,terrace,semi,detached,mansion,carstle').split(',');
for (const home of HOMES) {
  const page = await openHome(home, 12);
  // (the meter must be on before the home starts: leave for a few seconds, tap, come back)
  await page.evaluate(() => { window.__homeOverride = { home: null, isOn: false, hour: 12, rain: 0,
    isDucked: false }; });
  await page.waitForTimeout(6000);
  await page.evaluate(() => { window.__game.audio.tapHomeSounds(true); window.__homeOverride = null; });
  await page.waitForTimeout(40000);
  const day = await busLevel(page, 45);
  await page.evaluate(async () => {
    const { CLOCK } = await import('/src/world/clock.ts');
    CLOCK.globalS = Math.floor(CLOCK.globalS / 86400) * 86400 + 23 * 3600;
  });
  await page.waitForTimeout(40000);
  const night = await busLevel(page, 45);
  console.log(home.padEnd(9), 'bus day', day.toFixed(1), 'night', night.toFixed(1), 'dBFS unweighted');
  await page.context().close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await closeAll(0);
