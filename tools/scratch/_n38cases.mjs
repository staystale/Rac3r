// _n38cases.mjs - the clear cards' proof cases, reached through the real menu as the other tools do
// (the save goes in the store, the page reloads, STORY > EVENTS > the group > the event): each card
// at 390x660, 390x844 and 844x390, with MORE INFO too, for a stock car, a part-upgraded one, one at
// the event's limit, one over it, a locked event, a car that does not fit, the longest event / car /
// track names, a wet forecast, rounds on different tracks, the most rounds and between rounds; the
// first and the wrong car are painted and stickered. Every picture is checked for cut text,
// overlapping text, START in view and 44 px targets. TYRETEST=1 also fits another set from the card
// and starts: the card, the race (car.spec.tyre) and the save must all say the new set.
// CHECK_PORT=8191 OUT=C:/path TAG=cc1 ONLY=a,e RAC3R_QUERY=clearcards=1 node tools/scratch/_n38cases.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n38out', TAG = process.env.TAG || 'cc';
mkdirSync(OUT, { recursive: true });
for (const pair of (process.env.RAC3R_QUERY || '').split(/[,&]/)) {
  const [name, value] = pair.split('=');
  if (name && value) process.env[name.toUpperCase()] = value;
}
const LINK_SWITCHES = ('story storyhub storybank storymoney storycosts streetraces careerramp '
  + 'storyevents storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast')
  .split(' ');
// (the events table reads its switches as it loads: the link's own are set for the node side too)
for (const name of LINK_SWITCHES) process.env[name.toUpperCase()] = '1';
const E = await import('../../src/story/events.ts');
const { ROSTER } = await import('../../src/cars.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const BASE = E.EVENTS.find((each) => each.id === 'bumper-to-bumper');
const trackLength = (event) => Math.max(...event.venues.map((id) => (LEVELS.find((level) =>
  level.id === id)?.name ?? id).length));
const best = (list, score) => [...list].sort((one, two) => score(two) - score(one))[0];
const fits = (event, id, levels) => E.fitsEvent(event, id, levels);
const poolCar = (event) => E.poolOf(event).find((id) => ROSTER.some((row) => row.id === id)
  && stockLevels(id) && fits(event, id, stockLevels(id)));
const carId = poolCar(BASE), stock = stockLevels(carId), limit = E.limitOf(BASE);
console.log('BASE', BASE.id, 'car', carId, 'stock', JSON.stringify(stock), 'limit',
  JSON.stringify(limit), 'spec', JSON.stringify(E.specOf(BASE)));
const withLevels = (extra) => ({ ...stock, ...extra });
const wrongId = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id)
  && !fits(BASE, row.id, stockLevels(row.id)))?.id;
const longCar = best(ROSTER.filter((row) => stockLevels(row.id)), (row) => row.name.length).id;
const longEvent = best(E.EVENTS.filter((each) => each.venues.length), (each) => each.name.length);
const longTrack = best(E.EVENTS.filter((each) => each.venues.length), trackLength);
const locked = best(E.EVENTS, (each) => each.rep);
const mixed = E.EVENTS.find((each) => new Set(each.venues).size > 1);
const most = best(E.EVENTS, (each) => each.venues.length);
const carFor = (event) => poolCar(event) ?? carId;
const CASES = [
  { tag: 'a-stock', event: BASE, carId, levels: stock, dress: true, rack: 3 },
  { tag: 'b-upgraded', event: BASE, carId, levels: withLevels({ engine: Math.min(10,
    stock.engine + 1) }) },
  { tag: 'c-atlimit', event: BASE, carId, levels: withLevels({ engine: limit.engine,
    body: limit.body }) },
  { tag: 'd-over', event: BASE, carId, levels: withLevels({ engine: Math.min(10,
    limit.engine + 1) }), rack: 7 },
  { tag: 'e-locked', event: locked, carId: carFor(locked), rep: locked.rep, after: { rep: 5 } },
  { tag: 'f-nofit', event: BASE, carId, dress: true, other: wrongId, after: { pick: wrongId } },
  { tag: 'x-damaged', event: BASE, carId, dress: true, other: E.poolOf(BASE).find((id) => id !== carId
    && ROSTER.some((row) => row.id === id) && stockLevels(id) && fits(BASE, id, stockLevels(id))),
    damage: true },
  { tag: 'g-longname', event: longEvent, carId: carFor(longEvent) },
  { tag: 'h-longcar', event: BASE, carId: longCar },
  { tag: 'i-longtrack', event: longTrack, carId: carFor(longTrack) },
  { tag: 'j-wet', event: BASE, carId, wet: true },
  { tag: 'k-mixed', event: mixed, carId: carFor(mixed) },
  { tag: 'l-most', event: most, carId: carFor(most) },
  { tag: 'y-between-hurt', event: BASE, carId, between: true, dress: true, damaged: true },
  { tag: 'm-between', event: BASE, carId, between: true, dress: true, rack: 2 },
];
const EVERY = [...CASES];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
if (ONLY) CASES.splice(0, CASES.length, ...CASES.filter((item) => ONLY.includes(item.tag[0])));
console.log('CASES', CASES.map((item) => item.tag + ':' + item.event.id + ':' + item.carId)
  .join(' | '));
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', stock: 'STOCK CARS', hill: 'HILL CLIMBS',
  rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE', circuit: 'CIRCUIT RACING',
  drift: 'PARKING · DRIFT' };
