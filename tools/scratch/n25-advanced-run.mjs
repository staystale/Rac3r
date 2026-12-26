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
const ONLY = (process.env.ONLY || 'adv1,adv2,adv3,adv4').split(',');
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
  const done = () => ctl().then((got) => console.log('CTL', tag, 'steps', got.steps, 'frames', got.frames, '\n  ' + got.dump.join('\n  ')));
  const t0 = Date.now();
  let last = null, pictured = 0;
  while (Date.now() - t0 < maxMs) {
    await page.waitForTimeout(150);
    if (isSheet(await text())) { await done(); break; }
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
// the scripted drivers (tools/scratch/advdrivers.mjs, the same ones the node check drives), in the
// page: the game's input is an object whose fields are read by the physics once per SIM STEP (a
// getter, worked out when the run's sim clock has moved), not once a frame: the PC runs at 10 fps,
// so a per-frame driver is always late. `__ctl` counts the steps and the reads to prove it.
const drive = (lesson, how, tune = [10, 0.45]) => page.evaluate(async ([id, mode, [speed10, aim]]) => {
  const game = window.__game, engine = await import('/src/missions/engine.ts');
  const drivers = await import('/tools/scratch/advdrivers.mjs');
  const { WEATHER } = await import('/src/world/weather.ts');
  const pick = { adv1: mode === 'slide' ? drivers.slideDriver('catch') : drivers.stopDriver(0.6, 0.5),
    adv2: drivers.hbDriver(0.5), adv3: mode === 'spin' ? drivers.driftDriver(10, 'spin')
      : drivers.driftDriver(speed10, aim), adv4: drivers.streetDriver(10) }[id];
  const memo = {}, state = { last: -1, out: {}, steps: 0, reads: 0, frames: 0 };
  window.__ctl = state;
  window.__dump = [];
  const compute = () => {
    const t = engine.missionSeconds(), car = game.car;
    if (t === state.last) return state.out;
    if (state.last >= 0 && Math.floor(t) > Math.floor(state.last)) {
      const wheels = (car.wheelSurf || []).map((one) => one && one.id).join('/');
      window.__dump.push([t.toFixed(1), car.x.toFixed(1), car.y.toFixed(1), Math.hypot(car.vx, car.vy).toFixed(1),
        car.surface && car.surface.id, car.surface && +car.surface.mu.toFixed(2), wheels,
        +WEATHER.wetness.toFixed(2), +WEATHER.rain.toFixed(2),
        (car.tyreT || []).map((v) => Math.round(v)).join('/'), car.mods.grip, car.absOn, car.tcsOn].join(' '));
    }
    state.last = t;
    state.steps++;
    let own = { throttle: 0, brake: 0, steer: 0, handbrake: 0 };
    if (id === 'adv2' && !memo.go && car.x < 105) {
      own = { throttle: Math.max(0, Math.min(1, 0.4 + 0.6 * (14 - Math.hypot(car.vx, car.vy)))) };
    } else {
      memo.go = true;
      own = pick(car, t, memo);
    }
    if (own.lights) car.lightsOn = true;
    state.out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, ...own };
    return state.out;
  };
  game.input.update = () => {
    state.frames++;
    return { get steer() { state.reads++; return compute().steer; },
      get throttle() { return compute().throttle; }, get brake() { return compute().brake; },
      get handbrake() { return compute().handbrake; }, reverse: 0, shiftUp: false, shiftDown: false };
  };
}, [lesson, how, tune]);
/** What the driver found: steps worked out against frames (per-step control proven when steps >> frames). */
const ctl = () => page.evaluate(() => ({ steps: window.__ctl.steps, frames: window.__ctl.frames,
  dump: window.__dump.slice(0, 40) }));
/** Sets the car rolling round the pan at 10 m/s (the pan is small and the game's grip lower: a start at pace). */
const rollOnPan = () => page.evaluate(() => {
  const car = window.__game.car;
  Object.assign(car, { x: -74, y: 95, heading: Math.PI / 2, vx: 0, vy: 10, yawRate: 0.38 });
});
/** Sets the car rolling round the drift ring (dry apron, R 16) at 10 m/s. */
const rollOnRing = () => page.evaluate(() => {
  const car = window.__game.car;
  Object.assign(car, { x: 181, y: 117, heading: Math.PI / 2, vx: 0, vy: 10, yawRate: 0.62 });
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
if (ONLY.includes('adv3')) {
await tap(/DRIFT CONTROL/, 500);
await inSession();
console.log('TITLE', await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerTitle()));
const TRIES = [[10, 0.45], [11, 0.45], [11, 0.6], [10.5, 0.3], [12, 0.6], [10, 0.6]];
for (const [speedTry, aimTry] of TRIES) {
  await drive('adv3', 'slide', [speedTry, aimTry]);
  await rollOnRing();
  console.log('TRY adv3 speed', speedTry, 'aim', aimTry);
  await watch('adv3b');
  console.log('SHEET adv3 slide', await text());
  await shot('adv3-slide-sheet');
  if (/TICKED/.test(await text()) || speedTry === TRIES[TRIES.length - 1][0] && aimTry === TRIES[TRIES.length - 1][1]) break;
  await tap(/RETRY/, 500);
  await inSession();
}
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

}
// SKID CONTROL: the slide, then the stop
if (ONLY.includes('adv1')) {
await tap(/SKID CONTROL/, 500);
await inSession();
// (what hits the car in the first moments: the hits and where the car stands, every frame)
await page.evaluate(() => { const game = window.__game; window.__hits = []; let was = game.car.dmgHits || 0;
  const tick = () => { const c = game.car; if ((c.dmgHits || 0) !== was) { was = c.dmgHits || 0; window.__hits.push([c.x.toFixed(1), c.y.toFixed(1), Math.hypot(c.vx, c.vy).toFixed(1), c._hitKind, was].join(' ')); }
    if (window.__hits.length < 5) requestAnimationFrame(tick); }; tick(); });
console.log('START adv1', await page.evaluate(() => { const c = window.__game.car; return [c.x, c.y, c.heading, c.vx, c.vy, c.dmgHits].join(' '); }));
await drive('adv1', 'slide');
await rollOnPan();
console.log('SKID slide caught:', await waitCaught(), 'HITS', JSON.stringify(await page.evaluate(() => window.__hits)));
await rollAtLine();
await drive('adv1', 'stop');
await watch('adv1');
console.log('SHEET adv1', await text());
await shot('adv1-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

}
// HANDBRAKE TURNS
if (ONLY.includes('adv2')) {
await tap(/HANDBRAKE TURNS/, 500);
await inSession();
await drive('adv2', 'go');
await watch('adv2');
console.log('SHEET adv2', await text());
await shot('adv2-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);

}
// A NIGHT AND WET DRIVE
if (ONLY.includes('adv4')) {
await tap(/NIGHT AND WET/, 500);
await inSession();
await drive('adv4', 'go');
await shot('adv4-start');
await watch('adv4');
console.log('SHEET adv4', await text());
await shot('adv4-sheet');
await tap(/HOME/, 3000);
await tap(/ADVANCED LICENCE/);
}
console.log('CHECKLIST END', await text());
await shot('checklist4');
const end = await saved();
console.log('SAVE done', JSON.stringify(end.done), 'licences', JSON.stringify(end.licences), 'rep', end.rep);
if (process.env.TC1) {
  // the driving test's mission 1, for the LAP panel: is it there too?
  await tap(/BACK/, 1500);
  await tap(/PULL AWAY/, 500);
  await inSession();
  await shot('tc1-hud');
}
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
