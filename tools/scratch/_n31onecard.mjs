// _n31onecard.mjs - the ?onecard pictures and checks: a 259-rep player in a Coarsa on the circuit
// card, a street race, a highway run and a track day, each closed and with MORE INFO open, at
// 390x844 and 844x390 (2x). Every picture is checked for cut, off-screen and overlapping words, START in
// view and 44 px targets. START=1 also taps START of the street race, the run and the track day and
// reads the fee taken (once) and the race running.
// CHECK_PORT=8191 OUT=C:/path TAG=oc ONLY=circuit,street node tools/scratch/_n31onecard.mjs
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = process.env.OUT || 'n31out', TAG = process.env.TAG || 'oc';
mkdirSync(OUT, { recursive: true });
// the owner's full link (tools/scratch/_n31link.txt: name=1,name=1,...) and ?clearcards=1 ?onecard=1
const SW = [...readFileSync(new URL('./_n31link.txt', import.meta.url), 'utf8').trim().split(',')
  .map((each) => each.split('=')[0]), 'onecard', 'clearcards', 'clearlimits', 'allblend']
  .concat(['statlimits', 'awaypause', 'flyjoin'])
  .filter((name, index, list) => list.indexOf(name) === index);
for (const name of SW) process.env[name.toUpperCase()] = '1';
const CAR = 'coarsa-c', CARDS = (process.env.ONLY || 'circuit,street,hw,trackday').split(',').filter((each) => each !== 'none');
const { stockLevels } = await import('../../src/carlevels.ts');
const E = await import('../../src/story/events.ts');
const circuit = E.EVENTS.find((each) => each.id === 'bumper-to-bumper');
const LINK = SW.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&guide=0&noaudio=1';
const errors = [];
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const first = { v: 1, diff: 'game', money: 20000, rep: 259, licences: ['driving', 'ards'],
  owned: [{ id: 'c1', carId: CAR, condition: 'good', levels: stockLevels(CAR) }],
  done: ['tc5', 'hw-first'], tried: true, started: true,
  market: { seed: 4242, bought: [], saved: [] } };
let page;
/** A fresh page: its own storage, the save and the clock as the case wants them. */
async function freshPage(save = first) {
  if (page) await page.context().close();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 },
    isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 16 * 3600));
    localStorage.setItem('carsim.profile.v1', JSON.stringify({ name: 'G' }));
  }, save);
  page = await context.newPage();
  page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', String(err)); });
}
await freshPage();

