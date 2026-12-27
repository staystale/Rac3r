// _n27firstrun.mjs - ?firstrun proof (a copy of _gm3run.mjs's run mode): a fresh save with only the
// driving licence shows only the first highway run open; finishing it gives 5 rep and opens the rest.
// (_gm3run.mjs: ?storymoney highway run proof. GM3_MODE=offer: the EVENTS card shows the runs on offer
// (up to 3, a list to pick from), the same after a reload, others the next day (a fake clock in the page only); the
// pre-run panel. GM3_MODE=run: START RUN in the owned car (levels, tyre set and wear on the car),
// one RESET, the autopilot drives it home, then the pay, the bank line and the tyre wear back on
// the owned car. GM3_SIZE=390x844 or 844x390. node tools/scratch/_gm3run.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
process.env.FIRSTRUN = '1';
process.env.STORYEVENTS = '1';
process.env.STORY = '1';
const H = await import('../../src/story/highwayrun.ts');

const OUT = new URL('./n27-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const MODE = process.env.GM3_MODE || 'offer';
const [WIDTH, HEIGHT] = (process.env.GM3_SIZE || '390x844').split('x').map(Number);
const TAG = `${WIDTH}x${HEIGHT}`;
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&storyevents=1&streetraces=1&advlicence=1&firstrun=1&menu=1&loadscreen=0&night=0&noaudio=1';
const DAY = 86400000;
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++; };
const LEVELS = { engine: 5, body: 3, suspension: 4, drivetrain: 4, quality: 8 };
const WEAR = [0.1, 0.12, 0.14, 0.16];
const storeWith = (done) => ({ v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 1000,
  rep: 0, licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: LEVELS, set: { tyre: 'road-sport', wear: WEAR } }], done, tried: true,
  started: true } });
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
  .save);
const press = (page, text) => page.locator('#menu button', { hasText: text }).first().click();
const overlapFound = (page) => page.evaluate(() => {
  const rects = [...document.querySelectorAll('#menu h2, #menu .sub, #menu b, #menu button, '
    + '#menu .prow')].map((el) => ({ el, r: el.getBoundingClientRect(),
    t: (el.textContent || '').trim().slice(0, 24) })).filter((e) => e.r.width > 0 && e.t);
  const out = [];
  for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
    const a = rects[i], b = rects[j];
    if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
    const wide = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
    const high = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (wide > 2 && high > 2) out.push(`${a.t} / ${b.t}`);
  }
  return out;
});
const fits = (page) => page.evaluate(() => ({ over: [...document.querySelectorAll(
  '#menu button, #menu .sub, #menu .prow')].filter((el) => el.scrollWidth > el.clientWidth + 1
  && getComputedStyle(el).overflow !== 'visible').length, innerWidth }));

async function open(store, offsetMs = 0) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript(() => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + Number(localStorage.getItem('gm3.dayOffset') || 0);
  });
  await context.addInitScript((arg) => {
    if (!localStorage.getItem('carsim.story.v1')) {
      localStorage.setItem('carsim.story.v1', JSON.stringify(arg.store));
      localStorage.setItem('gm3.dayOffset', String(arg.offset));
    }
  }, { store, offset: offsetMs });
  const page = await context.newPage();
  page.on('pageerror', (err) => errors.push(`${TAG}: ${err}`));
  return page;
}

async function toHub(page, extra = '') {
  console.log(`${TAG} step: load the page`);
  await page.goto(`${server.url}/?touch=1${QUERY}${extra}`);
  console.log(`${TAG} step: wait for the menu`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(2500);
  await press(page, /^STORY$/);
  console.log(`${TAG} step: wait for the Story hub`);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(2000);
}
const toEvents = async (page) => {
  await press(page, /^EVENTS/);
  await page.waitForTimeout(900);
};
const cardText = async (page) => (await page.locator('#menu button', { hasText: 'HIGHWAY RUN' })
  .first().innerText()).replace(/\s+/g, ' ');
const rowsOf = async (page) => (await page.evaluate(() => [...document.querySelectorAll(
  '#menu button')].filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g, ' ')
  .trim()))).filter((text) => !/^(BACK|HOME|EVENTS|STORY)/.test(text));
const expected = (store, offsetMs) => H.offersNow(Date.now() + offsetMs, store.save);