const ALL_SIZES = [['390x660', 390, 660], ['390x844', 390, 844], ['844x390', 844, 390]];
// (SIZE=390x660 keeps one size; WIDE=d adds 844x390 for the case with that letter)
const sizesOf = (item) => ALL_SIZES.filter(([label]) => !process.env.SIZE || process.env.SIZE.split(',').includes(label)
  || (label === '844x390' && item.tag[0] === process.env.WIDE));
const LINK = LINK_SWITCHES.map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0&guide=0&noaudio=1' + extraQuery();
const errors = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const first = { v: 1, diff: 'game', money: 20000, rep: 400, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId, condition: 'good', levels: stock }], done: ['tc5', 'hw-first'],
  tried: true, started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true,
  hasTouch: true, deviceScaleFactor: 2 });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, first);
const page = await context.newPage();
page.on('pageerror', (err) => {
  errors.push(String(err));
  console.log('PAGE ERROR', String(err));
});
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);

/** Page side: puts a case's save in the store, as the other tools do (the page reloads after). */
const setSave = (arg) => page.evaluate(async (info) => {
  const { storyStore, autoSave } = await import('/src/story/store.ts');
  const { wearableBrands, STICKER_SPOTS } = await import('/src/stickers.ts');
  const { TYRES } = await import('/src/cars.ts');
  const state = storyStore().save, brands = wearableBrands();
  state.stickers = brands.slice(0, 2).map((brand) => brand.id);
  const paint = info.dress ? { paint: '#d81e5b', trim: '#101018', third: '#ffd23a',
    rims: '#f4f4f4', spokes: '#222222', stickers: { [STICKER_SPOTS[0].id]: brands[0].id,
      [STICKER_SPOTS[1].id]: brands[1].id } } : undefined;
  state.owned = [info.carId, ...(info.other ? [info.other] : [])].map((id, index) => ({
    id: 'c' + index, carId: id, condition: 'good', levels: index ? info.otherLevels : info.levels,
    paint: index ? undefined : paint }));
  state.pick = info.carId;
  if (info.damaged) {
    state.owned[0].owed = 300;
    state.owned[0].hurt = [0.4, 0.2, 0, 0];
  }
  state.rep = info.rep ?? 400;
  state.money = 20000;
  state.rack = TYRES.slice(0, info.rack ?? 0).map((tyre, index) => ({ tyre: tyre.id,
    wear: [0.1 * index, 0.1 * index, 0.1 * index, 0.1 * index] }));
  state.events = info.between ? { [info.event]: { season: 1, paid: true, dealt: 30, places: [2],
    pts: [12], best: [], bonus: false, rv: Array.from({ length: info.rivals },
      (unused, slot) => 8 + slot), top: 0, last: 0 } } : {};
  autoSave();
}, arg);

/**
 * Taps a menu button by its words.
 * @param {RegExp} words the label
 * @param {number} wait ms to wait after
 */
async function tap(words, wait = 1200) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}

/** Page side: moves the game clock to an hour where round 1 is forecast wet. */
const makeWet = (id) => page.evaluate(async (eventId) => {
  const { CLOCK } = await import('/src/world/clock.ts');
  const { roundForecasts } = await import('/src/menu/forecastrows.ts');
  const { EVENTS } = await import('/src/story/events.ts');
  const event = EVENTS.find((each) => each.id === eventId);
  for (let hour = 0; hour < 2000; hour++) {
    CLOCK.globalS = 9 * 86400 + hour * 3600;
    if (roundForecasts(event, { places: [], season: 1 }).some((each) => each.kind)) break;
  }
}, id);

