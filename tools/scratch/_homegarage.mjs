// _homegarage.mjs - THE FLAT'S GARAGE AND TYRE RACK, BEFORE AND AFTER THE RESTING VIEW MOVED (with
// ?homepass the flat's resting view is 5 m further south): the garage screen and the tyre-rack screen
// at 440x746, once with the old resting view (y 3, written over the module) and once with the new
// one; the pictures are compared pixel by pixel. Roaming cars are kept out of view by a long rest.
// node tools/scratch/_homegarage.mjs        writes shots/garage-<old|new>-<garage|rack>.png
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { decodePng } from '../lib/png.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: 6 }, (unused, i) => ({ id: 'c' + (i + 1), carId: POOL[(i * 5) % POOL.length],
    condition: 'fair', levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i * 3 })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const closeAll = async (code) => {
  // (a browser that will not close must not keep the process: it is given 5 s)
  await Promise.race([browser.close().catch(() => {}), new Promise((done) => setTimeout(done, 5000))]);
  try { server.stop?.(); } catch { /* (gone) */ }
  process.exit(code);
};
setTimeout(() => { console.log('HARD END: time limit'); closeAll(3); }, (Number(process.env.HARD_S) || 540) * 1000);
for (const kind of ['uncaughtException', 'unhandledRejection']) {
  process.on(kind, (err) => { console.log('FAILED', String(err).slice(0, 300)); closeAll(2); });
}
mkdirSync('shots', { recursive: true });

/**
 * The two screens with a resting view (old: y 3 written over the module; new: as built).
 * @param {string} tag old or new
 * @returns {Promise<string[]>} the picture paths
 */
async function take(tag) {
  const context = await browser.newContext({ viewport: { width: 440, height: 746 },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await context.addInitScript((data) => localStorage.setItem('carsim.story.v1', JSON.stringify(data)), store);
  if (tag === 'old') {
    await context.route('**/homes/flat.ts*', async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/(VIEW_BY_RACK = \{ x: 14\.5, y: )[^,]+/, '$13');
      await route.fulfill({ response: res, body });
    });
  }
  await context.route('**/homes/traffic.ts*', async (route) => {
    const res = await route.fetch();
    const body = (await res.text()).replace(/moving: \[[^\]]*\],\s*visitGapS: [^,]*,/,
      'moving: [1, 1], visitGapS: [2000, 2001],');
    await route.fulfill({ response: res, body });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
    + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=0&homeshow=flat&homepass=1'
    + '&homebuy=1&racksbycars=1');
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub-flat' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  const paths = [];
  await page.locator('#menu button, .hmenu button', { hasText: /GARAGE/ }).first().click();
  await page.waitForTimeout(3500);
  paths.push(`shots/garage-${tag}-garage.png`);
  await page.screenshot({ path: paths[0] });
  const rack = page.locator('button', { hasText: /TYRE RACK/ }).first();
  if (await rack.count()) {
    await rack.click();
    await page.waitForTimeout(3500);
    paths.push(`shots/garage-${tag}-rack.png`);
    await page.screenshot({ path: paths[1] });
  } else console.log(tag, 'no TYRE RACK button; buttons:',
    (await page.locator('button').allInnerTexts()).join(' | ').slice(0, 300));
  await context.close();
  return paths;
}

const oldPaths = await take('old'), newPaths = await take('new');
for (let i = 0; i < Math.min(oldPaths.length, newPaths.length); i++) {
  const { readFileSync } = await import('node:fs');
  const one = decodePng(readFileSync(oldPaths[i])), two = decodePng(readFileSync(newPaths[i]));
  let diff = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
  for (let p = 0; p < one.width * one.height; p++) {
    let same = true;
    for (let c = 0; c < 4; c++) if (one.rgba[p * 4 + c] !== two.rgba[p * 4 + c]) same = false;
    if (!same) {
      diff++;
      const x = p % one.width, y = Math.floor(p / one.width);
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
  }
  console.log(i ? 'TYRE RACK' : 'GARAGE', 'differing pixels:', diff, diff ? `in x ${x0}-${x1}, y ${y0}-${y1}` : '');
}
writeFileSync('shots/garage-done.txt', 'done');
await closeAll(0);
