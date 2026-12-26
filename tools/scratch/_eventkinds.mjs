// _eventkinds.mjs - PC browser run of ONE Story event kind from a Story save (?storyevents), with
// a fitting owned car: EVENTS > the type > the event > START ROUND 1, round 1 driven by the game's
// own racing AI at the wheel (?evlaps=1), the results, ACCEPT, the card after (place, round 2 next).
// Track day: EVENTS > TRACK DAY > a category > a track, a few seconds' drive, PAUSE > HOME, the costs.
// Pictures at 390x844 and 844x390 of the card, the grid, the results and the card after go to
// tools/scratch/eventkinds/.   CHECK_PORT=8191 node tools/scratch/_eventkinds.mjs EVENTID [ards]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./eventkinds/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const eventId = process.argv[2] || 'mud-monday', withArds = process.argv[3] === 'ards';
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER } = await import('../../src/cars.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', hill: 'HILL CLIMBS',
  rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE', circuit: 'CIRCUIT RACING' }[event.kind];
// a car of the event's bracket and the levels that put it there
function pickCar() {
  if (!event.bands.length) return { carId: 'yawris-xp90', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } };
  const ids = [...(event.roadCars ?? []), ...E.poolOf(event)].filter((id) => !id.includes(':')
    && ROSTER.some((row) => row.id === id));
  for (const carId of ids) for (let engine = 1; engine <= 10; engine++) {
    for (let body = 1; body <= 10; body++) {
      const levels = { engine, body, suspension: 3, drivetrain: 3, quality: 8 };
      if (E.fitsEvent(event, carId, levels)) return { carId, levels };
    }
  }
  throw new Error('no fitting car for ' + eventId);
}
const car = pickCar();
console.log('EVENT', eventId, 'CAR', JSON.stringify(car));
// (upright as a phone's browser with its bars leaves it)
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + (withArds ? 'ards ' : '') + 'storypaint hwbonus homeclock worldweather').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 20000, rep: Number(process.env.REP) || Math.max(30, event.rep), licences: withArds
  ? ['driving'] : ['driving'], owned: [{ id: 'c1', carId: car.carId, condition: 'good',
    levels: car.levels }], done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] },
  // PAST=1: finished seasons behind you, the event itself won, its neighbours second, third, sixth
  ...(process.env.PAST ? { events: Object.fromEntries([event, ...E.EVENTS.filter((each) =>
    each.kind === event.kind && each !== event)].map((each, index) => {
    const rank = [1, 2, 3, 6][index % 4], all = each.venues.map(() => rank);
    return [each.id, { season: 1, paid: true, dealt: 30, places: all, pts: all.map(() => 5),
      best: all, bonus: true, rv: Array.from({ length: each.rivals }, (unused, slot) =>
        slot < rank - 1 ? 999 : 0), ...(each.kind === 'hill' ? { times: all.map(() => 52340) } : {}) }];
  })) } : {}) };
const context = await browser.newContext({ viewport: process.env.HELD_WIDE ? WIDE : UP, isMobile: true, hasTouch: true });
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
  .replace(/\s+/g, ' ').slice(0, 1200));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
// a picture at both sizes, then back to the phone-upright one
async function shot(name) {
  if (process.env.HELD_WIDE) {
    console.log(name, 'buttons on screen:', await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((el) => el.offsetParent)
      .map((el) => `${el.innerText.replace(/\s+/g, ' ').slice(0, 24)} ${Math.round(el.getBoundingClientRect().top)}-${Math.round(el.getBoundingClientRect().bottom)}`).join(' | ')));
    await page.screenshot({ path: OUT + eventId + '-held-' + name + '.png' });
    return;
  }
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + eventId + '-' + tag + '-' + name + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(500);
}
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 30000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await text(), 'BUTTONS:',
      await page.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent)
        .map((b) => b.innerText.trim()).join(' | ')));
    await page.screenshot({ path: OUT + eventId + '-stuck.png' });
    throw err;
  }
  await page.waitForTimeout(wait);
}
const drive = () => page.evaluate(async () => {
  const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99)); let still = 0; let sim = 0;
  game.input.update = (dt) => {
    const rivals = (game.ai ?? []).map((rival) => rival.car);
    sim += dt; still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0;
    if (still > 5) { still = 0; game.reset(); }
    return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car,
      Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false,
      shiftDown: false };
  };
});
async function inSession() {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(3500);
}
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) })
  .first().click({ timeout: 30000, noWaitAfter: true });
await page.waitForTimeout(1200);
console.log('GROUP:', await text());
await shot('0-group');
if (event.kind === 'trackday') {
  await tap(/TRACK DAY/);
  await shot('1-card');
  console.log('CARD:', await text());
  await tap(/CIRCUITS/);
  await shot('2-tracks');
  await tap(/THRUSTON/);
  await inSession();
  await drive();
  await page.waitForTimeout(25000);
  await shot('3-driving');
  await page.keyboard.press('p');
  await page.waitForTimeout(1500);
  console.log('PAUSE:', await text());
  await tap(/^HOME$/, 1500);
  console.log('COSTS:', await text());
  await shot('4-costs');
  const was = await saved();
  await tap(/ACCEPT/, 3000);
  const now = await saved();
  console.log('ACCEPT money', was.money, '->', now.money, 'rep', was.rep, '->', now.rep,
    'payments', JSON.stringify((now.payments ?? []).slice(0, 3)));
  await shot('5-home');
} else {
  await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  await shot('1-card');
  await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((one) =>
    one.textContent.includes('MORE INFO'))?.click());
  await page.waitForTimeout(400);
  await shot('1-more');
  console.log('CARD BEFORE:', await text());
  const was = await saved();
  console.log('START money', was.money, 'rep', was.rep);
  await tap(/START ROUND 1/, 500);
  await inSession();
  // (START PLACE, null if a position is missing: the cars standing further up the road than you, plus one)
  const slot = await page.evaluate(() => ({ place: 1 + window.__game.ai.filter((entry) => {
    const { car } = window.__game, other = entry.car;
    return (other.x - car.x) * Math.cos(car.heading) + (other.y - car.y) * Math.sin(car.heading) > 0;
  }).length, x: Math.round(window.__game.car.x), first: window.__game.ai[0]?.car?.x,
    ai: window.__game.ai.length, done: (window.__game.aiDone ?? []).length,
    laps: window.__game.flow?.laps }));
  console.log('GRID', JSON.stringify(slot));
  await shot('2-grid');
  await drive();
  const t0 = Date.now();
  while (Date.now() - t0 < 900000) {
    await page.waitForTimeout(5000);
    if (/ACCEPT/.test(await text())) break;
  }
  await page.waitForTimeout(800);
  await shot('3-results');
  console.log('RESULTS:', await text());
  const mid = await saved();
  await tap(/ACCEPT/, 3000);
  const now = await saved();
  console.log('ACCEPTED money', mid.money, '->', now.money, 'rep', mid.rep, '->', now.rep,
    'events', JSON.stringify(now.events));
  await shot('4-card-after');
  console.log('CARD AFTER:', await text());
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