/**
 * Loads the page at a size and walks the real menu to the card (or the between-rounds card).
 * @param {object} item the case
 * @param {number} width px
 * @param {number} height px
 */
async function openCard(item, width, height) {
  await page.setViewportSize({ width, height });
  await setSave({ event: item.event.id, carId: item.carId,
    levels: item.levels ?? stockLevels(item.carId), other: item.other,
    otherLevels: item.other ? stockLevels(item.other) : undefined, rep: item.rep,
    dress: item.dress, rack: item.rack, between: item.between, damaged: item.damaged, rivals: item.event.rivals });
  await page.reload();
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  // (a series under way opens on its between-rounds card, not on the home)
  const mainWords = item.damaged ? 'REPAIR' : 'START ROUND 2';
  await page.waitForFunction(item.between
    ? `document.querySelector('#menu')?.innerText.includes('${mainWords}')`
    : "document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(2500);
  if (item.between) return;
  await tap(/^EVENTS/);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm', {
    hasText: GROUP[item.event.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  const name = item.event.name.replace(/[.*+?^${}()|[\]\\]/g, (mark) => '\\' + mark);
  await tap(new RegExp(name));
  if (item.damage) {
    await page.evaluate(async () => {
      const { storyStore } = await import('/src/story/store.ts');
      const first = storyStore().save.owned[0];
      first.owed = 300;
      first.hurt = [0.4, 0.2, 0, 0];
    });
    await tap(/MORE INFO/, 600);
    await tap(/LESS INFO/, 900);
  }
  if (item.after) {
    await page.evaluate(async (change) => {
      const { storyStore } = await import('/src/story/store.ts');
      Object.assign(storyStore().save, change);
    }, item.after);
  }
  if (item.wet) await makeWet(item.event.id);
  if (item.after || item.wet) {
    await tap(/MORE INFO/, 600);
    await tap(/LESS INFO/, 900);
  }
}

/** Page side: the problems on the screen as drawn. */
const problems = () => page.evaluate(() => {
  const menu = document.querySelector('#menu'), out = [];
  const leaves = [...menu.querySelectorAll('*')].filter((el) => el.offsetParent !== null
    && [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()));
  const boxes = leaves.map((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    return { el, rects: [...range.getClientRects()].filter((rect) => rect.width > 1) };
  });
  for (const { el, rects } of boxes) {
    const name = el.textContent.trim().slice(0, 24);
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) out.push('CUT ' + name);
    for (const rect of rects) {
      if (rect.right > innerWidth + 1 || rect.left < -1) out.push('OFF ' + name);
    }
  }
  for (let one = 0; one < boxes.length; one++) {
    for (let two = one + 1; two < boxes.length; two++) {
      const left = boxes[one], right = boxes[two];
      if (left.el.contains(right.el) || right.el.contains(left.el)) continue;
      const hit = left.rects.some((ra) => right.rects.some((rb) => Math.min(ra.right, rb.right)
        - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom)
        - Math.max(ra.top, rb.top) > 2));
      if (hit) out.push('OVERLAP ' + left.el.textContent.trim().slice(0, 16) + ' / '
        + right.el.textContent.trim().slice(0, 16));
    }
  }
  const go = [...menu.querySelectorAll('button')].find((el) => /START|TAKE YOUR|REPAIR|ACCEPT|DONE/
    .test(el.innerText) && el.offsetParent);
  if (!go) out.push('NO GO BUTTON');
  else {
    const rect = go.getBoundingClientRect();
    if (rect.bottom > innerHeight + 1 || rect.top < 0) {
      out.push('GO OFF SCREEN ' + Math.round(rect.top) + '-' + Math.round(rect.bottom));
    }
    if (rect.height < 44) out.push('GO TOO SMALL ' + Math.round(rect.height));
  }
  for (const button of menu.querySelectorAll('button')) {
    if (button.offsetParent && button.getBoundingClientRect().height < 44) {
      out.push('SMALL ' + button.innerText.slice(0, 16));
    }
  }
  return out;
});

