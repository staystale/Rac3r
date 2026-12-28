// _topthreepics.mjs - ?topthree: ACCOLADES (the grid) and the trophy room with 1st, 2nd, 3rd, 4th, 8th
// and a DNF in the save, the switch off then on, at 390x660. Pictures in tools/scratch/topthreepics/.
//   RAC3R_QUERY=trophyset=1,trophyhome=1 CHECK_PORT=8194 node tools/scratch/_topthreepics.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
for (const pair of ['trophyset=1', 'storyevents=1', 'trophyhome=1']) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const OUT = new URL('./topthreepics/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const { trophyEvents } = await import('../../src/story/trophyplace.ts');
const UP = { width: 390, height: 660 };
const BASE = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather trophyset trophyhome').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&menu=1&touch=1&guide=0&loadscreen=0&noaudio=1';
const PLACES = [1, 2, 3, 4, 8, 3, 8, 5, 1, 2, 4, 6, 3, 9, 7, 0];
const events = {};
trophyEvents().forEach((event, index) => {
  const top = PLACES[index % PLACES.length];
  if (!top) return;
  events[event.id] = { season: 1, paid: true, dealt: 30, places: event.venues.map(() => top),
    pts: event.venues.map(() => 5), best: event.venues.map(() => top), bonus: true,
    rv: Array.from({ length: event.rivals }, (unused, slot) => (slot < top - 1 ? 999 : 0)), top, last: top };
});
const save = { v: 1, diff: 'game', money: 20000, rep: 120, licences: ['driving', 'ards'], owned: [
  { id: 'c1', carId: 'hatch-fwd', condition: 'good', levels: { engine: 2, body: 2, suspension: 2,
    drivetrain: 2, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true, started: true,
market: { seed: 4242, bought: [], saved: [] }, events, diamonds: [] };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 900000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
for (const [tag, extra] of [['before', ''], ['after', '&topthree=1']]) {
  const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1${BASE}${extra}&night=0`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await page.locator('#menu button:visible', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
  await page.waitForTimeout(3500);
  await page.locator('#menu button:visible', { hasText: /^MORE/ }).first().click();
  await page.waitForTimeout(1000);
  await page.locator('#menu button:visible', { hasText: /^ACCOLADES/ }).first().click();
  await page.waitForTimeout(1200);
  console.log(tag, 'GRID line:', await page.evaluate(() => document.querySelector('#menu .pane .sub')?.innerText));
  await page.screenshot({ path: OUT + 'grid-' + tag + '.png' });
  await page.locator('#menu button:visible', { hasText: /BACK/ }).last().click();
  await page.waitForTimeout(800);
  await page.locator('#menu button:visible', { hasText: /BACK/ }).last().click();
  await page.waitForTimeout(1500);
  const house = page.locator('.htap[aria-label="Trophy room"]');
  if (await house.count() && await house.first().isVisible()) {
    await house.first().click({ noWaitAfter: true });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: OUT + 'room-' + tag + '.png' });
  } else console.log(tag, 'house tap not visible');
  await context.close();
}
console.log('DONE page errors:', errors.length, errors.join(' | '));
await browser.close();
server.stop();