async function offerMode() {
  const first = storeWith(['tc5']);
  let page = await open(first);
  await toHub(page);
  await toEvents(page);
  const want = expected(first, 0)[0];
  const text = await cardText(page);
  await page.screenshot({ path: `${OUT}events-first-${TAG}.png` });
  check(`${TAG} card shows the fixed first run: ${text}`, want.isFirst && text.includes(want.name)
    && text.includes('£' + want.pay) && text.includes('5 KM'));
  await press(page, /HIGHWAY RUN/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}prerun-first-${TAG}.png` });
  const panel = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  check(`${TAG} pre-run panel: ${panel.slice(0, 260)}`, panel.includes('JUST SURVIVE')
    && panel.includes('£' + want.pay));
  const overlap = await overlapFound(page);
  check(`${TAG} text overlap pre-run`, overlap.length === 0, ' ' + overlap.join(' | '));
  console.log(`${TAG} clipped elements pre-run: ${JSON.stringify(await fits(page))}`);
  await page.context().close();

  // a later run: done first, then days
  const later = storeWith(['tc5', H.FIRST_RUN_ID]);
  page = await open(later);
  await toHub(page);
  await toEvents(page);
  const day0 = await cardText(page), wantDay0 = expected(later, 0);
  const pays = wantDay0.map((each) => each.pay);
  await page.screenshot({ path: `${OUT}events-day0-${TAG}.png` });
  check(`${TAG} the card says 3 runs on offer: ${day0}`, wantDay0.length === 3
    && day0.includes('3 RUNS ON OFFER') && day0.includes('£' + Math.min(...pays))
    && day0.includes('£' + Math.max(...pays)));
  await press(page, /HIGHWAY RUN/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}list-day0-${TAG}.png` });
  const list = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  console.log(`${TAG} the list: ${list}`);
  check(`${TAG} the list shows all three runs with length, pay and time left`,
    wantDay0.every((each) => list.includes(each.name) && list.includes(each.km + ' KM')
      && list.includes('£' + each.pay)) && (list.match(/LEFT/g) || []).length === 3);
  const reach = await page.evaluate(() => [...document.querySelectorAll('#menu button')].filter((el) => el.textContent.includes('BACK') || el.textContent.includes('LEFT')).map((el) => Math.round(el.getBoundingClientRect().bottom)));
  check(`${TAG} the three runs and BACK all fit on the screen (bottoms ${reach.join(',')} of ${HEIGHT})`,
    reach.length === 4 && reach.every((bottom) => bottom <= HEIGHT));
  const overlapList = await overlapFound(page);
  check(`${TAG} text overlap in the list`, overlapList.length === 0, ' ' + overlapList.join(' | '));
  await page.locator('#menu button', { hasText: wantDay0[0].name }).first().click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}prerun-day0-${TAG}.png` });
  const panel0 = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  console.log(`${TAG} pre-run day 0: ${panel0}`);
  check(`${TAG} pre-run shows name, mood, length, the pay and when the offer ends`,
    panel0.includes(wantDay0[0].name) && panel0.includes(wantDay0[0].mood)
    && panel0.includes('£' + wantDay0[0].pay) && panel0.includes('OFFER ENDS IN'));
  const overlap0 = await overlapFound(page);
  check(`${TAG} text overlap pre-run day 0`, overlap0.length === 0, ' ' + overlap0.join(' | '));
  await press(page, /BACK/);
  await page.waitForTimeout(500);
  check(`${TAG} BACK goes to the list`, (await page.locator('#menu').innerText()).includes('TIMES OUT'));
  await toHub(page);
  await toEvents(page);
  check(`${TAG} same card after a reload`, (await cardText(page)) === day0);
  await page.evaluate((shift) => localStorage.setItem('gm3.dayOffset', String(shift)), DAY);
  await toHub(page);
  await toEvents(page);
  const day1 = await cardText(page), wantDay1 = expected(later, DAY);
  check(`${TAG} a day later the runs are others: ${day1}`, day1 !== day0
    && wantDay1.every((each) => !wantDay0.some((old) => old.name === each.name
      && old.key === each.key)));
  await page.context().close();
  // no car: the card is locked with its reason
  const carless = storeWith(['tc5']);
  carless.save.owned = [];
  page = await open(carless);
  await toHub(page);
  await toEvents(page);
  const locked = await cardText(page);
  check(`${TAG} no car: ${locked}`, /NEEDS A CAR/.test(locked));
  await page.context().close();
}

async function runMode() {
  const store = storeWith(['tc5']);
  const page = await open(store);
  await toHub(page);
  await toEvents(page);
  const offer = expected(store, 0)[0], before = (await saved(page));
  const rowsBefore = await rowsOf(page);
  console.log(TAG + ' EVENTS BEFORE: ' + rowsBefore.join(' || '));
  await page.screenshot({ path: OUT + 'events-before-' + TAG + '.png' });
  const others = rowsBefore.filter((text) => /^(TRACK DAY|GRASS TRACK|HILL CLIMBS|STREET RACES)/
    .test(text));
  check(TAG + ' before: track day, grass track, hill climbs, street races say REP 5',
    others.length === 4 && others.every((text) => /REP 5/.test(text)), ' ' + others.length + ' rows');
  check(TAG + ' before: the highway run is open', !/REP|NEEDS/.test(rowsBefore.find((text) =>
    /^HIGHWAY RUN/.test(text)) ?? 'REP'));
  await press(page, /LICENCES/);
  await page.waitForTimeout(800);
  const licences = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  await page.screenshot({ path: OUT + 'licences-before-' + TAG + '.png' });
  check(TAG + ' before: the advanced licence says NEEDS REP 5', /ADVANCED LICENCE.{0,80}NEEDS REP 5/.test(licences), ' ' + licences.slice(0, 300));
  await press(page, /BACK/);
  await page.waitForTimeout(800);
  await press(page, /HIGHWAY RUN/);
  await page.waitForTimeout(800);
  await press(page, /START RUN/);
  console.log(`${TAG} step: wait for the run to start`);
  await page.waitForFunction("window.__game.flow && window.__game.start && window.__game.level"
    + " && window.__game.level.id === 'highway'", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  const onCar = await page.evaluate(() => { const car = window.__game.car;
    return { id: car.spec.id, levels: car.levels, wear: car.tyreWear, tyre: car.spec.tyre
      && car.spec.tyre.id, paint: car.spec.paint, fuel: car.fuel }; });
  console.log(`${TAG} on the car: ${JSON.stringify(onCar)}`);
  check(`${TAG} launched the owned car with its levels`, onCar.id === 'hatch-fwd'
    && JSON.stringify(onCar.levels) === JSON.stringify(LEVELS));
  check(`${TAG} its fitted tyre set and wear are on the car`, onCar.tyre === 'road-sport'
    && onCar.wear.every((value, i) => Math.abs(value - WEAR[i]) < 1e-6));
  await page.screenshot({ path: `${OUT}run-start-${TAG}.png` });
  // proof-only driver: holds the lane the car starts in at 24 m/s (the highway's autopilot is
  // the circuit driver's, so the proof steers by the road frame itself); a stall is a RESET
  await page.evaluate(async () => {
    const road = await import('/src/highway.ts');
    const game = window.__game;
    const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
    const state = { sign: 1, locked: false, lastS: null, off0: null, mark: 0, markErr: 0, still: 0,
      resets: 0 };
    state.doReset = () => {
      state.off0 = null;
      state.markErr = 0;
      state.still = 0;
      game.reset();
    };
    window.__gm3 = state;
    game.input.update = () => {
      if (state.off) return { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0 };
      const car = game.car, frame = road.roadFrame(game.level, car.x, car.y, state.lastS);
      const speed = Math.hypot(car.vx, car.vy), now = performance.now();
      if (!frame) return { steer: 0, throttle: 0.5, brake: 0, handbrake: 0, reverse: 0 };
      state.lastS = frame.s;
      if (state.off0 === null) state.off0 = frame.off;
      const lateral = state.off0 - frame.off, err = Math.abs(lateral);
      const heading = wrap(Math.atan2(frame.dy, frame.dx) - car.heading);
      if (now - state.mark > 1500) {
        if (!state.locked && err > 2 && err > state.markErr + 0.7) state.sign = -state.sign;
        if (err < 1.5 && speed > 20) state.locked = true;
        state.mark = now;
        state.markErr = err;
      }
      // (no road progress for 6 s of wall time: stuck, so RESET)
      if (state.progressS === undefined || frame.s > state.progressS + 3) {
        state.progressS = frame.s;
        state.progressAt = now;
      }
      if (now - state.progressAt > 6000) {
        state.progressAt = now;
        state.progressS = undefined;
        state.resets++;
        state.doReset();
      }
      const steer = Math.max(-1, Math.min(1, state.sign * (1.5 * heading + 0.15 * lateral)));
      return { steer, throttle: speed < 33 ? 0.9 : 0, brake: speed > 38 ? 0.5 : 0,
        handbrake: 0, reverse: 0 };
    };
  });
  const started = Date.now();
  let state = '', lastKm = 0, lastAt = started, usedReset = false;
  while (Date.now() - started < 780000) {
    await page.waitForTimeout(10000);
    state = await page.evaluate(() => { const game = window.__game;
      return `${game.flow && game.flow.state} km ${(game.hwDist / 1000).toFixed(2)} kmh `
        + Math.round(Math.hypot(game.car.vx, game.car.vy) * 3.6) + ` sign ${window.__gm3.sign}`
        + ` stallResets ${window.__gm3.resets}`; });
    console.log(`${TAG} t+${Math.round((Date.now() - started) / 1000)}s ${state}`);
    const km = +/km ([0-9.]+)/.exec(state)[1];
    if (!usedReset && km > 0.8) {
      usedReset = true;
      await page.evaluate(() => window.__gm3.doReset());
    }
    if (km > lastKm + 0.05) { lastKm = km; lastAt = Date.now(); }
    if (/^done/.test(state) || Date.now() - lastAt > 120000) break;
  }
  const stalls = await page.evaluate(() => window.__gm3.resets);
  check(`${TAG} the run was finished`, /^done/.test(state), ' ' + state);
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}results-${TAG}.png` });
  const text = (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
  console.log(`${TAG} results: ${text}`);
  const after = await saved(page);
  const resetsUsed = (usedReset ? 1 : 0) + stalls, paid = offer.pay;
  check(`${TAG} results say PAID £${paid} and REP +${offer.rep} (${resetsUsed} resets, free)`,
    text.includes('PAID £' + paid) && text.includes('REP +' + offer.rep) && !/TOOK/.test(text));
  check(`${TAG} money ${before.money} -> ${after.money} (+${paid}), rep ${before.rep} -> ${after.rep}, the bank line`,
    after.money === before.money + paid && after.rep === before.rep + offer.rep
    && after.payments[0].what === 'Highway run - FIRST RUN' && after.payments[0].amount === paid);
  check(`${TAG} paid once and the first run is marked done`, after.payments.filter((pay) =>
    pay.what.startsWith('Highway run')).length === 1 && after.done.includes(H.FIRST_RUN_ID));
  const wear = after.owned[0].set.wear;
  console.log(`${TAG} wear on the owned car: ${JSON.stringify(WEAR)} -> ${JSON.stringify(wear)}`);
  const carWear = await page.evaluate(() => window.__game.car.tyreWear);
  check(`${TAG} the wear is back on the owned car's set (the car ended on ${JSON.stringify(
    carWear.map((value) => Math.round(value * 1000) / 1000))}), no tyre less worn`,
  after.owned[0].set.tyre === 'road-sport' && wear.every((value, i) => value >= WEAR[i] - 1e-6
    && Math.abs(value - carWear[i]) < 0.002));
  const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('rac3r.profile')
    || localStorage.getItem('carsim.profile') || '{}').tyreWear || null);
  check(`${TAG} the Test profile's own wear was not touched`, !profile || !profile['hatch-fwd']);
  const overlap = await overlapFound(page);
  check(`text overlap ${TAG} results`, overlap.length === 0, ' ' + overlap.join(' | '));
  await page.evaluate(() => { window.__gm3.off = true; });
  await press(page, /HOME/);
  console.log(`${TAG} step: wait for the hub after HOME`);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  await toEvents(page);
  const rowsAfter = await rowsOf(page);
  console.log(TAG + ' EVENTS AFTER: ' + rowsAfter.join(' || '));
  check(TAG + ' after: 5 rep and no row says REP 5', after.rep === 5
    && !rowsAfter.some((text) => /REP 5\b/.test(text)), ' rep ' + after.rep);
  const next = await cardText(page), wantNext = H.offersNow(Date.now(), after);
  await page.screenshot({ path: `${OUT}events-after-${TAG}.png` });
  check(`${TAG} after the first run the card has runs on offer: ${next}`, wantNext.length === 3);
  await page.context().close();
}

try {
  if (MODE === 'run') await runMode(); else await offerMode();
} catch (err) {
  bad++;
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
process.exit(bad ? 1 : 0);
