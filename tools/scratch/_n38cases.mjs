// _n38cases.mjs - the clear cards' proof cases: each card drawn at 390x660, 390x844 and 844x390 for a
// stock car, a part-upgraded one, one at the event's limit, one over it, a locked event, a car that
// does not fit, the longest event / car / track names, a wet forecast, rounds on different tracks
// and the most rounds; every picture is checked for cut text, overlapping text, START in view and
// 44 px touch targets. CHECK_PORT=8191 OUT=C:/path RAC3R_QUERY=clearcards=1 node tools/scratch/_n38cases.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = process.env.OUT || 'n38out', TAG = process.env.TAG || 'cc';
mkdirSync(OUT, { recursive: true });
for (const pair of (process.env.RAC3R_QUERY || '').split(/[,&]/)) {
  const [name, value] = pair.split('=');
  if (name && value) process.env[name.toUpperCase()] = value;
}
// (the events table reads its switches as it loads: the link's own are set for the node side too)
for (const name of ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast').split(' ')) {
  process.env[name.toUpperCase()] = '1';
}
const E = await import('../../src/story/events.ts');
const { ROSTER } = await import('../../src/cars.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const byId = (id) => E.EVENTS.find((each) => each.id === id);
const BASE = byId('bumper-to-bumper');
const venueLen = (event) => Math.max(...event.venues.map((id) => (LEVELS.find((l) => l.id === id)?.name ?? id).length));
const best = (list, score) => [...list].sort((one, two) => score(two) - score(one))[0];
const fits = (event, carId, levels) => E.fitsEvent(event, carId, levels);
const poolCar = (event) => E.poolOf(event).find((id) => ROSTER.some((row) => row.id === id)
  && stockLevels(id) && fits(event, id, stockLevels(id)));
const carId = poolCar(BASE), stock = stockLevels(carId), limit = E.limitOf(BASE), spec = E.specOf(BASE);
console.log('BASE', BASE.id, 'car', carId, 'stock', JSON.stringify(stock), 'limit', JSON.stringify(limit),
  'spec', JSON.stringify(spec), 'FIX', JSON.stringify({ eventlimit: process.env.EVENTLIMIT, frontrunners: process.env.FRONTRUNNERS }));
const withLevels = (extra) => ({ ...stock, ...extra });
const wrongId = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id)
  && !fits(BASE, row.id, stockLevels(row.id)))?.id;
const longCar = best(ROSTER.filter((row) => stockLevels(row.id)), (row) => row.name.length).id;
const longEvent = best(E.EVENTS.filter((e) => e.venues.length), (e) => e.name.length);
const longTrack = best(E.EVENTS.filter((e) => e.venues.length), venueLen);
const locked = best(E.EVENTS, (e) => e.rep);
const mixed = E.EVENTS.find((e) => new Set(e.venues).size > 1);
const most = best(E.EVENTS, (e) => e.venues.length);
const carFor = (event) => poolCar(event) ?? carId;
const CASES = [
  { tag: 'a-stock', event: BASE, carId, levels: stock, dress: true, rack: 3 },
  { tag: 'b-upgraded', event: BASE, carId, levels: withLevels({ engine: Math.min(10, stock.engine + 1) }) },
  { tag: 'c-atlimit', event: BASE, carId, levels: withLevels({ engine: limit.engine, body: limit.body }) },
  { tag: 'd-over', event: BASE, carId, levels: withLevels({ engine: Math.min(10, limit.engine + 1) }),
    rack: 7 },
  { tag: 'e-locked', event: locked, carId: carFor(locked), rep: 5 },
  { tag: 'f-nofit', event: BASE, carId: wrongId, dress: true },
  { tag: 'g-longname', event: longEvent, carId: carFor(longEvent) },
  { tag: 'h-longcar', event: BASE, carId: longCar },
  { tag: 'i-longtrack', event: longTrack, carId: carFor(longTrack) },
  { tag: 'j-wet', event: BASE, carId, wet: true },
  { tag: 'k-mixed', event: mixed, carId: carFor(mixed) },
  { tag: 'l-most', event: most, carId: carFor(most) },
  { tag: 'm-between', event: BASE, carId, between: true, dress: true, rack: 2 },
  { tag: 'n-final', event: BASE, carId, final: true },
];
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
if (ONLY) CASES.splice(0, CASES.length, ...CASES.filter((item) => ONLY.includes(item.tag.slice(0, 1))));
console.log('CASES', CASES.map((c) => c.tag + ':' + c.event.id + ':' + c.carId).join(' | '));
const SIZES = [['390x660', 390, 660], ['390x844', 390, 844], ['844x390', 844, 390]];
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock worldweather onerun tyrescreens eventforecast').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1' + extraQuery();
const errors = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 20000, rep: 400, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId, condition: 'good', levels: stock }], done: ['tc5', 'hw-first'],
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

