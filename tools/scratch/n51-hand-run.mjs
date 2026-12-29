// n51-hand-run.mjs - THE STORY FLY-IN/OUT HAND-OVER, per frame (?flyhand): a page-side logger writes
// each frame's time, the trip's stats and the layer's place; n51-hand-model.mjs reads the rows.
// (Chromium's screencast gives a few dozen frames a trip, not one a vsync, so the displayed place
// cannot be matched picture by picture here: it is modelled from the lag, see the model tool.)
// node tools/scratch/n51-hand-run.mjs   env: ON=1 (&flyhand=1) SIZE=440x746 HOME_ID=flat|caravan
//   OUTDIR=dir GPU=1 EXTRA=&x=1 LEVEL=spa
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const { env } = process, ON = env.ON === '1';
const [WIDTH, HEIGHT] = (env.SIZE || '440x746').split('x').map(Number);
const OUT = env.OUTDIR || 'shots/n51';
mkdirSync(OUT, { recursive: true });
const HOME = env.HOME_ID || 'caravan';
const TAG = `${ON ? 'on' : 'off'}-${HOME}-${WIDTH}`;
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true,
  ...(HOME === 'caravan' ? {} : { home: HOME }) } };
const QUERY = '&story=1&storyhub=1&flylive=1&flyfields=1&flysharp=1&flyjoin=1&flywarm=1&menu=1'
  + '&level=' + (env.LEVEL || 'spa') + '&loadscreen=0&night=0&hubcar=hatch-rwd&tapgate=0'
  + (ON ? '&flyhand=1' : '') + (HOME === 'caravan' ? '' : '&homebuy=1') + (env.EXTRA || '')
  + extraQuery();

/** Before the page's scripts: the save, the dice, no highway menu race, the frame logger. */
function prepare([store, levelId]) {
  // (no highway: it has no fields to fly over; the menu race is the level asked for)
  const { find, filter } = Array.prototype;
  Array.prototype.find = function noRoad(test, self) {
    return /level\.endless/.test(String(test)) ? undefined : find.call(this, test, self);
  };
  Array.prototype.filter = function pick(test, self) {
    const found = filter.call(this, test, self);
    if (!found.length || !/MENU_CATS/.test(String(test))) return found;
    return filter.call(this, (level) => level.id === levelId);
  };
  localStorage.setItem('carsim.story.v1', JSON.stringify(store));
  let state = 3;
  Math.random = () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
  window.__rows = [];
  window.__on = false;
  // (this logger runs before the game's frame: its stats are those of the frame before, which is
  // the frame time it kept)
  let pending = null;
  const tick = (now) => {
    const stats = window.__game?.renderer?.flyView?.stats;
    if (window.__on && stats) {
      if (pending) {
        window.__rows.push({ t: pending, phase: stats.phase, metres: stats.metres,
          covered: stats.isCovered, up: stats.handUp, hand: stats.handFrame, ppm: stats.ppm,
          lead: stats.handOffsetPx, lag: stats.handLagMs });
      }
      pending = now;
    } else pending = null;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

const server = await startServer();
const browser = await launchBrowser({ args: env.GPU ? [] : ['--disable-gpu'] });
const errors = [];
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
  isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
await context.addInitScript(prepare, [STORE, env.LEVEL || 'spa']);
const page = await context.newPage();
page.setDefaultTimeout(150000);
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?touch=1${QUERY}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
await page.waitForFunction(() => {
  const bar = document.getElementById('bootbar');
  return !bar || bar.className === 'gone';
}, null, { timeout: 90000 });
await page.waitForTimeout(8000);
await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
const press = (pattern) => page.locator('#menu button', { hasText: pattern }).first().click();
const flyStarted = () => page.waitForFunction(() => window.__game.renderer.flyView.stats.phase,
  null, { timeout: 60000, polling: 20 });
const flyEnded = () => page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase,
  null, { timeout: 200000, polling: 100 });

if (!await page.locator('#menu button', { hasText: /MAIN MENU/ }).count()) {
  // (the first STORY of a session lands on the home without a fly)
  await press(/^STORY$/);
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(6000);
}
for (const [label, pattern] of [['out', /MAIN MENU/], ['in', /^STORY$/]]) {
  await page.evaluate(() => { window.__rows.length = 0; window.__on = true; });
  await press(pattern);
  await flyStarted();
  await flyEnded();
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__on = false; });
  const rows = await page.evaluate(() => window.__rows.slice());
  const stats = await page.evaluate(() => ({ ...window.__game.renderer.flyView.stats,
    level: window.__game.level.id }));
  writeFileSync(`${OUT}/${TAG}-${label}.json`, JSON.stringify({ rows, stats }));
  console.log(`${TAG} ${label}: ${rows.length} frames, level ${stats.level}, stats `
    + JSON.stringify(stats));
  await page.waitForTimeout(5000);
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('\n') : 'page errors: 0');
await browser.close();
server.stop();
process.exit(0);
