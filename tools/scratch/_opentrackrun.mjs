// _opentrackrun.mjs - PC browser run of OPEN TRACK in the real game (?opentrack), a Story save:
//   track: EVENTS > TRACK DAY > CIRCUITS > a track, a player driven by the game's AI from the pit
//          box, pictures (in the box, joining, on the lap, a car in the pits), PAUSE > HOME, the costs
//   ards:  LICENCES > ARDS RACE LICENCE > a circuit, the lent car driven by the game's AI from the
//          box: the out lap, then laps from the line, until PASSED (printed with its laps)
// Pictures at 390x844 and 844x390 in tools/scratch/opentrack/.
//   CHECK_PORT=8191 node tools/scratch/_opentrackrun.mjs track|ards [TRACKNAME]
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./opentrack/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const kind = process.argv[2] || 'track', trackName = process.argv[3] || 'THRUSTON';
// (upright as a phone's browser with its bars leaves it)
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'ardstest opentrack storypaint hwbonus homeclock worldweather').split(' ')
  .map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 1500000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 5000, rep: 30, licences: ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: ['tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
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
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + kind + '-' + name + '-' + tag + '.png' });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(400);
}
async function tap(words, wait = 1200) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 30000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await text());
    throw err;
  }
  await page.waitForTimeout(wait);
}
// the game's AI at the wheel from the pit box: its stop state set to "out", as an AI leaves a box
const drive = () => page.evaluate(async () => {
  const game = window.__game;
  const { createAIDriver } = await import('/src/ai/circuit.ts');
  const { aiTraits } = await import('/src/ai/traits.ts');
  const { branchesOf, looseBandOf, racingLine, nearestIdx } = await import('/src/ai/line.ts');
  const level = game.level, pits = level.pits;
  const driver = createAIDriver(level, aiTraits(1, 0, 6, 99));
  if (pits) {
    const line = racingLine(level, looseBandOf(level, driver.traits.skill));
    const branch = branchesOf(level, line).pit;
    game.car._pitPick = pits.boxes.length - 1;
    driver.state.path = branch;
    driver.state.i = nearestIdx(branch.pts, game.car.x, game.car.y);
    driver.state.pit = { plan: 99, decLap: 99, want: false, done: true, phase: 'out', until: 0,
      boxI: driver.state.i };
  }
  window.__hold = false;
  // (who the player touches first, how fast, and where)
  const watch = () => {
    const you = game.car;
    for (const one of game.ai) {
      const dx = you.x - one.car.x, dy = you.y - one.car.y;
      if (!window.__touch && Math.hypot(dx, dy) < 5.2) {
        const cos = Math.cos(you.heading), sin = Math.sin(you.heading);
        window.__near = { along: +(-(dx * cos + dy * sin)).toFixed(1),
          across: +(dx * sin - dy * cos).toFixed(1), you: +Math.hypot(you.vx, you.vy).toFixed(1),
          ai: +Math.hypot(one.car.vx, one.car.vy).toFixed(1), joining: !!you.joining,
          why: one.drv.state.followWhy, lap: +(game.lap.lapTime || 0).toFixed(1) };
      }
    }
    // (OFF_S: the car put 9 m to the side of where it is for so many seconds, once, on lap 2)
    const off = window.__off, now = game.lap.lap * 1000 + (game.lap.lapTime || 0);
    if (off && !off.from && game.lap.lap === 2 && game.lap.lapTime > 12) {
      off.from = now;
      off.dx = -Math.sin(you.heading) * 9;
      off.dy = Math.cos(you.heading) * 9;
      you.x += off.dx;
      you.y += off.dy;
    } else if (off?.from && !off.isBack) {
      off.ground = [...(you.wheelSurf || [])].map((one) => one?.id).join('/');
      if (now - off.from > off.s) {
        off.isBack = true;
        you.x -= off.dx;
        you.y -= off.dy;
      }
    }
    requestAnimationFrame(watch);
  };
  watch();
  game.input.update = (dt) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0,
    ...(window.__hold ? {} : driver.drive(game.car, Math.max(dt, 1 / 120), {
      cars: game.ai.map((one) => one.car), hold: false, lap: 1, laps: 99,
      pits: { on: !!pits, compulsory: false } })),
    reverse: 0, shiftUp: false, shiftDown: false });
});
async function inSession() {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(1500);
}
const state = () => page.evaluate(() => {
  const game = window.__game;
  return { off: window.__off, near: window.__near, cones: game.coneTally, conesOut: game.cones.list.filter((one) => one.kind === 'cone')
    .length, conesDown: game.cones.knocked, ai: game.ai.length, open: game.openTrack, lap: game.lap.lap, last: game.lap.lastTime,
    start: game.start.on, flow: !!game.flow,
    inPits: game.ai.filter((one) => one.drv.state.pit?.phase === 'stopped').length };
});
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/);
if (kind === 'ards') {
  await tap(/^LICENCES/);
  await tap(/ARDS RACE LICENCE/);
  await tap(new RegExp(trackName));
  await shot('sheet');
  console.log('SHEET', await text());
  await tap(/START/, 500);
} else {
  await page.locator('#menu button:visible').filter({ has: page.locator('.nm', {
    hasText: 'TRACK DAY' }) }).first().click({ timeout: 30000, noWaitAfter: true });
  await page.waitForTimeout(1200);
  await tap(/TRACK DAY/);
  await tap(/CIRCUITS/);
  await tap(new RegExp(trackName));
}
await inSession();
console.log('IN THE BOX', JSON.stringify(await state()));
await shot('1-in-the-box');
if (process.env.OFF_S) await page.evaluate((s) => { window.__off = { s }; }, +process.env.OFF_S);
await drive();
await page.waitForTimeout(6000);
await shot('2-joining');
await page.waitForTimeout(25000);
await shot('3-on-the-lap');
console.log('ON THE LAP', JSON.stringify(await state()));
if (kind === 'ards') {
  const t0 = Date.now();
  let frame = 0;
  while (Date.now() - t0 < Number(process.env.MAX_MS || 600000)) {
    await page.waitForTimeout(3000);
    // (FRAMES=n: a picture every 3 s, the first n: the cones, the traffic, the instructor)
    if (frame < Number(process.env.FRAMES || 0)) {
      frame++;
      if (frame === 13) await page.setViewportSize(WIDE);
      await page.screenshot({ path: OUT + trackName + '-frame-' + String(frame).padStart(2, '0') + '.png' });
    }
    if (/PASSED|FAILED/.test(await text())) break;
    if ((Date.now() - t0) % 30000 < 3000) console.log('  ', JSON.stringify(await state()));
  }
  console.log('RESULT', await text(), JSON.stringify(await state()));
  await shot('4-result');
} else {
  // wait for a car to stand in its box, then park the player beside the lane for the picture
  // (the picture does not wait 3 laps of a slow software-GL page: every car is due now)
  await page.evaluate(() => window.__game.ai.forEach((one) => { one.car._otAt = 0; }));
  const t0 = Date.now();
  let inPits = 0;
  while (Date.now() - t0 < 420000 && !inPits) {
    await page.waitForTimeout(700);
    inPits = (await state()).inPits;
  }
  console.log('A CAR IN THE PITS', inPits);
  await page.evaluate(() => {
    const game = window.__game, entry = game.ai.find((one) => one.drv.state.pit?.phase
      === 'stopped');
    window.__hold = true;
    if (!entry) return;
    const car = game.car, cos = Math.cos(entry.car.heading), sin = Math.sin(entry.car.heading);
    car.x = entry.car.x - cos * 12 - sin * 3; car.y = entry.car.y - sin * 12 + cos * 3;
    car.heading = entry.car.heading; car.vx = 0; car.vy = 0; car._p = null;
    game.renderer?.snap?.(car);
  });
  await page.waitForTimeout(1500);
  await shot('4-car-in-pits');
  await page.keyboard.press('p');
  await page.waitForTimeout(1500);
  await tap(/^HOME$/, 1500);
  console.log('COSTS', await text());
  await shot('5-costs');
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
