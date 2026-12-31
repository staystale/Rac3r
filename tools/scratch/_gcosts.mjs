// _gcosts.mjs - ?storycosts proof in the real game (a Story highway run, driven by a proof-only
// steering loop). GC_MODE=accept: damage injected before a RESET and at the end, cameras passed,
// the results screen, ACCEPT, the save and the bank lines. retry: the same, RETRY, nothing moved.
// busted: a bust off the road: the run ends unpaid, no RETRY, ACCEPT. cantpay: too little money:
// ACCEPT locks the car, EVENTS says CAR DAMAGED, the garage shows DAMAGED and REPAIR. quit:
// leaving from the pause menu is free (no results, nothing moved). loan:
// the same, then BARCLUNKS from the results takes a loan and ACCEPT pays. GC_SIZE=390x844 or
// 844x390. node tools/scratch/_gcosts.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import * as K from '../../src/story/repairbill.ts';
import * as H from '../../src/story/highwayrun.ts';

const OUT = new URL('./gcosts-shots/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const MODE = process.env.GC_MODE || 'accept';
const [WIDTH, HEIGHT] = (process.env.GC_SIZE || '390x844').split('x').map(Number);
const TAG = `${MODE}-${WIDTH}x${HEIGHT}` + (process.env.GC_REP ? '-rep' + process.env.GC_REP : '');
const QUERY = '&story=1&storyhub=1&storybank=1&storymoney=1&storycosts=1&menu=1'
  + '&loadscreen=0&night=0&noaudio=1' + (MODE === 'busted' ? '&police=1' : '')
  + (MODE === 'street' || MODE === 'outside' ? '&streetraces=1' : '')
  + (process.env.GC_RAMP ? '&careerramp=1' : '');
const LEVELS = { engine: 6, body: 4, suspension: 4, drivetrain: 4, quality: 8 };
const MONEY = Number(process.env.GC_MONEY) || (MODE === 'cantpay' || MODE === 'loan' ? 40 : 6000);
const REP = Number(process.env.GC_REP || 20);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
let panelSeen = '';
let bad = 0;
const check = (name, ok, extra = '') => {
  console.log((ok ? 'ok   ' : 'FAIL ') + name + extra);
  if (!ok) bad++;
};
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: MONEY, rep: REP,
  licences: ['driving'], owned: [{ id: 'c1', carId: 'hatch-fwd', condition: 'good',
    levels: LEVELS }, { id: 'c2', carId: 'hatch-rwd', condition: 'good',
    levels: { engine: 3, body: 3, suspension: 3, drivetrain: 3, quality: 3 } }], done: ['tc5'], tried: true, started: true } };
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1'))
  .save);
const press = (page, text) => page.locator('#menu button', { hasText: text }).first().click();
const menuText = async (page) => (await page.locator('#menu').innerText()).replace(/\s+/g, ' ');
const shot = (page, name) => page.screenshot({ path: `${OUT}${name}-${TAG}.png` });

async function open() {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    if (!localStorage.getItem('carsim.story.v1')) localStorage.setItem('carsim.story.v1',
      JSON.stringify(arg));
  }, store);
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    const first = String(err.stack || err).split('\n').slice(0, 4).join(' / ');
    if (!errors.includes(first)) errors.push(first);
  });
  return page;
}

