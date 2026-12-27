// _onerun.mjs - PC browser run of a 2-round championship in ONE RUN (?onerun): round 1 driven by the
// game's AI, ACCEPT, the between-rounds card, CHANGE TYRES and back, UPGRADE (an over-spec part asks), BAIL OUT's
// question, round 2, the final card. MODE=bail: reload mid-series, DO IT ANYWAY, START greyed, BAIL OUT.
// CHECK_PORT=8196 node tools/scratch/_onerun.mjs [EVENTID]   pictures: tools/scratch/onerun/
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./onerun/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
// (the link's switches also switch the node side on, as the events table reads them as it loads)
for (const pair of (process.env.RAC3R_QUERY || '').split(/[,&]/)) {
  const [name, value] = pair.split('=');
  if (name && value) process.env[name.toUpperCase()] = value;
}
const eventId = process.argv[2] || 'banger-bash', withArds = !!process.env.ARDS;
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const { ROSTER } = await import('../../src/cars.ts');
const event = E.EVENTS.find((each) => each.id === eventId);
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', stock: 'STOCK CARS', hill: 'HILL CLIMBS',
  rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE', circuit: 'CIRCUIT RACING',
  drift: 'PARKING · DRIFT' }[event.kind];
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
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&evlaps=1&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const PRESET = !!process.env.PRESET;
const save = { v: 1, diff: 'game', money: 20000, rep: Number(process.env.REP) || Math.max(30, event.rep), licences: withArds
  ? ['driving', 'ards'] : ['driving'], owned: [{ id: 'c1', carId: car.carId, condition: 'good',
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
// SHARP=3: pictures at a phone's sharpness (3 device pixels to one)
const context = await browser.newContext({ viewport: process.env.HELD_WIDE ? WIDE : UP, isMobile: true,
  hasTouch: true, deviceScaleFactor: Number(process.env.SHARP) || 1 });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err), String(err.stack).split('\n').slice(0, 5).join(' | ')); });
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
const bail = process.env.MODE === 'bail';
const buttons = () => page.evaluate(() => [...document.querySelectorAll('#menu button')]
  .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()
    + (el.classList.contains('is-locked') ? ' [GREY]' : '')
    + ' ' + Math.round(el.getBoundingClientRect().height) + 'px@' + Math.round(el.getBoundingClientRect().top)));
async function playRound(name) {
  await inSession();
  // (SHOTS=1: the grid as the lights go, to look at the cars side by side)
  if (process.env.SHOTS && name === 'r1') await shot('g-grid');
  await drive();
  const t0 = Date.now();
  while (Date.now() - t0 < 900000) {
    await page.waitForTimeout(5000);
    if (/ACCEPT/.test(await text())) break;
  }
  await page.waitForTimeout(800);
  await shot(name + '-results');
}
await tap(/^STORY$/);
if (PRESET) {
  await page.waitForTimeout(8000);
  console.log('PRESET CARD:', await text(), '|', (await buttons()).join(' | '));
  if (process.env.WRONG) {
    await shot('w1-wrong');
    await tap(/^USE YOUR/, 1500);
    console.log('AFTER THE SWAP:', await text(), '| pick', (await saved()).pick);
  }
  await shot('p1-between');
  await tap(/BAIL OUT/, 1500);
  await shot('p2-bail');
  await tap(/STAY IN/, 800);
  await tap(/UPGRADE/, 1500);
  await shot('p3-upgrade');
  console.log('page errors:', errors.length);
  await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
}
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
if (process.env.SHOTS) await shot('e-events');
await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) })
  .first().click({ timeout: 30000, noWaitAfter: true });