async function tap(words, wait = 1000) {
  const button = page.locator('#menu button:visible', { hasText: words }).first();
  await button.waitFor({ state: 'attached', timeout: 120000 });
  await button.evaluate((each) => each.click());
  await page.waitForTimeout(wait);
}
async function toEvents(width, height) {
  await page.setViewportSize({ width, height });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1000);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForTimeout(1500);
  await tap(/^EVENTS/);
}
async function open(card) {
  if (card === 'circuit') {
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: 'STOCK CARS' }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(new RegExp(circuit.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  } else if (card === 'street') {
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
  } else if (card === 'hw') {
    await tap(/HIGHWAY RUN/);
    if (await page.locator('#menu button:visible', { hasText: /^START RUN/ }).count() === 0) {
      await page.locator('#menu .pick:visible').first().evaluate((each) => each.click());
      await page.waitForTimeout(1000);
    }
  } else {
    await tap(/TRACK DAY/);
    await page.locator('#menu .cat:visible').first().evaluate((each) => each.click());
    await page.waitForTimeout(800);
    await page.locator('#menu .cat:visible').first().evaluate((each) => each.click());
    await page.waitForTimeout(800);
    await page.locator('#menu .cat:visible').first().evaluate((each) => each.click());
    await page.waitForTimeout(1200);
  }
}
const problems = () => page.evaluate(() => {
  const menu = document.querySelector('#menu'), out = [];
  const leaves = [...menu.querySelectorAll('*')].filter((el) => el.offsetParent !== null
    && [...el.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()));
  const boxes = leaves.map((el) => { const range = document.createRange(); range.selectNodeContents(el);
    return { el, rects: [...range.getClientRects()].filter((rect) => rect.width > 1) }; });
  for (const { el, rects } of boxes) {
    const name = el.textContent.trim().slice(0, 24);
    if (el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0) out.push('CUT ' + name);
    for (const rect of rects) if (rect.right > innerWidth + 1 || rect.left < -1) out.push('OFF ' + name);
  }
  for (let one = 0; one < boxes.length; one++) for (let two = one + 1; two < boxes.length; two++) {
    const left = boxes[one], right = boxes[two];
    if (left.el.contains(right.el) || right.el.contains(left.el)) continue;
    const hit = left.rects.some((ra) => right.rects.some((rb) => Math.min(ra.right, rb.right)
      - Math.max(ra.left, rb.left) > 2 && Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top) > 2));
    if (hit) out.push('OVERLAP ' + left.el.textContent.trim().slice(0, 16) + ' / '
      + right.el.textContent.trim().slice(0, 16));
  }
  const go = [...menu.querySelectorAll('button')].find((el) => /START|TAKE YOUR/.test(el.innerText)
    && el.offsetParent);
  if (!go) out.push('NO GO BUTTON');
  else { const rect = go.getBoundingClientRect();
    if (rect.bottom > innerHeight + 1 || rect.top < 0) out.push('GO OFF SCREEN ' + Math.round(rect.top)
      + '-' + Math.round(rect.bottom)); }
  for (const button of menu.querySelectorAll('button')) if (button.offsetParent
    && button.getBoundingClientRect().height < 44) out.push('SMALL ' + button.innerText.slice(0, 16));
  return out;
});
async function record(name, isScrolled) {
  const found = await problems();
  if (isScrolled) {
    await page.evaluate(() => { document.querySelector('#menu .pane').scrollTop = 99999; });
    await page.waitForTimeout(300);
  }
  await page.screenshot({ path: OUT + '/' + name + '.png' });
  console.log(name, found.length ? 'PROBLEMS ' + [...new Set(found)].join(' | ') : 'ok');
}
for (const card of CARDS) {
  for (const [label, width, height] of [['390x844', 390, 844], ['844x390', 844, 390]]) {
    await toEvents(width, height);
    await open(card);
    await page.waitForTimeout(600);
    await record(TAG + '-' + card + '-' + label);
    // UPG=1: the card's UPGRADES screen and one part's own screen in place of MORE INFO
    if (process.env.UPG) {
      await tap(/^UPGRADES/, 1500);
      await record(TAG + '-' + card + '-upgrades-' + label);
      console.log('part', await page.evaluate(() => {
        const hit = [...document.querySelectorAll('#menu .upgr button')].find((el) => el.offsetParent
          && /UPGRADE/.test(el.textContent));
        hit?.click();
        return hit?.textContent;
      }));
      await page.waitForTimeout(1500);
      await record(TAG + '-' + card + '-part-' + label);
      continue;
    }
    await tap(/MORE INFO/, 900);
    await record(TAG + '-' + card + '-more-' + label, true);
  }
}
if (process.env.START) {
  for (const card of (process.env.STARTONLY || 'street,hw,trackday').split(',')) {
    await freshPage();
    await toEvents(390, 844);
    await open(card);
    const before = await page.evaluate(async () => (await import('/src/story/store.ts')).storyStore()
      .save.money);
    await tap(/START/, 500);
    await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector(
      '#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
    await page.waitForTimeout(3000);
    const state = await page.evaluate(async () => ({ mode: window.__game.mode,
      money: (await import('/src/story/store.ts')).storyStore().save.money }));
    if (state.mode !== 'session') {
      console.log('START DID NOT RUN, the menu says:', (await page.evaluate(() =>
        document.querySelector('#menu')?.innerText ?? '')).replace(/\s+/g, ' ').slice(0, 200));
    }
    console.log('START', card, 'mode', state.mode, 'money', before, '->', state.money, 'fee',
      before - state.money);
  }
}
if (process.env.CARS) {
  // two cars: the one at home does not fit the event, the other does (CHANGE CAR lit); then a
  // season under way in the first car with the other at home (the car is locked)
  const { ROSTER } = await import('../../src/cars.ts');
  const wrong = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id)
    && !E.fitsEvent(circuit, row.id, stockLevels(row.id)))?.id;
  const two = (extra) => ({ ...first, ...extra, owned: [{ id: 'c1', carId: CAR, condition: 'good',
    levels: stockLevels(CAR) }, { id: 'c2', carId: wrong, condition: 'good',
    levels: stockLevels(wrong) }] });
  for (const [label, width, height] of [['390x844', 390, 844], ['844x390', 844, 390]]) {
    await freshPage(two({ pick: wrong }));
    await toEvents(width, height);
    await open('circuit');
    await record(TAG + '-lit-' + label);
    await tap(/CHANGE CAR/, 900);
    await record(TAG + '-carlist-' + label);
    await freshPage(two({ pick: wrong, events: { [circuit.id]: { season: 1, paid: true, dealt: 30,
      places: [2], pts: [12], best: [], bonus: false, rv: [8, 9, 10], top: 0, last: 0,
      carUid: 'c1' } } }));
    await page.setViewportSize({ width, height });
    await page.goto(`${server.url}/?touch=1${LINK}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await tap(/^STORY$/, 1000);
    await page.waitForFunction("document.querySelector('#menu')?.innerText.includes('START ROUND 2')",
      null, { timeout: 120000 });
    await page.waitForTimeout(1500);
    const text = await page.evaluate(() => document.querySelector('#menu').innerText);
    console.log('LOCKED', label, /CHANGE CAR|USE YOUR/.test(text) ? 'A CAR BUTTON IS SHOWN'
      : 'no car button', /COARSA/.test(text) ? 'shows the Coarsa' : 'DOES NOT SHOW THE COARSA');
    await record(TAG + '-locked-' + label);
    await tap(/MORE INFO/, 900);
    await record(TAG + '-locked-more-' + label, true);
  }
}
const GROUP = { trackday: 'TRACK DAY', grass: 'GRASS TRACK', stock: 'STOCK CARS',
  hill: 'HILL CLIMBS', rally: 'RALLIES', rx: 'RALLYCROSS', folk: 'FOLK RACE',
  circuit: 'CIRCUIT RACING', drift: 'PARKING · DRIFT' };
if (process.env.ALLEV) {
  // every event of the table yields the CARS words and, in MORE INFO's block, all five parts
  await freshPage();
  await toEvents(390, 844);
  const out = await page.evaluate(async () => {
    const { EVENTS, bracketWords, limitOf } = await import('/src/story/events.ts');
    const { addSpecBlock } = await import('/src/menu/clearmore.ts');
    const { STAT_NAMES } = await import('/src/carlevels.ts');
    const { storyStore } = await import('/src/story/store.ts');
    const car = storyStore().save.owned[0], bad = [];
    for (const event of EVENTS) {
      const box = document.createElement('div');
      addSpecBlock(box, event, car);
      const text = box.textContent;
      const missing = STAT_NAMES.filter((stat) => !text.includes(stat.toUpperCase() + ' '
        + car.levels[stat]));
      if (!bracketWords(event)) bad.push(event.id + ' no CARS words');
      if (missing.length) bad.push(event.id + ' lacks ' + missing.join('/'));
      if (event.roadCars && !text.includes('NEEDS')) bad.push(event.id + ' lacks NEEDS');
      // (a part the event limits by a number must not say NO LIMIT)
      const limit = limitOf(event);
      STAT_NAMES.forEach((stat, index) => {
        const from = text.indexOf(stat.toUpperCase() + ' ' + car.levels[stat]);
        const next = STAT_NAMES.map((each) => text.indexOf(each.toUpperCase() + ' ', from + 1))
          .filter((spot) => spot > from);
        const row = from < 0 ? '' : text.slice(from, next.length ? Math.min(...next) : undefined);
        if (limit && limit[stat] !== undefined && row.includes('NO LIMIT')) {
          bad.push(event.id + ' ' + stat + ' says NO LIMIT but limitOf gives ' + limit[stat]);
        }
        void index;
      });
    }
    return { count: EVENTS.length, bad };
  });
  console.log('ALLEV', out.count, 'events,', out.bad.length, 'problems', out.bad.slice(0, 12).join(' | '));
}
if (process.env.TYPES) {
  // one card and MORE INFO of each type, a car that suits it
  const { ROSTER } = await import('../../src/cars.ts');
  const kinds = ['circuit', 'rally', 'hill', 'rx', 'folk', 'stock', 'grass'];
  const picks = [...kinds.map((kind) => [kind, E.EVENTS.find((each) => each.kind === kind
    && each.venues.length)]), ['boost', E.EVENTS.find((each) => each.boost && each.venues.length)]];
  for (const [label, event] of picks) {
    if (!event) { console.log('NO EVENT FOR', label); continue; }
    const id = E.poolOf(event).find((model) => ROSTER.some((row) => row.id === model)
      && stockLevels(model)) ?? CAR;
    await freshPage({ ...first, rep: 3000, owned: [{ id: 'c1', carId: id, condition: 'good',
      levels: stockLevels(id) }] });
    await toEvents(390, 844);
    await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
      { hasText: GROUP[event.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
    await page.waitForTimeout(1200);
    await tap(new RegExp(event.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    console.log('TYPE', label, event.id, event.name, id);
    await record(TAG + '-type-' + label);
    await tap(/MORE INFO/, 900);
    await record(TAG + '-type-more-' + label, true);
  }
}
if (process.env.WALK) {
  // the Cheap Hatch card: MORE INFO, CHANGE CAR, UPGRADES and BACK, then START: the race runs
  const { ROSTER } = await import('../../src/cars.ts');
  const hatch = E.EVENTS.find((each) => /CHEAP HATCH/.test(each.name));
  const id = E.poolOf(hatch).find((model) => ROSTER.some((row) => row.id === model)
    && stockLevels(model));
  const other = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id) && row.id !== id
    && !E.fitsEvent(hatch, row.id, stockLevels(row.id)))?.id;
  await freshPage({ ...first, rep: 3000, money: 900000, pick: other, owned: [{ id: 'c1', carId: id,
    condition: 'good', levels: stockLevels(id) }, { id: 'c2', carId: other, condition: 'good',
    levels: stockLevels(other) }] });
  await toEvents(390, 844);
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm',
    { hasText: GROUP[hatch.kind] }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  await tap(new RegExp(hatch.name));
  const said = () => page.evaluate(() => document.querySelector('#menu')?.innerText ?? '');
  console.log('WALK card', hatch.name, id, 'wrong car at home', other,
    /TAKE YOUR|CHANGE CAR/.test(await said()) ? 'offers the right car' : 'NO OFFER');
  await record(TAG + '-walk-1-card');
  await tap(/MORE INFO/, 900);
  await record(TAG + '-walk-2-more', true);
  await tap(/LESS INFO/, 700);
  await tap(/CHANGE CAR/, 900);
  await record(TAG + '-walk-3-list');
  await page.locator('#menu button:visible', { hasText: /FITS/ }).first().evaluate((el) => el.click());
  await page.waitForTimeout(900);
  console.log('WALK after the pick', /✓|FITS/.test(await said()) || !/NOT FOR THIS/.test(await said())
    ? 'the card shows the picked car fits' : 'STILL RED');
  await tap(/UPGRADES/, 900);
  console.log('WALK upgrades screen', /UPGRADE/.test(await said()) ? 'open' : 'NOT OPEN');
  await record(TAG + '-walk-4-upgrades');
  await tap(/BACK TO THE CARD/, 900);
  console.log('WALK back on the card', /START ROUND 1/.test(await said()) ? 'yes' : 'NO');
  const before = await page.evaluate(async () => (await import('/src/story/store.ts')).storyStore()
    .save.money);
  await tap(/START ROUND 1/, 500);
  await page.waitForFunction(() => window.__game.mode === 'session' && !document.querySelector(
    '#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(3000);
  const state = await page.evaluate(async () => ({ mode: window.__game.mode,
    money: (await import('/src/story/store.ts')).storyStore().save.money }));
  console.log('WALK start', state.mode, 'fee', before - state.money);
  if (state.mode !== 'session') {
    console.log('WALK start did not run, the menu says:', (await said()).replace(/\s+/g, ' ')
      .slice(0, 300));
  }
}
if (process.env.SELL) {
  // selling the car a season is locked to. With ?onerun the Story opens on the between-rounds card
  // for a season under way: which buttons does it have? Without ?onerun the home and the Flogger
  // are open: sell then BACK, sell then yes.
  const { ROSTER } = await import('../../src/cars.ts');
  const wrong = ROSTER.find((row) => row.cls === 'road' && stockLevels(row.id) && row.id !== CAR
    && !E.fitsEvent(circuit, row.id, stockLevels(row.id)))?.id;
  const saved = (extra) => ({ ...first, ...extra, pick: CAR, events: { [circuit.id]: { season: 1,
    paid: true, dealt: 30, places: [2], pts: [12], best: [], bonus: false, rv: [8, 9, 10], top: 0,
    last: 0, carUid: 'c1' } }, owned: [{ id: 'c1', carId: CAR, condition: 'good',
    levels: stockLevels(CAR) }, { id: 'c2', carId: wrong, condition: 'good',
    levels: stockLevels(wrong) }] });
  const read = () => page.evaluate(async (id) => {
    const save = (await import('/src/story/store.ts')).storyStore().save;
    const record = save.events[id];
    return { cars: save.owned.length, money: save.money, places: record?.places.length,
      season: record?.season };
  }, circuit.id);
  // (1) with ?onerun: the buttons of the screen Story opens on
  await freshPage(saved({}));
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
  await page.waitForTimeout(2500);
  await tap(/^STORY$/, 1500);
  const buttons = await page.evaluate(() => [...document.querySelectorAll('#menu button')]
    .filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ').trim()));
  console.log('SELL with ?onerun, a season under way: the buttons are', JSON.stringify(buttons));
  // (2) without ?onerun: the home, BUY CARS, SELL YOUR CAR
  const open = LINK.replace('&onerun=1', '');
  for (const [label, width, height] of [['390x844', 390, 844], ['844x390', 844, 390]]) {
    await freshPage(saved({}));
    await page.setViewportSize({ width, height });
    await page.goto(`${server.url}/?touch=1${open}`);
    await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
    await page.waitForTimeout(2500);
    await tap(/^STORY$/, 1500);
    await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 120000 });
    await tap(/BUY CARS|BUY & SELL/, 1200);
    await tap(/SELL YOUR CAR/, 1000);
    const before = await read();
    await tap(/COARSA/, 800);
    await tap(/SELL FOR/, 900);
    await page.screenshot({ path: OUT + '/' + TAG + '-sellask-' + label + '.png' });
    console.log('SELL question', label, (await page.evaluate(() => document.querySelector('#menu')
      .innerText)).replace(/\s+/g, ' ').slice(0, 160));
    await tap(/^BACK$/, 800);
    const kept = await read();
    console.log('SELL then BACK', JSON.stringify(before) === JSON.stringify(kept) ? 'nothing moved'
      : 'CHANGED ' + JSON.stringify([before, kept]));
    await tap(/SELL FOR/, 900);
    await tap(/SELL IT/, 1500);
    const after = await read();
    console.log('SELL then yes', JSON.stringify(before), '->', JSON.stringify(after));
  }
}
if (process.env.ENDS) {
  // an offer ends while its card is open: the clock jumps a day, the card must say so (or show the
  // fresh offer), and START must not start the old one
  for (const card of ['street', 'hw']) {
    await freshPage();
    await toEvents(390, 844);
    await open(card);
    await page.evaluate(() => { const real = Date.now; Date.now = () => real() + 86400000 * 2; });
    await page.waitForTimeout(3500);
    const text = await page.evaluate(() => document.querySelector('#menu')?.innerText ?? '');
    console.log('ENDS', card, /OFFER ENDED/.test(text) ? 'OFFER ENDED shown'
      : 'redrawn: ' + text.replace(/\s+/g, ' ').slice(0, 90));
    await page.screenshot({ path: OUT + '/' + TAG + '-ends-' + card + '.png' });
  }
}
console.log(errors.length ? 'ERRORS ' + errors.length : 'NO PAGE ERRORS');
await browser.close();
server.stop();
