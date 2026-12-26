// _rainrace.mjs - PC pictures and readings of a real Story race in the finer world weather: the
// clock is set so the race starts T minutes before a change (SCENE=A dry, drizzle, rain; SCENE=B rain
// that stops), a picture at 390x660 every 30 s with the weather, wetness, puddles and grip read
// off the game. CHECK_PORT=8196 SCENE=A node tools/scratch/_rainrace.mjs saloon-series
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./rainrace/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const eventId = process.argv[2] || 'banger-bash', withArds = !!process.env.ARDS;
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER } = await import('../../src/cars.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', hill: 'HILL CLIMBS',
  rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE', circuit: 'CIRCUIT RACING' }[event.kind];
// a car of the event's bracket whose next ENGINE level is over it
function pickCar() {
  const ids = E.poolOf(event).filter((id) => !id.includes(':') && ROSTER.some((row) => row.id === id));
  for (const carId of ids) for (let engine = 1; engine < 10; engine++) {
    const levels = { engine, body: 3, suspension: 3, drivetrain: 3, quality: 8 };
    if (E.fitsEvent(event, carId, levels) && !E.fitsEvent(event, carId, { ...levels, engine: engine + 1 })) {
      return { carId, levels };
    }
  }
  throw new Error('no fitting car for ' + eventId);
}
const car = pickCar();
const { stockLevels } = await import('../../src/carlevels.ts');
const wrongId = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id)
  && !E.fitsEvent(event, row.id, stockLevels(row.id)))?.id;
console.log('EVENT', eventId, 'CAR', JSON.stringify(car));
// (upright as a phone's browser with its bars leaves it)
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 340 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + (withArds ? 'ards ' : '') + 'storypaint hwbonus homeclock worldweather finerweather eventforecast onerun tyrescreens').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=3&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const PRESET = !!process.env.PRESET;
const save = { v: 1, diff: 'game', money: 20000, rep: Number(process.env.REP) || Math.max(30, event.rep), licences: ['driving', ...(withArds ? ['ards'] : [])], owned: [{ id: 'c1', carId: car.carId, condition: 'good',
    levels: car.levels },
    // WRONG=1: a car of another class is the one at home
    ...(process.env.WRONG ? [{ id: 'c2', carId: wrongId, condition: 'good', levels: stockLevels(wrongId) }] : [])],
  ...(process.env.WRONG ? { pick: wrongId } : {}), done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] },
  // PRESET=1: a half-done series (round 1 done, P3) to open on, no racing
  ...(PRESET ? { events: { [event.id]: { season: 1, paid: true, dealt: 30, places: [3], pts: [12],
    best: [3], bonus: false, rv: Array.from({ length: event.rivals }, (u, slot) => 10 + slot) } } } : {}),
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
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: { ...arg, day: undefined } }));
  localStorage.setItem("carsim.clock.v1", String(arg.day * 86400 + 12 * 3600));
}, { ...save, day: Number(process.env.CLOCKDAY || 9) });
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
  await page.screenshot({ path: OUT + process.env.SCENE + '-' + name + '.png' });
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
// MOMENTS=name:gameSeconds,... : the clock is set, then the card is built again (the forecast is
// read when a card is built)
const T0 = { A: 1078560, B: 2208960 }[process.env.SCENE || 'A'];
const eventRegex = new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) })
  .first().click({ timeout: 30000, noWaitAfter: true });
await page.waitForTimeout(1200);
await tap(eventRegex);
await page.evaluate(async (time) => {
  const { CLOCK } = await import('/src/world/clock.ts');
  CLOCK.globalS = time;
}, T0);
await tap(/START ROUND 1/, 500);
await inSession();
await drive();
const read = () => page.evaluate(async () => {
  const wx = await import('/src/world/weather.ts'), clock = await import('/src/world/clock.ts');
  const cover = await import('/src/world/coverfield.ts'), wet = await import('/src/world/wet.ts');
  const surf = await import('/src/world/surfaces.ts');
  const W = wx.WEATHER, damp = wet.dampSurface(surf.SURFACES.tarmac, W.wetness);
  const hour = clock.CLOCK.globalS / 3600;
  return { clockHour: hour.toFixed(2), kind: W.kind, rain: +W.rain.toFixed(2),
    wet: +W.wetness.toFixed(2), airC: +W.tempC.toFixed(1), trackC: +W.trackC.toFixed(1),
    tarmacMu: +damp.mu.toFixed(3), dryMu: surf.SURFACES.tarmac.mu, puddleWater: +cover.FIELD.water,
    simS: +(window.__game.t ?? 0).toFixed?.(0) };
});
// a sample every 30 s of the race's own time (the clock runs 24 game s a sim s, so 0.2 game hours),
// whatever the PC's frame rate; at most 18 minutes of waiting
const hourNow = () => page.evaluate(async () => (await import('/src/world/clock.ts')).CLOCK.globalS / 3600);
const startHour = await hourNow(), started = Date.now();
for (let step = 0; step <= 16; step++) {
  while (await hourNow() < startHour + step * 0.2 && Date.now() - started < 1100000) {
    await page.waitForTimeout(500);
  }
  console.log('t+' + step * 30, 'sim s', JSON.stringify(await read()));
  await shot('t' + String(step * 30).padStart(3, '0'));
  if (/ACCEPT/.test(await text())) break;
}
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
