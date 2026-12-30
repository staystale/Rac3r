// n51-looks.mjs - PICTURES OF THE FIELDS OF THE STORY FLY NEXT TO A LEVEL'S OWN COUNTRYSIDE (look only).
// The fly is run from the menu with LEVEL as the menu's track: at the peak zoom the live game shows
// that level's own countryside (phase cruise), then the layer shows the fields flown over (phases
// leaving / look / joining), then the live game over the home's land (over). One picture of each.
// node tools/scratch/n51-looks.mjs   env: LEVELS=dongington,croughed SIZE=440x746 OUTDIR=dir
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const { env } = process;
const [WIDTH, HEIGHT] = (env.SIZE || '440x746').split('x').map(Number);
const OUT = env.OUTDIR || 'shots/n51looks';
mkdirSync(OUT, { recursive: true });
const HOME = env.HOME_ID || 'caravan';
const STORE = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 2200, rep: 4, licences: [],
  owned: [], done: ['tc1', 'tc2'], tried: true, started: true,
  ...(HOME === 'caravan' ? {} : { home: HOME }) } };
const QUERY = '&story=1&storyhub=1&flylive=1&flyfields=1&flysharp=1&flyjoin=1&flywarm=1&menu=1'
  + '&loadscreen=0&night=0&hubcar=hatch-rwd&tapgate=0' + (process.env.ON === '1' ? '&flylook=1' : '') + (HOME === 'caravan' ? '' : '&homebuy=1');
const TAG = (process.env.ON === '1' ? 'after' : 'before') + (HOME === 'caravan' ? '' : '-' + HOME);
const server = await startServer();
const browser = await launchBrowser({ args: [] });
const errors = [];
// (a failed run must not leave its server on the port)
process.on('uncaughtException', (err) => {
  console.log(String(err));
  server.stop();
  process.exit(1);
});

/** Before the page's scripts: the save, the dice, the menu's level. */
function prepare([store, levelId]) {
  // (no highway: it has no fields to fly over)
  const { find } = Array.prototype;
  Array.prototype.find = function noRoad(test, self) {
    return /level\.endless/.test(String(test)) ? undefined : find.call(this, test, self);
  };
  const { filter } = Array.prototype;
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
}

for (const level of (env.LEVELS || 'dongington,croughed').split(',')) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript(prepare, [STORE, level]);
  const page = await context.newPage();
  page.setDefaultTimeout(150000);
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1${QUERY}&level=${level}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 280000 });
  await page.waitForFunction(() => {
    const bar = document.getElementById('bootbar');
    return !bar || bar.className === 'gone';
  }, null, { timeout: 90000 });
  await page.waitForTimeout(8000);
  await page.evaluate(() => { window.__game.menu.profile.name = 'RIDER'; });
  console.log(level + ' level ' + await page.evaluate(() => window.__game.level.id));
  // (the first STORY of a session lands on the home without a fly: out and in again)
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(6000);
  await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
  await page.waitForFunction(() => window.__game.renderer.flyView.stats.trips > 0, null,
    { polling: 100 });
  await page.waitForFunction(() => !window.__game.renderer.flyView.stats.phase, null,
    { polling: 100, timeout: 200000 });
  await page.waitForTimeout(5000);
  console.log('back on ' + await page.evaluate(() => window.__game.level.id));
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  const taken = new Set(), began = Date.now();
  let lastLandZoom = -1;
  while (Date.now() - began < 200000) {
    const stats = await page.evaluate(() => ({ ...window.__game.renderer.flyView.stats }));
    if (!stats.phase && taken.size) break;
    const zoomNow = await page.evaluate(() => window.__game.renderer.drawnZoom);
    const key = stats.phase === 'climb' && zoomNow > 0.28 && zoomNow < 0.45 ? 'yardstick'
      : stats.phase === 'cruise' || stats.phase === 'over' || stats.phase === 'joining'
        ? stats.phase + (stats.phase === 'cruise' ? '' : stats.isCovered ? '-layer' : '-live') : '';
    // (the landing's zoom crosses 0.28, where the live tiles take over from the sheets)
    const landKey = stats.phase === 'landing' && zoomNow > 0.2 && zoomNow < 0.4
      && Math.abs(zoomNow - lastLandZoom) > 0.025 ? 'landing-z' + zoomNow.toFixed(2) : '';
    if (landKey) {
      lastLandZoom = zoomNow;
      writeFileSync(`${OUT}/${TAG}-${level}-${landKey}.png`, await page.screenshot({ type: 'png' }));
      console.log(`${level} ${landKey}`);
    }
    if (key && !taken.has(key)) {
      taken.add(key);
      writeFileSync(`${OUT}/${TAG}-${level}-${key}.png`, await page.screenshot({ type: 'png' }));
      console.log(`${level} ${key} at ${Math.round(stats.metres)} m ppm ${stats.ppm}`);
      // (six more pictures one after the other: does a field's fine drawing crawl as it moves?)
      if (key === 'joining-layer' && env.MOVE === '1') {
        for (let frame = 1; frame <= 6; frame++) {
          writeFileSync(`${OUT}/${TAG}-${level}-move${frame}.png`, await page.screenshot({
            type: 'png', clip: { x: 0, y: 0, width: WIDTH, height: 300 } }));
        }
      }
    }
    await page.waitForTimeout(40);
  }
  console.log(TAG + ' ' + level + ' stats ' + JSON.stringify(await page.evaluate(() => {
    const { stats } = window.__game.renderer.flyView;
    return { sheetMs: stats.sheetMs, stripMs: stats.stripMs, strips: stats.stripsPainted,
      mostStripMb: stats.mostStripMb, mostSheetMb: stats.mostSheetMb, waits: stats.waits,
      slowed: stats.slowed, lateLooks: stats.lateLooks, denseMissed: stats.denseMissed, lookMs: stats.lookMs };
  })));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join('\n') : 'page errors: 0');
await browser.close();
server.stop();
process.exit(0);
