// n25-advanced-run.mjs - PC browser run of the advanced licence (?advlicence=1): LICENCES >
// ADVANCED LICENCE, each of the four lessons driven once by a scripted driver at the wheel of the
// real game (the game's own input is replaced, as n25-instructor-run.mjs does): DRIFT CONTROL first
// a failed spin (NOT YET sheet), then the held slide; SKID CONTROL's slide, then the wet stop (the
// car is set rolling at the line: the pan is too short to build the speed from rest); HANDBRAKE
// TURNS; NIGHT AND WET DRIVE. Pictures at 390x660 and 844x390 of the checklist, a cue and every
// sheet in tools/scratch/n25a/, page errors counted, the save read at the end (the licence and 15
// rep).   CHECK_PORT=8197 node tools/scratch/n25-advanced-run.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n25a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 660 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'advlicence storypaint hwbonus homeclock').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0' + extraQuery();
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 2400000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu', '--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 0, licences: ['driving'],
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
  .replace(/\s+/g, ' ').slice(0, 1500));
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('carsim.story.v1')).save);
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(900);
    if (tag === 'wide') {
      console.log(name, 'wide buttons:', await page.evaluate(() => [...document.querySelectorAll(
        '#menu button')].filter((el) => el.offsetParent).map((el) => el.innerText.replace(/\s+/g,
        ' ').slice(0, 22) + ' ' + Math.round(el.getBoundingClientRect().top) + '-'
        + Math.round(el.getBoundingClientRect().bottom)).join(' | ')));
    }
    await page.screenshot({ path: OUT + name + '-' + tag + '.png', timeout: 200000 });
  }
  await page.setViewportSize(UP);
  await page.waitForTimeout(500);
}
async function tap(words, wait = 1500) {
  try {
    await page.locator('#menu button:visible', { hasText: words }).first()
      .click({ timeout: 60000, noWaitAfter: true });
  } catch (err) {
    console.log('STUCK waiting for', String(words), 'MENU:', await text());
    await page.screenshot({ path: OUT + 'stuck.png', timeout: 200000 });
    throw err;
  }
  await page.waitForTimeout(wait);
}
async function inSession() {
  await page.waitForFunction(() => window.__game.mode === 'session'
    && !document.querySelector('#menu')?.innerText, null, { timeout: 400000 }).catch(() => {});
  await page.waitForTimeout(3000);
}
const isSheet = (words) => /TICKED|NOT YET/.test(words);
/** Waits for the sheet; logs the instructor's lines as they change and takes a picture of the first. */
async function watch(tag, maxMs = 420000) {
  const t0 = Date.now();
  let last = null, pictured = 0;
  while (Date.now() - t0 < maxMs) {
    await page.waitForTimeout(150);
    if (isSheet(await text())) break;
    if (Date.now() - (watch.lastLog ?? 0) > 10000) {
      watch.lastLog = Date.now();
      console.log('CAR', tag, await page.evaluate(() => { const c = window.__game.car; const g = window.__game.in || {};
        return [c.x, c.y, c.heading, Math.hypot(c.vx, c.vy), c.surface && c.surface.id, g.throttle, g.steer, c.gear].map((v) => typeof v === 'number' ? +v.toFixed(2) : v).join(' '); }));
    }
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line === last) continue;
    last = line;
    if (!line) continue;
    console.log('LINE', tag, ((Date.now() - t0) / 1000).toFixed(1), line);
    if (pictured < 2) {
      pictured++;
      await page.waitForTimeout(500);
      await page.screenshot({ path: OUT + tag + '-cue' + pictured + '.png', timeout: 200000 });
    }
  }
  await page.waitForTimeout(1200);
}
// the scripted drivers, in the page: each replaces the game's input for the run
const drive = (id, how) => page.evaluate(async ([lesson, mode]) => {
  const game = window.__game;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const { driftStep, newDriftState } = await import('/src/ai/driftControl.ts');
  const engine = await import('/src/missions/engine.ts');
  const pan = { x: -100, y: 95 }, line = -130;
  const memo = { t: 0 }, st = newDriftState(3);
  const out = (o) => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, shiftUp: false,
    shiftDown: false, ...o });
  const gripCircle = (car, V, R) => {
    const r = Math.hypot(car.x - pan.x, car.y - pan.y), lock = car.spec.steerMax || 0.56;
    const speed = Math.hypot(car.vx, car.vy);
    return { steer: (Math.atan(car.spec.L / R) + 0.45 * (V / R - car.yawRate) + 0.012 * (r - R)) / lock,
      throttle: clamp(0.25 + 0.5 * (V - speed), 0, 1) };
  };
  const slip = (car) => {
    const co = Math.cos(car.heading), si = Math.sin(car.heading);
    const vLong = car.vx * co + car.vy * si, vLat = -car.vx * si + car.vy * co;
    const beta = Math.atan2(vLat, Math.max(1, vLong));
    return { beta, front: Math.atan2(vLat + car.yawRate * car.spec.lf, Math.max(1, vLong)) };
  };
  game.input.update = (dt) => {
    const car = game.car, speed = Math.hypot(car.vx, car.vy), lock = car.spec.steerMax || 0.56;
    // (this runs once a frame, the sim in steps between: the run's own sim clock times the script)
    memo.t = engine.missionSeconds();
    if (lesson === 'adv3') {
      // (the grip circle builds the speed first: the kick starts when the car is at pace)
      if (!memo.go && speed >= 9.5) { memo.go = memo.t; }
      if (!memo.go || mode === 'grip') return out(gripCircle(car, 10, 26));
      if (mode === 'spin') return out(memo.t - memo.go < 0.3 ? { steer: -0.6, throttle: 0.3 } : { steer: 1, throttle: 1 });
      const R = 26, x = car.x - pan.x, y = car.y - pan.y, lf = car.spec.lf;
      const fx = x + Math.cos(car.heading) * lf, fy = y + Math.sin(car.heading) * lf;
      const o = driftStep(car, { hAhead: Math.atan2(y, x) + (2 + speed * 0.15) / R + Math.PI / 2,
        cross: R - Math.hypot(fx, fy), kappa: 1 / R, vWant: 10 }, { angle: 0.45, skill: 1 }, st, dt);
      return out({ steer: o.steer, throttle: o.throttle, brake: o.brake, handbrake: o.handbrake });
    }
    if (lesson === 'adv1') {
      const { beta, front } = slip(car);
      if (mode === 'slide') {
        if (!memo.k && speed < 9.5) return out(gripCircle(car, 10, 26));
        memo.k ||= memo.t;
        if (memo.t - memo.k < 0.5) return out({ steer: 0.6, throttle: 1 });
        return out({ steer: clamp((front + beta) / lock, -1, 1), throttle: 0.25 });
      }
      // the stop: rolling at the line, swerve 0.5 s, brake from 0.6 s, let go when the fronts lock
      if (memo.at === undefined && car.x >= line) memo.at = memo.t;
      if (memo.at === undefined) return out({ throttle: 0.15 });
      const since = memo.t - memo.at;
      const steer = since < 0.5 ? 0.5 : since < 0.9 ? -0.45 : 0;
      return out({ steer, brake: since >= 0.6 && !car.t.lockedF ? 0.6 : 0 });
    }
    if (lesson === 'adv2') {
      memo.pulled ??= 0;
      if (car.x < 105 && !memo.pulled) return out({ throttle: clamp(0.4 + 0.6 * (14 - speed), 0, 1) });
      memo.pulled ||= memo.t;
      const since = memo.t - memo.pulled, beta = slip(car).beta;
      const steer = since < 0.8 ? 1 : clamp(-beta * 2, -1, 1);
      return out({ steer, throttle: since > 0.6 ? 0.8 : 0, handbrake: since < 0.5 ? 1 : 0 });
    }
    // adv4: pure pursuit along the spine, left into Park Street, east to the dark car
    const way = [[2, 24], [2, 50], [6, 57], [14, 60.3], [60, 60.3], [140, 60.3]];
    let target = way[way.length - 1];
    for (const point of way) if (Math.hypot(point[0] - car.x, point[1] - car.y) > 7
      && (point[0] > car.x - 1 || point[1] > car.y - 1)) { target = point; break; }
    const want = Math.atan2(target[1] - car.y, target[0] - car.x);
    let turn = want - car.heading;
    turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
    const tail = 135.1 - 1.81, gap = tail - (car.x + Math.cos(car.heading) * car.spec.len / 2);
    const brakeGap = 6 + speed * speed / (2 * 5);
    const onStreet = car.y > 54 && car.x > 10;
    const V = onStreet ? 10 : 6;
    car.lightsOn = true;
    return out({ steer: clamp(turn * 1.2, -1, 1),
      throttle: onStreet && gap < brakeGap ? 0 : clamp(0.2 + 0.6 * (V - speed), 0, 1),
      brake: onStreet && gap < brakeGap ? 0.8 : 0 });
  };
}, [id, how]);
/** Sets the car rolling round the pan at 10 m/s (the pan is small and the game's grip lower: a start at pace). */
const rollOnPan = () => page.evaluate(() => {
  const car = window.__game.car;
  Object.assign(car, { x: -74, y: 95, heading: Math.PI / 2, vx: 0, vy: 10, yawRate: 0.38 });
});
/** Puts the stop lesson's car rolling at the line (the pan is too short to build the speed). */
const rollAtLine = () => page.evaluate(() => {
  const car = window.__game.car;
  Object.assign(car, { x: -146, y: 95, heading: 0, vx: 12.5, vy: 0, yawRate: 0 });
});
/** Waits for the skid lesson's slide to be written into the save. */
const waitCaught = async () => {
  for (let i = 0; i < 200; i++) {
    await page.waitForTimeout(500);
    if ((await saved()).done.includes('adv1a')) return true;
  }
  return false;
};
const gotoChecklist = async () => {
  await tap(/^EVENTS/);
  await tap(/^LICENCES/);
  await tap(/ADVANCED LICENCE/);
};

