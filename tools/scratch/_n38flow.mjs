// _n38flow.mjs - the real flow for the clear cards' before / after pictures: EVENTS > the group >
// the series card, START ROUND 1, the AI drives one lap, the RESULTS page, ACCEPT, the
// between-rounds card; pictures at 390x844 and 844x390 into OUT. TAG names the variant.
// CHECK_PORT=8191 OUT=C:/path TAG=before RAC3R_QUERY=... node tools/scratch/_n38flow.mjs [EVENTID]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'n38out', TAG = process.env.TAG || 'flow';
mkdirSync(OUT, { recursive: true });
for (const pair of (process.env.RAC3R_QUERY || '').split(/[,&]/)) {
  const [name, value] = pair.split('=');
  if (name && value) process.env[name.toUpperCase()] = value;
}
const eventId = process.argv[2] || 'bumper-to-bumper';
// (the events table reads its switches as it loads: the link's own are set for the node side too)
for (const name of ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast').split(' ')) {
  process.env[name.toUpperCase()] = '1';
}
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER } = await import('../../src/cars.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', stock: 'STOCK CARS', hill: 'HILL CLIMBS',
  rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE', circuit: 'CIRCUIT RACING',
  drift: 'PARKING · DRIFT' }[event.kind];
const carId = E.poolOf(event).find((id) => ROSTER.some((row) => row.id === id) && stockLevels(id)
  && E.fitsEvent(event, id, stockLevels(id)));
const SIZES = [['up', 390, 844], ['wide', 844, 390]];
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0&guide=0&noaudio=1' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1200000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 20000, rep: Math.max(30, event.rep), licences: ['driving'],
  owned: [{ id: 'c1', carId, condition: 'good', levels: stockLevels(carId) }], done: ['tc5', 'hw-first'],
  tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 600));
async function shot(name) {
  for (const [tag, width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(800);
    const go = await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((el) =>
      el.offsetParent && /START|ACCEPT|DONE/.test(el.innerText)).map((el) => Math.round(
      el.getBoundingClientRect().top) + '-' + Math.round(el.getBoundingClientRect().bottom)));
    console.log(TAG, name, tag, 'go button', go.join(','), 'of', height);
    await page.screenshot({ path: OUT + '/' + TAG + '-' + tag + '-' + name + '.png' });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
}
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first()
    .click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(wait);
}
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99));
  game.input.update = (dt) => {
    const rivals = (game.ai ?? []).map((rival) => rival.car);
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car,
      Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false,
    shiftDown: false };
  };
});
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) })
  .first().click({ timeout: 30000, noWaitAfter: true });
await page.waitForTimeout(1200);
await shot('f-group');
await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
await shot('0-series-card');
await tap(/MORE INFO/, 800);
await shot('0b-more-info');
await tap(/LESS INFO/, 800);
await tap(/START ROUND 1/, 500);
await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector('#menu')
  ?.innerText, null, { timeout: 180000 }).catch(() => {});
await page.waitForTimeout(3500);
await drive();
const t0 = Date.now();
while (Date.now() - t0 < 600000) {
  await page.waitForTimeout(5000);
  if (/ACCEPT/.test(await text())) break;
}
await page.waitForTimeout(800);
await shot('r1-results');
await tap(/ACCEPT/, 3000);
console.log('BETWEEN:', await text());
await shot('1-between');
console.log('page errors:', errors.length);
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