/** Page side: draws a case's card. */
const draw = (arg) => page.evaluate(async (info) => {
  const { storyStore } = await import('/src/story/store.ts');
  const { EVENTS } = await import('/src/story/events.ts');
  const state = storyStore().save, event = EVENTS.find((each) => each.id === info.event);
  const { wearableBrands, STICKER_SPOTS } = await import('/src/stickers.ts');
  const { TYRES } = await import('/src/cars.ts');
  const brands = wearableBrands();
  state.stickers = brands.slice(0, 2).map((brand) => brand.id);
  const paint = info.dress ? { paint: '#d81e5b', trim: '#101018', third: '#ffd23a', rims: '#f4f4f4',
    spokes: '#222222', stickers: { [STICKER_SPOTS[0].id]: brands[0].id, [STICKER_SPOTS[1].id]: brands[1].id } }
    : undefined;
  state.owned = [{ id: 'c1', carId: info.carId, condition: 'good', levels: info.levels, paint }];
  state.rack = TYRES.slice(0, info.rack ?? 0).map((tyre, index) => ({ tyre: tyre.id,
    wear: [0.1 * index, 0.1 * index, 0.1 * index, 0.1 * index] }));
  state.pick = info.carId;
  state.rep = info.rep ?? 400;
  const rounds = event.venues.length;
  const done = info.between ? [2] : [];
  state.events = info.between || info.final ? { [event.id]: { season: 1, paid: true, dealt: 30,
    places: info.final ? event.venues.map(() => 2) : done, pts: info.final ? event.venues.map(() => 12)
      : done.map(() => 12), best: [], bonus: false, rv: Array.from({ length: event.rivals },
      (unused, slot) => 8 + slot), top: 0, last: 0 } } : {};
  if (info.wet) {
    const { CLOCK } = await import('/src/world/clock.ts');
    const { roundForecasts } = await import('/src/menu/forecastrows.ts');
    const record = { places: [], season: 1 };
    for (let hour = 0; hour < 2000; hour++) {
      CLOCK.globalS = 9 * 86400 + hour * 3600;
      if (roundForecasts(event, record).some((each) => each.kind)) break;
    }
  }
  const menu = window.__game.menu.ctx, noop = () => {};
  if (info.final) {
    const { showFinalCard } = await import('/src/menu/betweenrounds.ts');
    showFinalCard(menu, event, state.events[event.id], noop);
  } else if (info.between) {
    const { showBetweenRounds } = await import('/src/menu/betweenrounds.ts');
    const { activeSeries } = await import('/src/story/eventbail.ts');
    showBetweenRounds(menu, activeSeries(state), noop);
  } else {
    const { showSeriesCard } = await import('/src/menu/eventcard.ts');
    showSeriesCard(menu, event, noop, info.more);
  }
  return rounds;
}, arg);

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
    for (const rect of rects) if (rect.right > innerWidth + 1 || rect.left < -1) out.push('OFF ' + name);
  }
  for (let one = 0; one < boxes.length; one++) for (let two = one + 1; two < boxes.length; two++) {
    const first = boxes[one], second = boxes[two];
    if (first.el.contains(second.el) || second.el.contains(first.el)) continue;
    const hit = first.rects.some((ra) => second.rects.some((rb) => Math.min(ra.right, rb.right)
      - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2));
    if (hit) out.push('OVERLAP ' + first.el.textContent.trim().slice(0, 16) + ' / '
      + second.el.textContent.trim().slice(0, 16));
  }
  const go = [...menu.querySelectorAll('button')].find((el) => /START|ACCEPT|DONE/.test(el.innerText)
    && el.offsetParent);
  if (!go) out.push('NO GO BUTTON');
  else {
    const rect = go.getBoundingClientRect();
    if (rect.bottom > innerHeight + 1 || rect.top < 0) out.push('GO OFF SCREEN ' + Math.round(rect.top) + '-' + Math.round(rect.bottom));
    if (rect.height < 44) out.push('GO TOO SMALL ' + Math.round(rect.height));
  }
  for (const button of menu.querySelectorAll('button')) {
    if (button.offsetParent && button.getBoundingClientRect().height < 44) out.push('SMALL ' + button.innerText.slice(0, 16));
  }
  return out;
});

