// _laprows.mjs - every row of the LAP RECORDER opens its track and car and records a clean lap
// (the racing AI at the wheel). RAC3R_QUERY: the link's switches. PICS: the folder.
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, gotoGame, extraQuery } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'C:/Users/Admin/Desktop/G/_n80-lap/';
mkdirSync(OUT, { recursive: true });
let failed = 0;
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 890000);
const server = await startServer(), browser = await launchBrowser();
await Promise.all(['CROUGHED', 'SNOTTERTON', 'BRANDS', 'THRUSTON', 'SILLYSTONE'].map(async (row, i) => {
  await new Promise((resolve) => setTimeout(resolve, i * 15000));
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true });
  await context.addInitScript(() => localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1,
    backedOut: true, save: { v: 1, diff: 'game', money: 3000, rep: 214, licences: ['driving'],
      owned: [], done: ['tc5', 'hw-first'], tried: true, started: true } })));
  const page = await context.newPage(), errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await gotoGame(page, `${server.url}/?touch=1&menu=1&guide=0&rules=0&autopilot=1&loadscreen=0`
    + `&noaudio=1${extraQuery()}&flyfields=0&flylive=0&flysharp=0`);
  const tap = async (text) => {
    await page.waitForTimeout(1500);
    await page.locator('#menu button:visible', { hasText: text }).first().tap({ timeout: 200000 });
  };
  await tap('TEST');
  await tap('LAP RECORDER');
  await page.waitForTimeout(900);
  if (!i) await page.screenshot({ path: OUT + 'list.png' });
  await tap(row);
  const kept = () => page.evaluate(() => JSON.parse(localStorage.getItem('rac3r.laprec') || '{}').laps || []);
  for (let n = 0; n < 130 && !(await kept()).length; n++) await page.waitForTimeout(5000);
  const state = await page.evaluate(() => ({ level: window.__game.level.id,
    car: window.__game.car.spec.name, lap: window.__game.lap.lap, time: window.__game.lap.lapTime }));
  const laps = await kept();
  if (!laps.length || errors.length) failed++;
  console.log((laps.length && !errors.length ? 'ok   ' : 'FAIL ') + row, JSON.stringify(state),
    JSON.stringify(laps).slice(0, 200), errors.join(' | '));
  await page.screenshot({ path: OUT + row.toLowerCase() + '.png' });
  await context.close();
}));
await browser.close();
server.stop();
console.log(failed ? failed + ' FAILED' : 'ALL OK');
process.exit(failed ? 1 : 0);