await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await gotoChecklist();
console.log('CHECKLIST', await text());
await shot('checklist0');

// DRIFT CONTROL: a spin (not yet), then the held slide (ticked)
await tap(/DRIFT CONTROL/, 500);
await inSession();
console.log('TITLE', await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerTitle()));
await rollOnPan();
await drive('adv3', 'slide');
await watch('adv3b');
console.log('SHEET adv3 slide', await text());
await shot('adv3-slide-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

// SKID CONTROL: the slide, then the stop
await tap(/SKID CONTROL/, 500);
await inSession();
await rollOnPan();
await drive('adv1', 'slide');
console.log('SKID slide caught:', await waitCaught());
await rollAtLine();
await drive('adv1', 'stop');
await watch('adv1');
console.log('SHEET adv1', await text());
await shot('adv1-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

// HANDBRAKE TURNS
await tap(/HANDBRAKE TURNS/, 500);
await inSession();
await drive('adv2', 'go');
await watch('adv2');
console.log('SHEET adv2', await text());
await shot('adv2-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

// A NIGHT AND WET DRIVE
await tap(/NIGHT AND WET/, 500);
await inSession();
await shot('adv4-start');
await drive('adv4', 'go');
await watch('adv4');
console.log('SHEET adv4', await text());
await shot('adv4-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);
console.log('CHECKLIST END', await text());
await shot('checklist4');
const end = await saved();
console.log('SAVE done', JSON.stringify(end.done), 'licences', JSON.stringify(end.licences), 'rep', end.rep);
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