let total = 0;
/**
 * Checks the screen and takes its picture.
 * @param {string} name the picture's name
 */
async function record(name, isScrolled = false) {
  const found = await problems();
  total += found.length;
  if (isScrolled) {
    await page.evaluate(() => { document.querySelector('#menu .pane').scrollTop = 99999; });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: OUT + '/' + name + '.png' });
  console.log(name, found.length ? 'PROBLEMS ' + [...new Set(found)].join(' | ') : 'ok');
}

/** Fits another set from the card and starts: the card, the race and the save must say it. */
async function tyreTest() {
  const item = { event: BASE, carId, levels: stock, rack: 3, dress: true };
  await openCard(item, 390, 660);
  const line = () => page.evaluate(() => [...document.querySelectorAll('#menu .sub')]
    .map((el) => el.innerText).filter((text) => /WORN/.test(text)).join(' | '));
  const before = await line();
  await tap(/CHANGE TYRES/, 3500);
  await page.screenshot({ path: OUT + '/' + TAG + '-tyres-open.png' });
  const fitted = await page.evaluate(async (id) => {
    const { fitFromRack } = await import('/src/story/tyrebuy.ts');
    const { storyStore } = await import('/src/story/store.ts');
    const save = storyStore().save, index = save.rack.length - 1, tyre = save.rack[index].tyre;
    return fitFromRack(save, id, index) ? tyre : null;
  }, item.carId);
  await tap(/GARAGE|BACK/, 2500);
  const after = await line();
  await page.screenshot({ path: OUT + '/' + TAG + '-tyres-back.png' });
  await tap(/START ROUND 1/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(3500);
  const used = await page.evaluate(async () => {
    const { storyStore } = await import('/src/story/store.ts');
    return { race: window.__game.car.spec.tyre?.id ?? null,
      saved: storyStore().save.owned[0].set?.tyre ?? null };
  });
  const isOk = !!fitted && before !== after && used.race === fitted && used.saved === fitted;
  console.log('TYRETEST fitted', fitted, '| card line', before, '->', after, '| race', used.race,
    '| save', used.saved, isOk ? 'PASS' : 'FAIL');
  if (!isOk) errors.push('TYRETEST failed');
}

for (const item of CASES) {
  for (const [label, width, height] of sizesOf(item)) {
    await openCard(item, width, height);
    await page.waitForTimeout(600);
    await record(TAG + '-' + item.tag + '-' + label);
    if (item.between) continue;
    await tap(/MORE INFO/, 900);
    await record(TAG + '-' + item.tag + '-more-' + label, true);
  }
}
if (process.env.TYRETEST) await tyreTest();
if (process.env.WALK) {
  await walk('f-nofit');
  await walk('x-damaged');
}

/**
 * A real walk: the card of a wrong or damaged car, TAKE YOUR (the card shows the new car), START;
 * the race runs in that car, and a damaged car still owes its repair.
 * @param {string} tag the case
 */
async function walk(tag) {
  const item = EVERY.find((each) => each.tag === tag);
  await openCard(item, 390, 660);
  await tap(/TAKE YOUR/, 2500);
  const words = await page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
    .replace(/\s+/g, ' '));
  await page.screenshot({ path: OUT + '/' + TAG + '-walk-' + tag + '-taken.png' });
  await tap(/START ROUND 1/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(3500);
  const used = await page.evaluate(async () => {
    const { storyStore } = await import('/src/story/store.ts');
    const save = storyStore().save;
    return { race: String(window.__game.car.spec.id), pick: save.pick,
      owes: save.owned.map((car) => car.carId + ':' + (car.owed ?? 0)) };
  });
  const expected = tag === 'f-nofit' ? item.carId : item.other;
  const isOk = /START ROUND 1/.test(words) && !/TAKE YOUR/.test(words)
    && used.race.includes(expected)
    && (tag !== 'x-damaged' || used.owes.includes(item.carId + ':300'));
  console.log('WALK', tag, '| card after TAKE YOUR:', words.slice(0, 160), '| race car', used.race,
    '| pick', used.pick, '| owes', used.owes.join(','), isOk ? 'PASS' : 'FAIL');
  if (!isOk) errors.push('WALK ' + tag + ' failed');
}
console.log('page errors:', errors.length, 'problems:', total);
writeFileSync(OUT + '/' + TAG + '-summary.txt', 'errors ' + errors.length + ' problems ' + total
  + '\n');
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
