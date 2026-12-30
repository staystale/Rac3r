// _n58bake.mjs - THE PARKED CARS' LAYER AGAINST THE LIVE CARS (?homegarage, render/parkedbake.ts):
// the same home with the same cars in two pages, one baked (the default with the switch) and one
// with &skip=parkedbake (every car live); after the layer has settled, both are photographed
// (menu hidden) and compared pixel by pixel, then one car is moved in each and they are compared
// again (the car must leave the layer in the same frame: no double, no gap).
// node tools/scratch/_n58bake.mjs <out dir> <home id> <cars> [night] ; env SIZE=440x746 SETTLE=15
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { decodePng } from '../lib/png.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'n58bake') + '/', HOME = process.argv[3] || 'detached';
const COUNT = Number(process.argv[4] || 40), NIGHT = process.argv[5] === 'night' ? 1 : 0;
const [WIDTH, HEIGHT] = (process.env.SIZE || '440x746').split('x').map(Number);
const SETTLE = Number(process.env.SETTLE || 15);
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id));
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 900000, rep: 1700,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true, home: HOME,
  ...(HOME === 'carstle' ? { carstleTrack: 'a' } : {}),
  cards: { homes: ['flat', 'terrace', 'semi', 'detached', 'mansion', 'carstle'], offers: [],
    guides: ['garage'] },
  owned: Array.from({ length: COUNT }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 7) % POOL.length].id, condition: 'fair',
    levels: stockLevels(POOL[(i * 7) % POOL.length].id), uses: i * 3 })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const levelId = 'storyhub-' + HOME + (HOME === 'carstle' ? '-a' : '');

/** Opens the home, waits for the layer to settle, hides the menu. */
async function open(extra) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.addInitScript((data) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(data)), store);
  const page = await context.newPage();
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
    + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&homebuy=1&carstle=1&owncards=1'
    + `&homegarage=1&night=${NIGHT}${extra}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(SETTLE * 1000);
  await page.addStyleTag({ content: '#menu, .hmenu, .hstrip { opacity: 0 !important; }' });
  await page.waitForTimeout(800);
  return { page, context, errors };
}

/** Compares two pictures: pixels that differ at all, by more than 2, and the biggest step. */
function compare(one, two) {
  const first = decodePng(one), second = decodePng(two);
  let any = 0, big = 0, most = 0;
  for (let i = 0; i < first.rgba.length; i += 4) {
    const step = Math.max(Math.abs(first.rgba[i] - second.rgba[i]),
      Math.abs(first.rgba[i + 1] - second.rgba[i + 1]), Math.abs(first.rgba[i + 2] - second.rgba[i + 2]));
    if (step) any++;
    if (step > 2) big++;
    most = Math.max(most, step);
  }
  return `${any} pixels differ (${(100 * any / (first.width * first.height)).toFixed(3)} %), `
    + `${big} by more than 2, biggest step ${most}`;
}

const baked = await open(''), live = await open('&skip=parkedbake');
const tag = `${OUT}${HOME}-${COUNT}${NIGHT ? '-night' : ''}`;
const shot = async (side, name) => {
  const path = `${tag}-${name}-${side}.png`;
  await (side === 'baked' ? baked : live).page.screenshot({ path });
  return path;
};
const settled = [await shot('baked', 'settled'), await shot('live', 'settled')];
console.log(HOME, COUNT, NIGHT ? 'night' : 'day', 'settled, baked against live:',
  compare(settled[0], settled[1]));
// a car woken and moved in each: it must leave the layer in the same frame
for (const side of [baked, live]) {
  await side.page.evaluate(() => {
    const rows = window.__game.traffic.parked.filter((row) => row.isHome);
    const row = rows[Math.min(rows.length - 1, 12)];
    row.car.x += 3.2;
    row.car.heading += 0.3;
  });
  await side.page.waitForTimeout(1500);
}
const moved = [await shot('baked', 'moved'), await shot('live', 'moved')];
console.log(HOME, COUNT, 'one car moved, baked against live:', compare(moved[0], moved[1]));
writeFileSync(`${tag}-errors.txt`, [...baked.errors, ...live.errors].join('\n'));
console.log('page errors:', baked.errors.length + live.errors.length);
await baked.context.close();
await live.context.close();
await browser.close();
server.stop?.();
process.exit(0);
