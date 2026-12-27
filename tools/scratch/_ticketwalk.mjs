// _ticketwalk.mjs - ?ticketlog in the real game: on a Story highway run a gantry camera catches the
// car, then the police box it in; the results, ACCEPT, the ACCOLADES cell, its list, the trophy
// room's wall by a tap on the house, the list from there; then 10 tickets and a landscape screen.
//   RAC3R_QUERY=... node tools/scratch/_ticketwalk.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = 'tools/scratch/ticketwalk';
mkdirSync(OUT, { recursive: true });
const server = await startServer(), browser = await launchBrowser();
let bad = 0;
// (with ?repfloor a 1-star bust from 2 rep goes below zero: -3, to -1)
const isFloor = /repfloor=1/.test(extraQuery());
const check = (what, ok, detail = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + what + (detail ? ' - ' + detail : ''));
  if (!ok) bad++;
};
const saveOf = (tickets) => ({ v: 1, diff: 'realish', money: 9000, rep: 2, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 6 } }], done: ['tc5', 'cop-letoff'], tried: true,
  started: true, ...(tickets ? { tickets } : {}) });
const TEN = ['c112.520.16..THE MILK RUN', 'b3.2000.15.shp.POST-PUB DRIVERS', 'c74.140.14..SUNDAY DRIVERS',
  'b1.400.13.l.LEARNER DRIVERS', 'c131.710.13..BOY RACER NIGHT', 'c98.380.13..BOY RACER NIGHT',
  'b2.750.11.s.THE STAG DO', 'c88.280.10..MARKET DAY', 'b1.350.8.f.BANK HOLIDAY CRAWL',
  'c71.110.7..FIRST RUN'];