async function toHub(page) {
  await page.goto(`${server.url}/?touch=1${QUERY}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(2500);
  await press(page, /^STORY$/);
  await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub' "
    + "&& document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(2000);
}

/** Starts the day's run from EVENTS and installs the proof driver (target speed in m/s). */
async function startRun(page, metresPerSecond) {
  await press(page, /^EVENTS/);
  await page.waitForTimeout(900);
  if (MODE === 'street') {
    await press(page, /STREET RACES/);
    await page.waitForTimeout(800);
    await shot(page, 'offers');
    console.log(`${TAG} offers: ${await menuText(page)}`);
    // (the enterable offer with the fewest rivals: a short field keeps the proof run short)
    const open = page.locator('#menu button:not(.is-locked)', { hasText: /RIVALS/ });
    const texts = await open.allInnerTexts();
    const counts = texts.map((text) => Number((/([0-9]+) RIVALS/.exec(text) || [])[1] || 99));
    await open.nth(counts.indexOf(Math.min(...counts))).click();
    await page.waitForTimeout(800);
    await shot(page, 'prerun');
    if (process.env.GC_MENUS) {
      await browser.close();
      process.exit(0);
    }
    panelSeen = await menuText(page);
    console.log(`${TAG} panel: ${panelSeen}`);
    await press(page, /START RACE/);
  } else {
    await press(page, /HIGHWAY RUN/);
    await page.waitForTimeout(800);
    await shot(page, 'prerun');
    await press(page, /START RUN/);
  }
  await page.waitForFunction("window.__game.flow && window.__game.start && window.__game.level"
    + " && window.__game.level.id === 'highway'", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.evaluate(async (target) => {
    const road = await import('/src/highway.ts');
    const game = window.__game;
    const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
    const state = { sign: 1, locked: false, lastS: null, off0: null, mark: 0, markErr: 0,
      resets: 0, stop: false, off: false };
    window.__gc = state;
    game.input.update = () => {
      if (state.stop) return { steer: 0, throttle: 0, brake: 0, handbrake: 1, reverse: 0 };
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
      if (state.progressS === undefined || frame.s > state.progressS + 3) {
        state.progressS = frame.s;
        state.progressAt = now;
      }
      if (now - state.progressAt > 6000) {
        state.progressAt = now;
        state.progressS = undefined;
        state.resets++;
        state.off0 = null;
        game.reset();
      }
      const steer = Math.max(-1, Math.min(1, state.sign * (1.5 * heading + 0.15 * lateral)));
      return { steer, throttle: speed < target ? 0.8 : 0, brake: speed > target + 3 ? 0.5 : 0,
        handbrake: 0, reverse: 0 };
    };
  }, metresPerSecond);
}

const HURT_A = { dmg: [0.5, 0.4, 0.3, 0.2], engPowerK: 0.7, wheelOff: [false, false, false, false] };
const HURT_B = { dmg: [0.3, 0.3, 0.3, 0.3], engPowerK: 1, wheelOff: [true, false, false, false] };
const hurtNow = (page, hurt) => page.evaluate((arg) => {
  Object.assign(window.__game.car, arg);
}, hurt);
const hurtAndReset = (page, hurt) => page.evaluate((arg) => {
  Object.assign(window.__game.car, arg);
  window.__game.reset();
}, hurt);
const kmNow = (page) => page.evaluate(() => window.__game.hwDist / 1000);

/** Drives to the end: damage A then a RESET at 0.8 km, damage B at 4 km; waits for done. */
async function driveHome(page) {
  const started = Date.now();
  let usedReset = false, marked = false;
  while (Date.now() - started < 780000) {
    await page.waitForTimeout(2000);
    const km = await kmNow(page);
    if (!usedReset && km > 0.8) {
      usedReset = true;
      await hurtAndReset(page, HURT_A);
    }
    if (!marked && km > 4) {
      marked = true;
      await hurtNow(page, HURT_B);
    }
    if (Math.round((Date.now() - started) / 2000) % 15 === 0) console.log(`${TAG} t+${Math.round((Date.now() - started) / 1000)}s km ${km.toFixed(2)}`);
    if (await page.evaluate(() => window.__game.flow.state) === 'done') return true;
  }
  return false;
}

const money = (text, label) => {
  const found = new RegExp(label + ' [-+]?£([0-9,]+)').exec(text);
  return found ? Number(found[1].replace(/,/g, '')) : null;
};

async function finishAndResults(page) {
  const done = await driveHome(page);
  check(`${TAG} the run was finished`, done);
  await page.waitForTimeout(3500);
  await shot(page, 'results');
  const text = await menuText(page);
  console.log(`${TAG} results: ${text}`);
  return text;
}

// the body wear alone is kept by the car's physics: the least the two states can cost
const expectedBill = () => {
  const cost = (hurt) => K.repairCost('hatch-fwd', LEVELS, K.hurtOf({ dmg: hurt.dmg }));
  return cost(HURT_A) + cost(HURT_B);
};

async function accept() {
  const page = await open();
  await toHub(page);
  const before = await saved(page);
  await startRun(page, Number(process.env.GC_SPEED || 33));
  const text = await finishAndResults(page);
  const bill = money(text, 'REPAIRS'), camera = await page.evaluate(() => window.__game.camFines
    || 0);
  const fines = [...text.matchAll(/FINE · SPEED CAMERA [0-9]+ MPH -£([0-9,]+)/g)].reduce((sum, hit) =>
    sum + Number(hit[1].replace(/,/g, '')), 0);
  check(`${TAG} REPAIRS £${bill} covers both damage states (expected at least `
    + `£${expectedBill()})`, bill !== null && bill >= expectedBill());
  check(`${TAG} FINES listed £${fines} match the cards (camera total £${camera})`,
    fines === camera);
  check(`${TAG} nothing moved before ACCEPT`, (await saved(page)).money === before.money);
  const pay = money(text, 'PAID');
  const total = Number(text.match(/TOTAL (-?)£([0-9,]+)/)?.slice(1).join('').replace(/,/g, ''));
  const allFines = [...text.matchAll(/FINE · [A-Z0-9 ]+ -£([0-9,]+)/g)].reduce((sum, hit) =>
    sum + Number(hit[1].replace(/,/g, '')), 0);
  check(`${TAG} PAID £${pay} - repairs - every fine = total £${total}`,
    total === pay - bill - allFines);
  if (MODE === 'retry') return retry(page, before);
  await press(page, /^ACCEPT/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  const now = await saved(page);
  check(`${TAG} ACCEPT moved the money to £${now.money}`, now.money === after);
  check(`${TAG} bank lines: ${now.payments.slice(0, 4).map((line) => line.what + ' '
    + line.amount).join(' | ')}`, now.payments.some((line) => line.what === 'Repairs'
    && line.amount === -bill) && !now.owned[0].owed);
  await page.context().close();
}

async function retry(page, before) {
  await press(page, /^RETRY/);
  await page.waitForTimeout(6000);
  const now = await saved(page);
  check(`${TAG} RETRY: money £${now.money}, rep ${now.rep}, no payment lines, run restarted`,
    now.money === before.money && now.rep === before.rep
    && (now.payments ?? []).length === 0 && !now.owned[0].owed
    && await page.evaluate(() => window.__game.flow.state) !== 'done');
  await shot(page, 'after-retry');
  await page.context().close();
}

async function quit() {
  const page = await open();
  await toHub(page);
  const before = await saved(page);
  await startRun(page, 24);
  await page.waitForFunction('window.__game.hwDist > 400', null, { timeout: 300000 });
  await hurtAndReset(page, HURT_A);
  await hurtNow(page, HURT_B);
  await page.evaluate(async () => (await import('/src/game/menuflow.ts')).openPause());
  await page.waitForTimeout(1500);
  await shot(page, 'pause');
  await press(page, /^HOME/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  await shot(page, 'home-after-quit');
  const text = await menuText(page);
  const now = await saved(page);
  check(`${TAG} HOME from the pause menu: straight to the hub, no results screen`,
    !/ACCEPT|REPAIRS|RETRY/.test(text));
  check(`${TAG} nothing moved: money £${now.money}, rep ${now.rep}, no payments, nothing owed`,
    now.money === before.money && now.rep === before.rep && (now.payments ?? []).length === 0
    && !now.owned[0].owed);
  await page.context().close();
}

async function busted() {
  const page = await open();
  await toHub(page);
  const before = await saved(page);
  await startRun(page, 24);
  await page.evaluate(() => {
    window.__holder = setInterval(() => {
      const game = window.__game, orders = game.traffic.police();
      const heat = orders.heats.get(game.car);
      if (!heat || game.flow.state === 'done') return;
      heat.stars = Math.max(heat.stars, 2);
      heat.escapeT = 0;
    }, 50);
  });
  for (let waited = 0; waited < 160; waited++) {
    const close = await page.evaluate(() => {
      const game = window.__game, car = game.car;
      return game.traffic.list.some((slot) => !slot.parked && slot.police?.mode === 'chase'
        && Math.hypot(slot.car.x - car.x, slot.car.y - car.y) < 40);
    });
    if (close) break;
    await page.waitForTimeout(500);
  }
  await page.evaluate(() => {
    const game = window.__game, car = game.car, here = game.level._hw.q;
    const out = game.level._hw.geo.hw + 12;
    window.__gc.stop = true;
    car.x += here.dy * (out + here.off);
    car.y -= here.dx * (out + here.off);
    car.heading = Math.atan2(here.dy, here.dx);
    car.vx = car.vy = car.yawRate = 0;
  });
  await hurtNow(page, HURT_A);
  await page.waitForFunction("window.__game.flow.state === 'done'", null, { timeout: 120000 });
  await page.waitForTimeout(4500);
  await shot(page, 'results');
  const text = await menuText(page);
  console.log(`${TAG} results: ${text}`);
  check(`${TAG} BUSTED results: unpaid, fine, REP -6, no RETRY`, /BUSTED/.test(text)
    && /PAID £0/.test(text) && /FINE · BUSTED 2 STARS -£1,000/.test(text)
    && /REP -6/.test(text) && !/RETRY/.test(text) && /ACCEPT/.test(text));
  check(`${TAG} nothing moved before ACCEPT`, (await saved(page)).money === before.money);
  await press(page, /^ACCEPT/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  const now = await saved(page);
  check(`${TAG} money £${before.money} -> £${now.money}, rep ${before.rep} -> ${now.rep}, the `
    + 'run is not used up', now.money <= before.money - 1000 && now.rep === before.rep - 6
    && !now.hw);
  await page.context().close();
}

async function cantPay() {
  const page = await open();
  await toHub(page);
  await startRun(page, 24);
  const text = await finishAndResults(page);
  check(`${TAG} cannot pay: the lock is said, BARCLUNKS is offered`, /CANNOT PAY/.test(text)
    && /STAYS LOCKED/.test(text) && /ACCEPT ▶/.test(text) && /BARCLUNKS/.test(text));
  if (MODE === 'loan') return loan(page);
  await press(page, /^ACCEPT/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(1500);
  const now = await saved(page);
  check(`${TAG} the car owes £${now.owned[0].owed}, money kept £${now.money}, the other car free`,
    now.owned[0].owed > 0 && now.owned[0].hurt.length === 4 && now.money >= MONEY
    && !now.owned[1].owed);
  await press(page, /^GARAGE/);
  await page.waitForTimeout(1500);
  await shot(page, 'garage-locked');
  const garage = await menuText(page);
  check(`${TAG} garage shows DAMAGED with the sum and a greyed REPAIR`, /DAMAGED · OWES/.test(garage)
    && /REPAIR £/.test(garage) && await page.locator('#menu button.is-locked', { hasText: /^REPAIR/ })
      .count() === 1);
  await press(page, /BACK/);
  await page.waitForTimeout(1200);
  await press(page, /^EVENTS/);
  await page.waitForTimeout(900);
  await shot(page, 'events-locked');
  check(`${TAG} EVENTS says CAR DAMAGED`, /CAR DAMAGED/.test(await menuText(page)));
  await page.context().close();
  await repairIt(now.owned[0].owed);
}

/** The locked car in a fresh page with money: the garage REPAIR pays and unlocks it. */
async function repairIt(owed) {
  store.save.money = owed + 500;
  store.save.owned[0].owed = owed;
  store.save.owned[0].hurt = [1, 0.5, 0, 0];
  const page = await open();
  await toHub(page);
  await press(page, /^GARAGE/);
  await page.waitForTimeout(1500);
  await shot(page, 'garage-repair-ready');
  await press(page, /^REPAIR/);
  await page.waitForTimeout(1500);
  const now = await saved(page);
  await shot(page, 'garage-repaired');
  check(`${TAG} REPAIR paid £${owed}: money £${now.money}, car unlocked, bank line`,
    now.money === 500 && !now.owned[0].owed && now.payments[0].what === 'Repairs - outstanding'
    && !/DAMAGED · OWES/.test(await menuText(page)));
  await page.context().close();
}

async function loan(page) {
  await press(page, /BARCLUNKS/);
  await page.waitForTimeout(800);
  await press(page, /LOANS/);
  await page.waitForTimeout(800);
  await press(page, /SHORT/);
  await page.waitForTimeout(800);
  await press(page, /TAKE THE LOAN/);
  await page.waitForTimeout(800);
  await press(page, /HOME/);
  await page.waitForTimeout(1500);
  await shot(page, 'results-after-loan');
  const text = await menuText(page);
  check(`${TAG} back on the results with the loan taken: it can be paid now`,
    !/CANNOT PAY/.test(text) && /TOTAL/.test(text));
  await press(page, /^ACCEPT/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  const now = await saved(page);
  check(`${TAG} paid out of the loan: owes nothing, money £${now.money}`,
    !now.owned[0].owed && now.money >= 0);
  await page.context().close();
}

/** A street race: the fee, the place, the pay by the ladder, the rep, the offer used up. */
async function street() {
  const page = await open();
  await toHub(page);
  const before = await saved(page);
  await startRun(page, Number(process.env.GC_SPEED || 40));
  // (proof only: the rivals' places are forced, so the ladder is read at a known place - the first
  // GC_PLACE-1 rivals are kept just ahead of you, the rest 300 m behind)
  await page.evaluate(async (place) => {
    const road = await import('/src/highway.ts');
    const game = window.__game;
    window.__force = setInterval(() => {
      const car = game.car, frame = road.roadFrame(game.level, car.x, car.y, null);
      if (!frame || game.flow.state === 'done') return;
      game.ai.forEach((entry, i) => {
        const ahead = i < place - 1, gap = ahead ? 70 + 10 * i : -300 - 14 * i;
        const side = i % 2 ? 3.5 : -3.5;
        entry.car.x = car.x + frame.dx * gap - frame.dy * side;
        entry.car.y = car.y + frame.dy * gap + frame.dx * side;
        entry.car.heading = car.heading;
        entry.car.vx = car.vx * (ahead ? 1.02 : 0.9);
        entry.car.vy = car.vy * (ahead ? 1.02 : 0.9);
      });
    }, 250);
  }, Number(process.env.GC_PLACE || 2));
  const panelText = panelSeen;
  const text = await finishAndResults(page);
  const place = /FINISHED P([0-9]+) OF ([0-9]+)/.exec(text);
  check(`${TAG} the results name the place: ${place && place[0]}`, !!place);
  const prizes = [...panelText.matchAll(/([123]): £([0-9,]+)/g)].map((hit) => Number(hit[2].replace(/,/g, '')));
  const fee = Number((/ENTRY\D{0,4}£([0-9,]+)/.exec(panelText) || [])[1]?.replace(/,/g, ''));
  const paid = money(text, 'PAID'), mid = await saved(page);
  check(`${TAG} the fee £${fee} was taken at the start (£${before.money} -> £${mid.money}) with its bank line`,
    fee > 0 && mid.money === before.money - fee && mid.payments[0].what.startsWith('Street race fee'));
  const spot = place ? Number(place[1]) : 0;
  check(`${TAG} PAID £${paid} fits place ${spot} (the ladder starts ${prizes.join(', ')})`,
    spot > 3 ? paid <= prizes[2] : spot > 0 && paid === prizes[spot - 1]);
  await press(page, /^ACCEPT/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  const now = await saved(page), bill = money(text, 'REPAIRS') ?? 0;
  check(`${TAG} money £${mid.money} -> £${now.money} (+£${paid} -£${bill} repairs); offer used up`,
    now.money === mid.money + paid - bill && now.street && now.street.done.length === 1);
  console.log(`${TAG} rep ${before.rep} -> ${now.rep}: ${text.match(/REP [-+][0-9]+/)}`);
  await page.context().close();
}

/** An offer the car is outside of cannot be started; one it fits opens its panel. */
async function outside() {
  const page = await open();
  await toHub(page);
  const before = await saved(page);
  await press(page, /^EVENTS/);
  await page.waitForTimeout(900);
  await press(page, /STREET RACES/);
  await page.waitForTimeout(800);
  await shot(page, 'offers');
  const list = await menuText(page);
  console.log(`${TAG} offers: ${list}`);
  const locked = page.locator('#menu button.is-locked', { hasText: /RIVALS/ });
  const count = await locked.count();
  check(`${TAG} ${count} offer(s) are greyed with a reason`, count >= 1
    && /BELOW THE CLASS|TOO QUICK FOR THIS CLASS|NEEDS /.test(list));
  await locked.first().click({ force: true });
  await page.waitForTimeout(1000);
  await shot(page, 'outside-tapped');
  const after = await menuText(page);
  check(`${TAG} tapping it opens nothing: still the list, no START RACE`,
    /STREET RACES/.test(after) && !/START RACE/.test(after));
  check(`${TAG} no fee was taken`, (await saved(page)).money === before.money);
  await page.locator('#menu button:not(.is-locked)', { hasText: /RIVALS/ }).first().click();
  await page.waitForTimeout(800);
  const fits = await page.locator('#menu button', { hasText: /START RACE/ });
  check(`${TAG} an offer the car fits opens its panel with START RACE enabled`,
    await fits.count() === 1 && !(await fits.first().getAttribute('class') || '').includes('is-locked'));
  await page.context().close();
}

try {
  if (MODE === 'outside') await outside();
  else if (MODE === 'street') await street();
  else if (MODE === 'accept' || MODE === 'retry') await accept();
  else if (MODE === 'busted') await busted();
  else if (MODE === 'quit') await quit();
  else await cantPay();
} catch (err) {
  bad++;
  console.log('FAIL script error: ' + err);
}
console.log('page errors: ' + (errors.length ? errors.join(' | ') : 'none'));
console.log('(' + errors.length + ' different)');
console.log(bad ? `FAILED ${bad}` : 'ALL OK');
await browser.close();
process.exit(bad ? 1 : 0);