await page.waitForTimeout(1200);
if (process.env.SHOTS) await shot('f-group');
await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
await shot('0-series-card');
await tap(/START ROUND 1/, 500);
await playRound('r1');
const mid = await saved();
await tap(/ACCEPT/, 3000);
console.log('ACCEPTED; money', mid.money, '->', (await saved()).money);
console.log('BETWEEN:', await text());
console.log('BUTTONS:', (await buttons()).join(' | '));
await shot('1-between');
if (process.env.OWE) {
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem('carsim.story.v1'));
    raw.save.owned[0].owed = 300;
    raw.save.owned[0].hurt = [0.4, 0.2, 0, 0];
    localStorage.setItem('carsim.story.v1', JSON.stringify(raw));
  });
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await tap(/^STORY$/);
  await page.waitForTimeout(6000);
  console.log('OWING:', await text(), '|', (await buttons()).join(' | '));
  await shot('1b-owing');
  const owing = await saved();
  await tap(/^REPAIR/, 2500);
  const paid = await saved();
  console.log('REPAIR money', owing.money, '->', paid.money, 'owed', paid.owned[0].owed,
    '|', (await buttons()).join(' | '));
  await shot('1c-repaired');
}
if (bail) {
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(3000);
  await tap(/^STORY$/);
  await page.waitForTimeout(6000);
  console.log('AFTER RELOAD:', await text());
  console.log('BUTTONS:', (await buttons()).join(' | '));
}
await tap(/UPGRADE/);
await shot('2-upgrade');
await tap(/UPGRADE ▸/, 1500);
console.log('UPGRADE SCREEN:', await text());
await shot('3-engine');
await tap(/BUY LEVEL/, 1500);
console.log('QUESTION:', await text());
await shot('4-question');
if (bail) {
  await tap(/DO IT ANYWAY/, 2000);
  console.log('AFTER DO IT ANYWAY:', await text());
  await tap(/GARAGE|BACK TO THE SERIES/, 1500).catch(() => {});
  console.log('AFTER:', await text(), '|', (await buttons()).join(' | '));
  await shot('5-over-spec');
} else {
  await tap(/DON'T DO IT/, 1000);
  await tap(/GARAGE/, 1500);
  await tap(/BACK TO THE SERIES/, 1500);
  await tap(/CHANGE TYRES/, 3000);
  await shot('5-tyres');
  console.log('TYRES:', await text(), '|', (await buttons()).join(' | '));
  await tap(/BACK/, 2500);
  console.log('AFTER TYRES BACK:', await text());
  await shot('6-between-again');
}
const before = await saved();
await tap(/BAIL OUT/, 1500);
console.log('BAIL QUESTION:', await text());
await shot('7-bail-question');
if (bail) {
  await page.locator('.mstone button', { hasText: /^BAIL OUT$/ }).click(); await page.waitForTimeout(3000);
  const now = await saved();
  console.log('BAILED; money', before.money, '->', now.money, 'event', JSON.stringify(now.events[eventId]),
    'done', JSON.stringify(now.done));
  console.log('HOME:', await text(), '|', (await buttons()).join(' | '));
  await shot('8-home');
} else {
  await tap(/STAY IN/, 1000);
  for (let round = 2; round <= event.venues.length; round++) {
    await tap(new RegExp('START ROUND ' + round), 500);
    await playRound('r' + round);
    await tap(/ACCEPT/, 3000);
    if (round < event.venues.length) {
      console.log('BETWEEN ' + round + ':', await text());
      await shot('9-between-' + round);
    }
  }
  console.log('FINAL:', await text(), '|', (await buttons()).join(' | '));
  await shot('8-final');
  // (?trophyset: the event's trophy is presented first, then the final card)
  if ((await buttons()).some((label) => /CONTINUE/.test(label))) {
    await tap(/CONTINUE/, 2500);
    console.log('AFTER TROPHY:', await text());
    await shot('9-after-trophy');
  }
  await tap(/DONE/, 2500);
  console.log('HOME:', await text());
  console.log('SAVE:', JSON.stringify((await saved()).events));
  // NEXTRACE=1: the next series' first round, to see the controls and the HUD back after the card
  if (process.env.NEXTRACE) {
    await tap(/^EVENTS/);
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm', { hasText: GROUP }) })
      .first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    await tap(/START ROUND 1/, 500);
    await inSession();
    await shot('z-next-race');
  }
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
