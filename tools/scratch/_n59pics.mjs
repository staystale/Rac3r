// _n59pics.mjs - the ?raceadvice pictures and fit measures on the circuit event card: a stock-built
// Coarsa in an event with limits, in cases built from limitsOf (nothing, tyres, over in two parts,
// room in two parts, all three, four over, four room), at 440x746 and 844x390 (2x). Each case sets
// the game clock to an hour whose forecast makes the tyres wrong (or not). Measures the pane
// height, START / TYRES / UPGRADES / BACK / MORE INFO in view, and each advice row's width.
// CARD=circuit|between|street|hw|challenge picks the card (the others use the stock car).
// CHECK_PORT=8191 OUT=C:/path ONLY=tyres,over node tools/scratch/_n59pics.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n59out';
mkdirSync(OUT, { recursive: true });
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend',
  'statlimits', 'ownlimits', 'classfit', 'raceadvice', 'awaypause', 'flyjoin', 'challenges', ...(process.env.CARS && !process.env.NOFLICK ? ['carflick'] : [])]
  .filter((name, index, list) => list.indexOf(name) === index
    && !(process.env.NOADVICE && name === 'raceadvice'));
for (const name of SW) process.env[name.toUpperCase()] = '1';
const EVENT = process.env.EVENT || 'bumper-to-bumper';
const E = await import('../../src/story/events.ts');
const { stockLevels } = await import('../../src/carlevels.ts');
const { limitsOf } = await import('../../src/story/carlimits.ts');
const { forecastRounds } = await import('../../src/story/forecast.ts');
const { climateOf } = await import('../../src/world/clock.ts');
const { LEVELS } = await import('../../src/world/levels/index.ts');
const { eventAdviceOf } = await import('../../src/menu/raceadvice.ts');
const event = E.EVENTS.find((each) => each.id === EVENT);
// the car of the event's pool with the most room at stock (so every case can be built)
const roomAt = (id) => E.LIMIT_STATS.reduce((sum, stat) => sum + (limitsOf(event, id, stockLevels(id))
  ?.more[stat] ?? 0), 0);
const { ROSTER } = await import('../../src/cars.ts');
const CAR = process.env.CAR || E.rawPoolOf(event).filter((id) => stockLevels(id)
  && ROSTER.some((row) => row.id === id))
  .sort((one, two) => roomAt(two) - roomAt(one))[0];
console.log('car', CAR, 'room at stock', roomAt(CAR));
const climate = climateOf(LEVELS.find((each) => each.id === event.venues[0]));
const forecastAt = (hour) => forecastRounds({ eventId: event.id, seriesSeason: 1,
  nowS: hour * 3600 + 600, climates: [climate], firstRound: 0 })[0];
// the first game hour (from day 9) whose forecast is rain at 60 % or more, and one that is dry
const START_H = 9 * 24;
let rainHour = 0, dryHour = 0, snowHour = 0;
for (let hour = START_H; hour < START_H + 24 * 120 && !(rainHour && dryHour && snowHour); hour++) {
  const next = forecastAt(hour);
  if (!snowHour && ['snow', 'flurry'].includes(next?.kind) && next.pct >= 60) snowHour = hour;
  if (!rainHour && next?.kind === 'rain' && next.pct >= 60) rainHour = hour;
  if (!dryHour && !next?.kind && next?.pct >= 60) dryHour = hour;
}
console.log('snow hour', snowHour, forecastAt(snowHour));
console.log('rain hour', rainHour, forecastAt(rainHour), 'dry hour', dryHour, forecastAt(dryHour));
const stock = stockLevels(CAR);
// ?carflick pictures: CARS=12 owns that many (the first is CAR), NOFIT=1 puts a car that does not fit
// the event at home (CARS needs ?carflick on the link)
const { ROSTER: ALL_CARS } = await import('../../src/cars.ts');
const COUNT = Number(process.env.CARS || 1);
const stray = ALL_CARS.filter((row) => row.id !== CAR && stockLevels(row.id));
const misfit = stray.find((row) => !E.fitsEvent(event, row.id, stockLevels(row.id)))?.id;
const fitting = stray.filter((row) => E.fitsEvent(event, row.id, stockLevels(row.id)))
  .map((row) => row.id);
const others = [...(misfit ? [misfit] : []), ...fitting, ...stray.map((row) => row.id)]
  .filter((id, at, list) => list.indexOf(id) === at).slice(0, Math.max(0, COUNT - 1));
// maxed: every part taken up as far as the event allows
let maxed = { ...stock };
for (let pass = 0; pass < 12; pass++) {
  const limits = limitsOf(event, CAR, maxed);
  for (const stat of E.LIMIT_STATS) maxed[stat] += limits?.more[stat] ?? 0;
}
const lift = (levels, change) => Object.fromEntries(Object.entries(levels).map(([stat, level]) =>
  [stat, Math.max(1, Math.min(10, level + (change[stat] ?? 0)))]));