async function open(width, height, save) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2,
    isMobile: true, hasTouch: true });
  await context.addInitScript((seed) => {
    if (!localStorage.getItem('carsim.story.v1')) localStorage.setItem('carsim.story.v1',
      JSON.stringify({ v: 1, backedOut: true, save: seed }));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (error) => { bad++; console.log('PAGE ERROR', error.stack); });
  await page.goto(`${server.url}/?touch=1&guide=0&rules=0&loadscreen=0&noaudio=1&menu=1${extraQuery()}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 600000 });
  await page.waitForTimeout(3000);
  const at = {
    page, close: () => context.close(),
    shot: (tag) => page.screenshot({ path: `${OUT}/${tag}-${width}x${height}.png` }),
    text: () => page.evaluate(() => document.querySelector('#menu').innerText.replace(/\s+/g, ' ')),
    saved: () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save),
    tap: async (label) => {
      const button = page.locator('#menu button', { hasText: label }).first();
      await button.waitFor({ state: 'attached', timeout: 120000 });
      await button.evaluate((each) => { each.scrollIntoView({ block: 'center' }); each.click(); });
      await page.waitForTimeout(1200);
    },
    zone: async (selector) => {
      await page.waitForSelector(selector, { state: 'attached', timeout: 60000 });
      await page.evaluate((sel) => { const each = document.querySelector(sel);
        each.scrollIntoView({ block: 'center' }); each.click(); }, selector);
      await page.waitForTimeout(1500);
    },
    home: async () => {
      await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 600000 });
      await page.waitForTimeout(2500);
    },
  };
  await at.tap(/^STORY/);
  await at.home();
  return at;
}

/** The accolades cell, the list, the room's wall and the list from it. */
async function look(at, tag, count) {
  await at.tap(/^MORE/);
  await at.tap(/ACCOLADES/);
  await at.page.evaluate(() => document.querySelector('[data-tap=tickets]')
    ?.scrollIntoView({ block: 'center' }));
  await at.shot(tag + '-accolades');
  await at.zone('[data-tap=tickets]');
  await at.shot(tag + '-list');
  const list = await at.text();
  check(tag + ': the list from ACCOLADES', /POLICE TICKETS/.test(list)
    && (list.match(/FINE £/g) ?? []).length === count, list.slice(0, 420));
  await at.page.evaluate(() => { const pane = document.querySelector('#menu .pane');
    pane.scrollTop = pane.scrollHeight; });
  await at.shot(tag + '-list-end');
  const wide = await at.page.evaluate(() => { const pane = document.querySelector('#menu .pane');
    return pane.scrollWidth - pane.clientWidth; });
  check(tag + ': nothing runs off the side', wide <= 0, String(wide));
  await at.tap(/BACK/);
  check(tag + ': BACK goes to ACCOLADES', /ACCOLADES/.test(await at.text()));
  await at.tap(/BACK/);
  await at.tap(/BACK/);
  await at.home();
  await at.zone('#menu .htap[aria-label="Trophy room"]');
  await at.shot(tag + '-room');
  const words = count ? count + ' POLICE TICKET' + (count === 1 ? '' : 'S') : 'NO TICKETS. YET.';
  check(tag + ': the wall says ' + words, (await at.text()).includes(words));
  await at.zone('[data-tap=tickets]');
  check(tag + ': the list from the wall', /POLICE TICKETS/.test(await at.text()));
  await at.tap(/BACK/);
  check(tag + ': BACK goes to the room', (await at.text()).includes(words));
}

const run = await open(390, 660, saveOf(null));
await run.tap(/^EVENTS/);
await run.tap(/HIGHWAY RUN/);
await run.tap(/START RUN/);
await run.page.waitForFunction("window.__game.flow && window.__game.level?.id === 'highway' "
  + "&& window.__game.flow.state === 'racing'", null, { timeout: 600000 });
// a gantry stood 40 m up the road and the car at 50 m/s (112 mph): the game's own camera reads it
const caught = await run.page.evaluate(async () => {
  const { __game: game } = window;
  const began = performance.now();
  // (gantries stand 3 km apart: one is stood 25 m ahead, again each second until it was passed)
  let gantry = null, stoodAt = -9999;
  while (!game.camCaught && performance.now() - began < 90000) {
    const car = game.car, cos = Math.cos(car.heading), sin = Math.sin(car.heading);
    if (performance.now() - stoodAt > 1000) {
      stoodAt = performance.now();
      if (!gantry) game.level.props.push(gantry = { kind: 'gantry', wid: 26 });
      Object.assign(gantry, { x: car.x + cos * 25, y: car.y + sin * 25, ang: car.heading,
        _camHit: 0 });
    }
    car.vx = cos * 50;
    car.vy = sin * 50;
    await new Promise((done) => setTimeout(done, 15));
  }
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 1, handbrake: 0, reverse: 0 });
  return game.camCaught && { mph: game.camCaught.mph, fine: game.camCaught.fine };
});
check('a camera caught the car', !!caught, JSON.stringify(caught));
check('nothing is kept yet', !(await run.saved()).tickets);
let card = null;
for (let tries = 0; tries < 300 && !card; tries++) {
  card = await run.page.evaluate(() => {
    const { traffic, car, busted } = window.__game;
    if (busted) return { ...busted };
    const heat = traffic.police().heats.get(car);
    if (heat && Math.hypot(car.vx, car.vy) < 2) {
      Object.defineProperty(heat, 'bustT', { get: () => 5, set() {}, configurable: true });
      heat.stars = Math.max(1, heat.stars);
    }
    return null;
  });
  if (!card) await run.page.waitForTimeout(300);
}
check('busted', !!card && !card.isLetOff, JSON.stringify(card));
await run.page.waitForTimeout(500);
await run.page.waitForTimeout(5000);
await run.shot('1-results');
const results = await run.text();
check('the results show no place and the rep really lost', !/\bP1\b/.test(results)
  && (isFloor ? /REP -3\b/ : /REP -2\b/).test(results), results.slice(0, 500));
await run.tap(/ACCEPT/);
await run.home();
const after = await run.saved();
check('both are in the save', after.tickets?.length >= 2 && after.tickets[0].startsWith('b')
  && after.tickets.some((each) => each.startsWith('c')) && after.rep === (isFloor ? -1 : 0),
JSON.stringify({ tickets: after.tickets, rep: after.rep, money: after.money }));
await look(run, '2-after', after.tickets?.length ?? 0);
await run.close();
for (const [width, height] of [[390, 660], [844, 390]]) {
  for (const list of [TEN, null]) {
    const at = await open(width, height, saveOf(list));
    await look(at, list ? '3-ten' : '4-none', list ? 10 : 0);
    await at.close();
  }
}
console.log(bad ? 'FAILED ' + bad : 'ALL OK');
await browser.close();
server.stop();
process.exit(bad ? 1 : 0);