let total = 0;
for (const item of CASES) {
  for (const more of item.between || item.final ? [false] : [false, true]) {
    for (const [label, width, height] of SIZES) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      await draw({ event: item.event.id, carId: item.carId, levels: item.levels ?? stockLevels(item.carId),
        rep: item.rep, wet: item.wet, dress: item.dress, rack: item.rack, between: item.between, final: item.final, more });
      await page.waitForTimeout(900);
      const found = await problems();
      total += found.length;
      const name = TAG + '-' + item.tag + (more ? '-more' : '') + '-' + label;
      await page.screenshot({ path: OUT + '/' + name + '.png' });
      console.log(name, found.length ? 'PROBLEMS ' + [...new Set(found)].join(' | ') : 'ok');
    }
  }
}
if (process.env.TYRETEST) {
  // fit another set from the card: CHANGE TYRES opens the rack, BACK lands on the card, the line shows the new set
  await page.setViewportSize({ width: 390, height: 660 });
  const base = { event: BASE.id, carId, levels: stock, dress: true, rack: 3 };
  await draw(base);
  await page.waitForTimeout(900);
  const line = () => page.evaluate(() => [...document.querySelectorAll('#menu .sub')].map((el) => el.innerText)
    .filter((text) => /WORN/.test(text)).join(' | '));
  console.log('TYRETEST before', await line());
  await page.locator('#menu button:visible', { hasText: /CHANGE TYRES/ }).first().click({ noWaitAfter: true });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: OUT + '/' + TAG + '-tyres-open.png' });
  console.log('TYRETEST open:', (await page.evaluate(() => document.querySelector('#menu')?.innerText || '')).replace(/\s+/g, ' ').slice(0, 160));
  await page.evaluate(async (id) => {
    const { fitFromRack } = await import('/src/story/tyrebuy.ts');
    const { storyStore } = await import('/src/story/store.ts');
    fitFromRack(storyStore().save, id, 0);
  }, carId);
  await page.locator('#menu button:visible', { hasText: /BACK/ }).first().click({ noWaitAfter: true });
  await page.waitForTimeout(2500);
  console.log('TYRETEST after', await line());
  await page.screenshot({ path: OUT + '/' + TAG + '-tyres-back.png' });
}
console.log('page errors:', errors.length, 'problems:', total);
writeFileSync(OUT + '/' + TAG + '-summary.txt', 'errors ' + errors.length + ' problems ' + total + '\n');
await browser.close();
server.stop();
process.exit(errors.length ? 1 : 0);
