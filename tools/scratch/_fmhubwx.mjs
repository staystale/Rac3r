// _fmhubwx.mjs - IN RAIN OR SNOW (env WX=rain|snow), from _n58bake.mjs: THE PARKED CARS' LAYER AGAINST THE LIVE CARS (?homegarage, render/parkedbake.ts):
// the same home with the same cars in two pages, one baked (the default with the switch) and one
// with &skip=parkedbake (every car live); after the layer has settled, both are photographed
// (menu hidden) and compared pixel by pixel, then one car is moved in each and they are compared
// again (the car must leave the layer in the same frame: no double, no gap).
// node tools/scratch/_fmhubwx.mjs <out dir> <home id> <cars> [night] ; env SIZE=440x746 SETTLE=15
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
  // (the weather held at WX from here: the cars are baked dry first, then it comes)
  await page.evaluate(async (kind) => {
    const { WEATHER } = await import('/src/world/weather.ts');
    const hold = () => Object.assign(WEATHER, kind === 'snow'
      ? { snow: 0.8, tempC: -3, trackC: -3, kind: 'snow' }
      : { rain: 0.8, wetness: 0.9, kind: 'heavy' });
    setInterval(hold, 50);
  }, process.env.WX || 'rain');
  await page.waitForTimeout(SETTLE * 1000);
  // (the part of the screen the home's scene fills, device px: the far fields under the menu are
  // made fresh by every page, so they are left out)
  const region = await page.evaluate(() => {
    const box = document.querySelector('.hmenu').getBoundingClientRect(), dpr = 2;
    return innerWidth > innerHeight ? [box.right * dpr, 130, innerWidth * dpr, innerHeight * dpr]
      : [0, 130, innerWidth * dpr, box.top * dpr];
  });
  await page.addStyleTag({ content: '#menu, .hmenu, .hstrip { opacity: 0 !important; }' });
  await page.waitForTimeout(800);
  return { page, context, errors, region };
}

/** Compares two pictures: pixels that differ at all, by more than 2, and the biggest step. */
function compare(one, two, region) {
  const first = decodePng(readFileSync(one)), second = decodePng(readFileSync(two));
  let any = 0, big = 0, most = 0;
  const [left, top, right, bottom] = region.map(Math.round);
  let seen = 0;
  for (let i = 0; i < first.rgba.length; i += 4) {
    const column = (i / 4) % first.width, row = Math.floor(i / 4 / first.width);
    if (column < left || column >= right || row < top || row >= bottom) continue;
    seen++;
    const step = Math.max(Math.abs(first.rgba[i] - second.rgba[i]),
      Math.abs(first.rgba[i + 1] - second.rgba[i + 1]), Math.abs(first.rgba[i + 2] - second.rgba[i + 2]));
    if (step) any++;
    if (step > 2) big++;
    most = Math.max(most, step);
  }
  return `${any} of ${seen} pixels differ (${(100 * any / seen).toFixed(3)} %), `
    + `${big} by more than 2, biggest step ${most}`;
}

const tag = `${OUT}${process.env.WX || 'rain'}-${HOME}-${COUNT}${NIGHT ? '-night' : ''}`;
const errors = [], regions = [];
// (one page at a time: two busy hubs at once starve each other on a shared machine)
for (const [side, extra] of [['baked', ''], ['live', '&skip=parkedbake']]) {
  const opened = await open(extra);
  await opened.page.screenshot({ path: `${tag}-settled-${side}.png` });
  console.log(side, 'layer stats', JSON.stringify(await opened.page.evaluate(() =>
    window.__game.bakeStats ?? null)));
  // (a car woken and moved: it must leave the layer in the same frame)
  await opened.page.evaluate(() => {
    const rows = window.__game.traffic.parked.filter((row) => row.isHome);
    const row = rows[Math.min(rows.length - 1, 12)];
    row.car.x += 3.2;
    row.car.heading += 0.3;
  });
  await opened.page.waitForTimeout(1500);
  await opened.page.screenshot({ path: `${tag}-moved-${side}.png` });
  errors.push(...opened.errors);
  regions.push(opened.region);
  await opened.context.close();
}
console.log(HOME, COUNT, NIGHT ? 'night' : 'day', 'settled, baked against live:',
  compare(`${tag}-settled-baked.png`, `${tag}-settled-live.png`, regions[0]));
console.log(HOME, COUNT, 'one car moved, baked against live:',
  compare(`${tag}-moved-baked.png`, `${tag}-moved-live.png`, regions[0]));
writeFileSync(`${tag}-errors.txt`, errors.join('\n'));
console.log('page errors:', errors.length);
await browser.close();
server.stop?.();
process.exit(0);
