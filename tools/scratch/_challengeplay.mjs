// _challengeplay.mjs - ONE CHALLENGE RACED FOR REAL on each kind of path (?challenges): street (the
// highway, a proof driver), laps (a circuit AI driver) or a stage (hill climb). From the type's own list:
// the CHALLENGE row, the card, SHOW THEM, the race, the results, ACCEPT; prints the save before and
// after (money, rep, the challenge record, the bank line) and pictures of the lists, the card and
// the result at 390x844 and 844x390 go to PICS_DIR.
// CHECK_PORT=8191 PICS_DIR=dir node tools/scratch/_challengeplay.mjs street|grass|circuit|stage
import { mkdirSync, readFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
const mode = process.argv[2] || 'laps';
const OUT = (process.env.PICS_DIR || 'tools/scratch/challengeplay') + '/';
mkdirSync(OUT, { recursive: true });
const E = await import('../../src/story/events.ts');
const { addStageLevels } = await import('../../src/stagegen.ts');
addStageLevels();
const KIND = { street: null, grass: 'grass', circuit: 'circuit', stage: 'hill', stock: 'stock',
  rally: 'rally', rx: 'rx' }[mode];
const event = KIND ? E.EVENTS.find((each) => each.kind === KIND) : null;
const GROUP = { street: 'STREET RACES', grass: 'GRASS TRACK', circuit: 'CIRCUIT RACING',
  stage: 'HILL CLIMBS', stock: 'STOCK CARS', rally: 'RALLIES', rx: 'RALLYCROSS' }[mode];
const NEEDS_CAR = ['stage', 'rally', 'rx'].includes(mode);
// (his 259 rep Coarsa on every path it fits; a stage needs a car of the hill climb's bracket)
const car = NEEDS_CAR ? null : { carId: 'coarsa-c', levels: { engine: 1, body: 1,
  suspension: 1, drivetrain: 1, quality: 3 } };
async function pickCar() {
  const { ROSTER } = await import('../../src/cars.ts');
  const ids = [...(event.roadCars ?? []), ...E.poolOf(event)].filter((id) => !id.includes(':')
    && ROSTER.some((row) => row.id === id));
  for (const carId of ids) for (let engine = 1; engine <= 10; engine++) {
    for (let body = 1; body <= 10; body++) {
      const levels = { engine, body, suspension: 3, drivetrain: 3, quality: 8 };
      if (E.fitsEvent(event, carId, levels)) return { carId, levels };
    }
  }
  throw new Error('no fitting car');
}
const chosen = car ?? await pickCar();
console.log('MODE', mode, 'GROUP', GROUP, 'CAR', JSON.stringify(chosen));
// (the owner's morning link list plus ?challenges, and ?evlaps=1 so a round is short)
const LIST = readFileSync(new URL('./_n31q10.txt', import.meta.url), 'utf8').trim();
const LINK = '&' + LIST.replace(/,/g, '&') + '&challenges=1&evlaps=1&menu=1&loadscreen=0';
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const SAVE = { v: 1, diff: 'game', money: 20000, rep: Number(process.env.REP) || Math.max(259,
  NEEDS_CAR ? event.rep : 0), licences: ['driving', 'ards'], owned: [{ id: 'c1', carId: chosen.carId,
  condition: 'good', levels: chosen.levels }], done: ['tc5', 'hw-first'], tried: true, started: true,
market: { seed: 4242, bought: [], saved: [] } };
let bad = 0;
const check = (name, ok, extra = '') => { console.log((ok ? 'ok   ' : 'FAIL ') + name, extra); if (!ok) bad++; };

for (const size of [{ width: 390, height: 844 }, { width: 844, height: 390 }]) {
  const tag = size.width + 'x' + size.height, isMain = size.width === 390;
  const context = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true,
    deviceScaleFactor: 2 });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, SAVE);
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    errors.push(String(err));
    if (errors.length < 4) console.log('PAGE ERROR', String(err.stack).split('\n').slice(0, 5).join(' / '));
  });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '')
    .replace(/\s+/g, ' ').slice(0, 1200));
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
  const shot = (name) => page.screenshot({ path: OUT + mode + '-' + tag + '-' + name + '.png' });
  const tap = async (words, wait = 1200) => {
    await page.locator('#menu button:visible', { hasText: words }).first().click(
      { timeout: 60000, noWaitAfter: true });
    await page.waitForTimeout(wait);
  };
  await tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 300000 });
  await page.waitForTimeout(3500);
  await tap(/^EVENTS/);
  await tap(new RegExp(GROUP));
  await page.locator('#menu button', { hasText: 'CHALLENGE' }).first().evaluate((el) =>
    el.scrollIntoView({ block: 'start' }));
  await page.waitForTimeout(400);
  await shot('list');
  console.log(tag, 'LIST:', await text());
  if (process.env.CONTROL) {
    // (a plain street offer instead: the page errors it gives are the baseline)
    await page.locator('#menu button:not(.is-locked)', { hasText: /RIVALS/ }).first().click();
    await page.waitForTimeout(900);
    await tap(/START RACE/, 500);
    await streetDrive(page);
    await page.waitForTimeout(90000);
    console.log('CONTROL page errors:', errors.length);
    process.exit(0);
  }
  // (CHAL=1: the second challenge of the list, and so on)
  await page.locator('#menu button:visible', { hasText: /^CHALLENGE/ }).nth(Number(process.env.CHAL || 0))
    .click({ timeout: 60000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  await shot('card');
  console.log(tag, 'CARD:', await text());
  // MORE INFO: the class and the five stats, both ways
  await tap(/MORE INFO/, 700);
  await shot('more');
  await page.evaluate(() => document.querySelectorAll('#menu *').forEach((el) => {
    if (el.scrollHeight > el.clientHeight + 4) el.scrollTop = el.scrollHeight;
  }));
  await page.waitForTimeout(300);
  await shot('more2');
  console.log(tag, 'MORE:', await text());
  await tap(/LESS INFO/, 500);
  if (!isMain) {
    await context.close();
    continue;
  }
  const before = await saved();
  await tap(/SHOW THEM/, 500);
  // (the grid as the race starts: the rival's car, as the card showed it)
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 300000 }).catch(() => {});
  await page.waitForTimeout(3500);
  await shot('start');
  if (mode === 'street') await streetDrive(page);
  else await circuitDrive(page);
  const t0 = Date.now();
  while (Date.now() - t0 < 900000 && !/ACCEPT/.test(await text())) await page.waitForTimeout(4000);
  await page.waitForTimeout(800);
  await shot('result');
  const result = await text();
  console.log('RESULT:', result);
  const mid = await saved();
  check('nothing moved before ACCEPT', mid.money === before.money && mid.rep === before.rep
    && !mid.challenges);
  await tap(/ACCEPT/, 3000);
  const after = await saved();
  console.log('SAVE before: money', before.money, 'rep', before.rep, '| after: money', after.money,
    'rep', after.rep, '| challenges', JSON.stringify(after.challenges),
    '| bank', JSON.stringify((after.payments ?? []).slice(0, 2)));
  const record = Object.values(after.challenges ?? {})[0];
  // (rivals getting away from you ends it unpaid, rep -3, and writes nothing down)
  if (!record) console.log('no record: the run did not finish');
  else check('one challenge recorded', Object.keys(after.challenges ?? {}).length === 1);
  if (record?.won) check('a win paid once (one bank line)', (after.payments ?? []).filter((p) =>
    /challenge/i.test(p.what)).length === 1 && after.money > before.money && after.rep > before.rep);
  else check('a loss costs its rep and pays nothing', after.rep === before.rep - 3
    && after.money === before.money, `rep ${after.rep - before.rep}`);
  await shot('after');
  console.log('AFTER ACCEPT:', await text());
  await context.close();
}
console.log(bad ? bad + ' FAILED' : 'all ok', 'page errors:', errors.length);
await browser.close();
server.stop();
process.exit(bad || errors.length ? 1 : 0);

