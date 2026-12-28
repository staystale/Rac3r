// _n65limits.mjs - PICTURES OF ?clearlimits on the real card (no injected DOM): the closed and the
// MORE INFO card for each case, and the garage question reached by pressing the upgrade.
// CHECK_PORT=8191 PICS=dir node tools/scratch/_n65limits.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.PICS || 'n65/';
mkdirSync(OUT, { recursive: true });
const QUERY = 'storyevents=1&clearcards=1&eventlimit=1&clearlimits=1&onerun=1&storymoney=1&moreevents=1&morecircuits=1'
  + '&storyhub=1&storybank=1&storycosts=1&story=1&bundle=0&menu=1&loadscreen=0&noaudio=1';
for (const pair of QUERY.split('&')) {
  const [name, value] = pair.split('=');
  process.env[name.toUpperCase()] = value;
}
const E = await import('../../src/story/events.ts');
const { limitsOf } = await import('../../src/story/carlimits.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { roadIdOf } = await import('../../src/raceversions.ts');
const { ROSTER } = await import('../../src/cars.ts');
const event = E.EVENTS.find((each) => each.id === 'bumper-to-bumper');
const BASE = { suspension: 3, drivetrain: 3, quality: 8 };
const carOf = (id, carId, up) => ({ id, carId, condition: 'good', levels: { ...BASE,
  ...stockLevels(carId), ...up } });
// the builds to show: found by asking the same code the card asks
const pool = E.rawPoolOf(event).filter((id) => ROSTER.some((row) => row.id === id));
const found = {};
for (const carId of pool) {
  const stock = stockLevels(roadIdOf(carId));
  for (let engine = stock.engine; engine <= 10; engine++) {
    for (let body = stock.body; body <= 10; body++) {
      const levels = { ...stock, engine, body }, limits = limitsOf(event, carId, levels);
      if (!limits) continue;
      const over = limits.take.engine !== null || limits.take.body !== null;
      const gap = ['engine', 'body'].some((stat) => limits.allowed[stat].some((ok, at) =>
        !ok && at >= stock[stat] && limits.allowed[stat].slice(at).some(Boolean)));
      const key = over ? (limits.take.engine !== null && limits.take.body !== null ? 'both' : 'over')
        : limits.more.engine + limits.more.body === 0 ? 'limit' : limits.more.engine > 0
          && limits.more.body > 0 ? 'room' : 'one';
      if (gap) found.gap ??= { carId, engine, body };
      found[key] ??= { carId, engine, body };
    }
  }
}
const wrong = ROSTER.find((row) => stockLevels(row.id) && !limitsOf(event, row.id,
  stockLevels(row.id)) && !E.fitsEvent(event, row.id, stockLevels(row.id)));
console.log('FOUND', JSON.stringify(found), 'WRONG', wrong?.id);
const fit = Object.values(found)[0];
const spare = carOf('c9', found.room.carId, {});
const CASES = {
  room: [carOf('c1', found.room.carId, found.room)],
  limit: [carOf('c1', found.limit.carId, found.limit)],
  over: [carOf('c1', found.over.carId, found.over), spare.carId === found.over.carId
    ? carOf('c2', pool.find((id) => id !== found.over.carId && E.fitsEvent(event, id,
      stockLevels(id))), {}) : spare],
  alone: [carOf('c1', found.over.carId, found.over)],
  wrong: [carOf('c1', wrong.id, {}), carOf('c2', found.room.carId, found.room)],
  gap: found.gap ? [carOf('c1', found.gap.carId, found.gap)] : null,
};
if (found.both) CASES.both = [carOf('c1', found.both.carId, found.both)];
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const words = (page) => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
  .replace(/\s+/g, ' ').slice(0, 900));
async function tap(page, text, wait = 900) {
  try {
    await page.locator('#menu button:visible', { hasText: text }).first()
      .click({ timeout: 20000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK', String(text), await words(page));
    throw err;
  }
  await page.waitForTimeout(wait);
}
async function open(size, name, owned) {
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2 });
  await context.addInitScript((cars) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { v: 1,
      diff: 'game', money: 30000, rep: 250, licences: ['driving', 'ards'], pick: cars[0].carId,
      owned: cars, done: ['tc5', 'hw-first'], tried: true, started: true, opened: [],
      told: { rep: 250, licences: ['driving', 'ards'] },
      market: { seed: 4242, bought: [], saved: [] } } }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, owned);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
  await page.goto(`${server.url}/?touch=1&flyfields=0&flylive=0&flysharp=0&${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 180000 });
  await page.waitForTimeout(3000);
  await tap(page, /STORY/, 3000);
  await tap(page, 'EVENTS');
  await tap(page, process.env.GROUP || 'STOCK CARS');
  await tap(page, 'BUMPER TO');
  return page;
}
for (const size of [{ width: 390, height: 760 }, { width: 844, height: 390 }]) {
  for (const [name, owned] of Object.entries(CASES)) {
    if (!owned) { console.log('NO CASE', name); continue; }
    try {
      const page = await open(size, name, owned);
      await page.screenshot({ path: `${OUT}${name}-${size.width}-closed.png` });
      console.log(name, size.width, 'CLOSED', await words(page));
      await tap(page, 'MORE INFO');
      await page.screenshot({ path: `${OUT}${name}-${size.width}-more.png` });
      await page.evaluate(() => [...document.querySelectorAll('#menu *')].find((each) =>
        /RIVALS UP TO/.test(each.innerText) && !each.children.length)?.scrollIntoView());
      await page.waitForTimeout(400);
      await page.screenshot({ path: `${OUT}${name}-${size.width}-more2.png` });
      console.log(name, size.width, 'MORE', await words(page));
      await page.context().close();
    } catch (error) {
      errors.push(name);
      console.log('BAD', name, size.width, error.message.slice(0, 200));
    }
  }
  // the garage question: the card opened, then the real upgrade pressed on the car at its limit
  try {
    const owned = [carOf('c1', found.limit.carId, found.limit), CASES.over[1]];
    const page = await open(size, 'garage', owned);
    await tap(page, /BACK/);
    await tap(page, /BACK/);
    await tap(page, /GARAGE/, 2000);
    console.log('GARAGE', await words(page));
    await tap(page, /UPGRADE/, 1500);
    await tap(page, /UPGRADE ▸/, 1500);
    await tap(page, /BUY LEVEL/, 1500);
    console.log('QUESTION', await words(page));
    await page.screenshot({ path: `${OUT}garage-${size.width}.png` });
    await page.context().close();
  } catch (error) {
    errors.push('garage');
    console.log('BAD garage', size.width, error.message.slice(0, 200));
  }
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