const CARD = process.env.CARD || 'circuit';
const CIRCUIT_CASES = {
  snow: { levels: maxed, tyre: 'yk-asport', hour: snowHour },
  none: { levels: maxed, tyre: 'all-season', hour: dryHour },
  tyres: { levels: maxed, tyre: 'yk-asport', hour: rainHour },
  tyresdamp: { levels: maxed, tyre: 'yk-damp', hour: dryHour },
  over: { levels: lift(maxed, { engine: 2, suspension: 1 }), tyre: 'all-season', hour: dryHour },
  room: { levels: lift(maxed, { engine: -2, body: -1 }), tyre: 'all-season', hour: dryHour },
  all: { levels: lift(maxed, { engine: -2, body: -1, suspension: 1 }), tyre: 'yk-asport',
    hour: rainHour },
  fourover: { levels: lift(maxed, { engine: 1, body: 1, suspension: 1, drivetrain: 1 }),
    tyre: 'all-season', hour: dryHour },
  fourroom: { levels: stock, tyre: 'all-season', hour: dryHour },
};
// the other cards: the stock car, wrong tyres in the rain, in the dry (damp), in the snow
const STOCK_CASES = {
  rain: { levels: stock, tyre: 'yk-asport', hour: rainHour },
  dry: { levels: stock, tyre: 'yk-damp', hour: dryHour },
  snow: { levels: stock, tyre: 'yk-asport', hour: snowHour },
  all: { levels: lift(maxed, { engine: -2, body: -1, suspension: 1 }), tyre: 'yk-asport',
    hour: rainHour },
  dry3: { levels: lift(maxed, { engine: -2, body: -1, suspension: 1 }), tyre: 'yk-damp',
    hour: dryHour },
};
const CASES = CARD === 'circuit' ? CIRCUIT_CASES : STOCK_CASES;
for (const [name, spec] of Object.entries(CASES)) {
  console.log(name, JSON.stringify(spec.levels), JSON.stringify(eventAdviceOf(event, { carId: CAR,
    levels: spec.levels }, { forecast: forecastAt(spec.hour), tyreId: spec.tyre }, true)));
}
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const errors = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
let page;
async function freshPage(spec, width, height) {
  if (page) await page.context().close();
  const save = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving', 'ards'],
    owned: [{ id: 'c1', carId: CAR, condition: 'good', levels: spec.levels,
      set: { tyre: spec.tyre, wear: [0, 0, 0, 0] } }, ...others.map((id, at) => ({ id: 'c' + (at + 2),
      carId: id, condition: 'good', levels: stockLevels(id) }))],
    ...(process.env.NOFIT && misfit ? { pick: misfit } : {}), done: ['tc5', 'hw-first'], tried: true,
    started: true, market: { seed: 4242, bought: [], saved: [] },
    ...(CARD === 'between' ? { events: { [event.id]: { season: 1, paid: true, dealt: 30,
      places: [2], pts: [12], best: [], bonus: false, rv: [8, 9, 10], top: 0, last: 0,
      carUid: 'c1' } } } : {}) };
  const context = await browser.newContext({ viewport: { width, height }, isMobile: true,
    hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript(([arg, clock]) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(clock));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, [save, spec.hour * 3600]);
  page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
}
async function tap(words, wait = 1000) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
async function openCard() {
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  if (CARD === 'between') {
    // (a season under way: the Story opens on its card, there is no home menu)
    await page.waitForFunction(() => [...document.querySelectorAll('#menu button')].some(
      (each) => /START ROUND/.test(each.innerText)), null, { timeout: 120000 });
    await page.waitForTimeout(1000);
    return;
  }
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap(/^EVENTS/);
  if (CARD === 'challenge') {
    // (the challenges stand in a type's own list, among its events: open the type, then the row)
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: 'STOCK CARS' }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    console.log('CHALLENGE ROWS', JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(
      '#menu button')].filter((each) => /CHALLENGE/i.test(each.innerText)).map((each) => each.innerText
      .replace(/\s+/g, ' ').slice(0, 70)))));
    await tap(/CHALLENGE/);
  } else if (CARD === 'street') {
    await tap(/STREET RACES/);
    const name = await page.evaluate(async () => {
      const { racesNow } = await import('/src/story/elusive.ts');
      const { storyStore } = await import('/src/story/store.ts');
      const { clockNow } = await import('/src/story/hwclock.ts');
      const { specReason } = await import('/src/story/streetrace.ts');
      const save = storyStore().save, car = save.owned[0];
      return racesNow(Date.now(), save, clockNow()).find((each) => !specReason(each, car.carId,
        car.levels))?.name;
    });
    console.log('STREET RACE', name);
    await tap(new RegExp(name));
  } else if (CARD === 'hw') {
    await tap(/HIGHWAY RUN/);
    if (await page.locator('#menu button:visible', { hasText: /^START RUN/ }).count() === 0) {
      await page.locator('#menu .pick:visible').first().evaluate((each) => each.click());
    }
  } else {
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: 'STOCK CARS' }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }
  await page.waitForTimeout(800);
}
const measure = () => page.evaluate(() => {
  const menu = document.querySelector('#menu'), pane = menu.querySelector('.pane');
  const view = (re) => {
    const el = [...menu.querySelectorAll('button')].find((each) => each.offsetParent
      && re.test(each.innerText));
    if (!el) return 'missing';
    const rect = el.getBoundingClientRect(), edge = pane.getBoundingClientRect().bottom;
    return rect.top >= 0 && rect.bottom <= Math.min(innerHeight, edge) + 1 ? 'in view' : 'OUT ' + Math.round(
      rect.top) + '-' + Math.round(rect.bottom);
  };
  const rows = [...menu.querySelectorAll('div')].filter((el) => el.offsetParent
    && /^(OVER LIMIT|CAN UPGRADE|[A-Z]+ · .* ON$)/.test(el.textContent.trim()) && !el.children.length)
    .map((el) => ({ text: el.textContent.trim(), width: Math.round(el.scrollWidth), px: getComputedStyle(el).fontSize, box:
      Math.round(el.clientWidth), height: Math.round(el.getBoundingClientRect().height) }));
  // (a hash of the pane's whole markup: equal with and without the switch when nothing is advised)
  let sum = 0;
  for (const ch of pane.innerHTML) sum = (sum * 31 + ch.charCodeAt(0)) % 1000000007;
  return { html: sum, pane: Math.round(pane.scrollHeight), paneBox: Math.round(pane.clientHeight),
    start: view(/START/), tyres: view(/TYRES/), upgrades: view(/UPGRADES/), back: view(/BACK/),
    more: view(/MORE INFO/), rows };
});
/** Presses the card's right arrow 10 times at CPU x4 and says how long each took (ms). */
async function timePresses() {
  const client = await page.context().newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const times = [];
  for (let press = 0; press < 10; press++) {
    // (the longest task in the 700 ms after the tap, the press blink's wait not counted: the long
    // task list only holds tasks over 50 ms, so no entry says the redraw took under 50 ms)
    times.push(await page.evaluate(() => new Promise((resolve) => {
      const longest = { ms: 0 };
      const watcher = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) longest.ms = Math.max(longest.ms, entry.duration);
      });
      watcher.observe({ type: 'longtask', buffered: false });
      [...document.querySelectorAll('#menu button')].find((each) => each.innerText.trim()
        === '\u25b6').click();
      setTimeout(() => {
        watcher.disconnect();
        resolve(longest.ms ? Math.round(longest.ms) : '<50');
      }, 700);
    })));
  }
  if (process.env.PROFILE) {
    // (where the time goes: the top functions by self time over five presses)
    await client.send('Profiler.enable');
    await client.send('Profiler.start');
    for (let press = 0; press < 5; press++) {
      await page.evaluate(() => [...document.querySelectorAll('#menu button')].find((each) =>
        each.innerText.trim() === '\u25b6').click());
      await page.waitForTimeout(700);
    }
    const { profile } = await client.send('Profiler.stop');
    const self = new Map();
    const step = profile.timeDeltas;
    profile.samples.forEach((id, at) => self.set(id, (self.get(id) || 0) + (step[at] || 0)));
    const byName = new Map();
    for (const node of profile.nodes) {
      const call = node.callFrame, name = (call.functionName || '(anon)') + ' ' + call.url
        .split('/').pop() + ':' + call.lineNumber;
      byName.set(name, (byName.get(name) || 0) + (self.get(node.id) || 0));
    }
    console.log('PROFILE ms/5 presses', [...byName].sort((one, two) => two[1] - one[1]).slice(0, 14)
      .map(([name, us]) => Math.round(us / 1000) + ' ' + name).join(' | '));
  }
  console.log('PRESS ms at CPU x4', times.join(' '));
  await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
}
const out = {}, TAG = process.env.NOADVICE ? 'off-' : '';
for (const name of (process.env.ONLY || Object.keys(CASES).join(',')).split(',')) {
  for (const [label, width, height] of [['440x746', 440, 746], ['844x390', 844, 390]]) {
    await freshPage(CASES[name], width, height);
    await openCard();
    out[name + '-' + label] = await measure();
    console.log(TAG + name, label, JSON.stringify(out[name + '-' + label]));
    const suffix = COUNT > 1 ? '-c' + COUNT + (process.env.NOFIT ? 'no' : 'fit') : '';
    await page.screenshot({ path: OUT + '/n59-' + TAG + CARD + suffix + '-' + name + '-' + label
      + '.png' });
    if (COUNT > 1 && width === 440 && process.env.TIMING) await timePresses();
  }
}
writeFileSync(OUT + '/n59-measure.json', JSON.stringify(out, null, 1));
console.log('page errors', errors.length);
await browser.close();
server.stop();
