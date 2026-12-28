// _homeplate.mjs - the number plate follows the race number: label on the plate for each home
// with the number set, then changed in the profile and the hub entered again.
// (derived from _homeshots.mjs) the Story homes from outside (?homeshow=<id>): for each home, each phone size, the
// hub's own picture with its menu over it and the scene alone, with a few cars parked and some
// tyres on the rack. node tools/scratch/_homeshots.mjs <out dir> [ids, e.g. flat,terrace] [night]
// env: CARS=6 SETS=10 EXTRA=&x=1 DSF=2 (the phone's pixel density)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'homeplate') + '/';
const IDS = (process.argv[3] || 'caravan,flat,terrace,semi,detached,mansion,carstle').split(',');
const NIGHT = process.argv[4] === 'night' ? 1 : 0;
const CARS = Number(process.env.CARS || 6), SETS = Number(process.env.SETS || 10);
const DSF = Number(process.env.DSF || 2);
mkdirSync(OUT, { recursive: true });
// real cars of the roster that fit a space, spread over the list
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const TYRES = ['pre-spun', 'all-season', 'mud-plugger', 'road-sport', 'semi-slick'];
const storeOf = () => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: CARS }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair',
    levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i * 3 })),
  rack: Array.from({ length: SETS }, (unused, i) => ({ tyre: TYRES[i % TYRES.length],
    wear: [0, 0.3, 0.7, 0.95].map((w) => Math.min(0.98, (w + i * 0.13) % 1)) })) } });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of IDS) for (const [width, height] of (process.env.SIZES || '390x844,844x390')
  .split(',').map((size) => size.split('x').map(Number))) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: DSF,
    isMobile: true, hasTouch: true });
  await context.addInitScript((store) => localStorage.setItem('carsim.story.v1',
    JSON.stringify(store)), storeOf());
  if (process.env.RACENUM) {
    await context.addInitScript((number) => localStorage.setItem('carsim.profile.v1',
      JSON.stringify({ raceNum: number, name: 'RACER' })), Number(process.env.RACENUM));
  }
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${id} ${width}: ${err}`));
  page.on('console', (msg) => msg.type() === 'error' && console.log('console:', msg.text()));
  const shown = id === 'caravan' ? '' : `&homeshow=${id}`;
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
    + `&storyhub=1&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=${NIGHT}`
    + `${shown}${process.env.EXTRA || ''}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  const levelId = id === 'caravan' ? 'storyhub' : 'storyhub-' + id;
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(5000);
  const label = () => page.evaluate(() => (window.__game.level.props || [])
    .find((prop) => prop.kind === 'houseplate')?.label ?? 'NO PLATE');
  const first = await label();
  for (const number of [7, 99]) {
    await page.evaluate((value) => { window.__game.menu.profile.raceNum = value; }, number);
    await page.locator('#menu button', { hasText: /MAIN MENU/ }).first().click();
    await page.waitForTimeout(1500);
    await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
    await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
      + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
    await page.waitForTimeout(2000);
    console.log('plate', id, 'set 43 ->', first, '| profile', number, '->', await label());
  }
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