async function circuitDrive(page) {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 300000 }).catch(() => {});
  await page.waitForTimeout(4000);
  await page.evaluate(async (hold) => {
    const game = window.__game, { createAIDriver } = await import('/src/ai/circuit.ts');
    const { aiTraits } = await import('/src/ai/traits.ts');
    const driver = createAIDriver(game.level, aiTraits(2, 0, 6, 99));
    let still = 0, sim = 0;
    game.input.update = (dt) => {
      const rivals = (game.ai ?? []).map((rival) => rival.car);
      // (HOLD=1: the rivals stand still, so the proof can finish first and see a win paid)
      if (hold) rivals.forEach((car) => { car.vx = 0; car.vy = 0; });
      sim += dt;
      still = Math.hypot(game.car.vx, game.car.vy) < 1.5 && sim > 12 ? still + dt : 0;
      if (still > 5) { still = 0; game.reset(); }
      return { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...driver.drive(game.car,
        Math.max(dt, 1 / 120), { cars: rivals, hold: false }), reverse: 0, shiftUp: false,
      shiftDown: false };
    };
  }, !!process.env.HOLD);
}

async function streetDrive(page) {
  await page.waitForFunction("window.__game.flow && window.__game.level && "
    + "window.__game.level.id === 'highway'", null, { timeout: 300000 });
  await page.waitForTimeout(3000);
  await page.evaluate(async (hold) => {
    const road = await import('/src/highway.ts'), game = window.__game;
    const wrap = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
    const state = { sign: 1, locked: false, lastS: null, off0: null, mark: 0, markErr: 0 };
    game.input.update = () => {
      if (hold) (game.ai ?? []).forEach((rival) => { rival.car.vx = 0; rival.car.vy = 0; });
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
      const steer = Math.max(-1, Math.min(1, state.sign * (1.5 * heading + 0.15 * lateral)));
      return { steer, throttle: speed < 70 ? 1 : 0, brake: 0, handbrake: 0,
        reverse: 0 };
    };
  }, !!process.env.HOLD);
}
