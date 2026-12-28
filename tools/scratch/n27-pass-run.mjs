// n27-pass-run.mjs - CAN A LESSON BE PASSED IN THE REAL GAME? A scripted driver (installed while the goal card holds
// the game, then released by tapping the card closed) drives each lesson from its real start, TRIES times:
// what ended each try, the longest slide held, the time used of the limit. A page as a player's (REAL=1).
//   set RAC3R_QUERY=<the link's list>&& set REAL=1&& set NOLICENCE=1&& set LESSON=adv3&& node tools/scratch/n27-pass-run.mjs
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const UP = { width: 390, height: 844 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0' + extraQuery();
const TRIES = Number(process.env.TRIES || 5), LESSON = process.env.LESSON || 'adv3';
const ROUNDS = Number(process.env.ROUNDS || 5), OBSERVE_S = Number(process.env.OBSERVE_S || 7);
const ONLY = (process.env.ONLY || 'adv1,adv2,adv3,adv4').split(',');
const TITLE = { adv1: /SKID CONTROL/, adv2: /HANDBRAKE TURNS/, adv3: /DRIFT CONTROL/, adv4: /NIGHT AND WET/ };
const errors = [];
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 870000);
const server = await startServer();
const browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: process.env.NOLICENCE ? [] : ['driving'],
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3,
    suspension: 3, drivetrain: 3, quality: 8 } }], done: process.env.NOLICENCE ? ['tc1', 'tc2', 'tc6', 'tc3'] : ['tc1', 'tc2', 'tc3', 'tc4', 'tc6', 'tc5', 'hw-first'], tried: true,
  started: true, market: { seed: 4242, bought: [], saved: [] } };
const context = await browser.newContext({ viewport: UP, isMobile: true, hasTouch: true });
await context.addInitScript((arg) => {
  if (localStorage.getItem('carsim.story.v1')) return;
  localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
  localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
}, save);
// REAL=1: the page is not an automated one (as a player's), so the walkthrough shows once as it does
if (process.env.REAL) {
  await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
    localStorage.setItem('carsim.guideSeen', '1');   // (HOW TO PLAY seen long ago)
  });
}
const page = await context.newPage();
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', (err.stack || String(err)).split('\n').slice(0, 3).join(' | ')); });
const cdp = await context.newCDPSession(page);
await page.goto(`${server.url}/?touch=1${LINK}${process.env.REAL ? '&bundle=0&flyfields=0&flylive=0&flysharp=0' : ''}`);
if (process.env.REAL) {
  // (a page not marked automated waits on the TAP TO START title: tap it, then it goes)
  await page.waitForFunction(() => document.querySelector('#bootbar button') || document.getElementById('bootbar')?.className === 'gone', null, { timeout: 500000 });
  if (await page.locator('#bootbar button').count()) await page.locator('#bootbar button').dispatchEvent('click');
  await page.waitForFunction(() => document.getElementById('bootbar')?.className === 'gone', null, { timeout: 60000 });
}
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 400));
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().dispatchEvent('click', {}, { timeout: 120000 });
  await page.waitForTimeout(wait);
}
// the touch controls: GAS (right, low) and the RESET button (top)
const GAS = { x: 341, y: 775 }, RESET = { x: 115, y: 28 };
let isHeld = false;
async function holdGas(isOn) {
  if (process.env.TOUCH === '0' || isHeld === isOn) return;
  isHeld = isOn;
  await cdp.send('Input.dispatchTouchEvent', { type: isOn ? 'touchStart' : 'touchEnd',
    touchPoints: isOn ? [{ x: GAS.x, y: GAS.y, id: 1 }] : [] });
}
const snapshot = () => page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), st = await import('/src/game/state.ts');
  const les = eng.lessonStateNow(), car = window.__game.car, sh = st.shared;
  return JSON.stringify({ mode: sh.mode, clock: +eng.missionSeconds().toFixed(1), lesson: les ? +les.t.toFixed(1) : null,
    fail: les && les.fail && les.fail.key, guide: !!sh.guide.active, rules: sh.rulesPending || null,
    fly: !!(sh.renderer && sh.renderer.flying), paused: !!sh.paused, speed: +Math.hypot(car.vx, car.vy).toFixed(1),
    x: +car.x.toFixed(0), y: +car.y.toFixed(0),
    tyre: car.spec.tyre ? car.spec.tyre.id : null, engineLevel: car.levels ? car.levels.engine : null });
});
const RESTART = { x: 47, y: 28 };
const guideNow = () => page.evaluate(async () => {
  const guide = (await import('/src/game/state.ts')).shared.guide;
  const next = guide.last && guide.last.nextB;
  return { active: guide.active, kind: guide.kind, count: guide.count, card: guide.card,
    next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
});
async function waitGuide(maxMs = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    const now = await guideNow();
    if (now.active && now.next) return now;
    await page.waitForTimeout(300);
  }
  return null;
}
async function closeAll() {
  let taps = 0;
  for (; taps < 10; taps++) {
    const now = await guideNow();
    if (!now.active) break;
    if (now.next) await page.touchscreen.tap(now.next.x, now.next.y);
    await page.waitForTimeout(500);
  }
  return taps;
}
/** The first words each card shows, to see the goal card first. */
const deckTitles = () => page.evaluate(async () => {
  const g = (await import('/src/game/state.ts')).shared.guide;
  return g.active ? g.kind + ' card ' + (g.card + 1) + ' of ' + g.count : 'none';
});
mkdirSync(new URL('./n27a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), { recursive: true });
const OUTDIR = new URL('./n27a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['short', { width: 390, height: 660 }], ['wide', { width: 844, height: 390 }]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUTDIR + name + '-' + tag + '.png', timeout: 200000 });
  }
  await page.setViewportSize(UP);
}
const lineLog = [];
async function lines(seconds) {
  const seen = [];
  for (let i = 0; i < seconds * 2; i++) {
    await page.waitForTimeout(500);
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line && seen[seen.length - 1] !== line) seen.push(line);
  }
  return seen;
}

const TUNES = process.env.ENTER ? [[12.5, 0.45, 8.5], [12.5, 0.45, 9], [12, 0.45, 8.5], [13, 0.45, 8.5], [12.5, 0.6, 8.5], [12.5, 0.45, 8], [12, 0.45, 9], [13, 0.45, 9], [12.5, 0.6, 9], [12.5, 0.45, 8.5]]
  : [[12.5, 0.45], [13, 0.45], [12, 0.45], [12.5, 0.6], [13, 0.6], [11.5, 0.45], [14, 0.45]];
const driveOnce = (lesson, tryNo) => page.evaluate(async ([id, tune, how]) => {
  const game = window.__game, engine = await import('/src/missions/engine.ts');
  const drv = await import('/tools/scratch/n27drivers.mjs');
  let pick;
  if (how.startsWith('course')) {
    // (?clearlessons: the course: a driver that passes it, or one that leaves its area)
    const lay2 = await import('/src/missions/lessonlay2.ts');
    if (how === 'course:leave') {
      pick = id === 'adv2' ? drv.laneDriver('wide') : id === 'adv1' ? (car) => ({ steer: car.y > 30 ? 0.6 : 0, throttle: 1 })
        : id === 'adv3' ? () => ({ throttle: 1 }) : () => ({ throttle: 0.6, steer: 0.4 });
    } else if (id === 'adv1') pick = drv.pathDriver('dab');
    else if (id === 'adv2') pick = drv.laneDriver('good', 10);
    else if (id === 'adv3') pick = drv.delayedOf(drv.ringDriver(12.5, 0.45, 'good', 8.5), 0.2);
    else pick = drv.lapDriver(lay2.NIGHT2_ROUTE, 13.4);
  } else if (id === 'adv1') pick = how === 'path' ? drv.pathDriver('dab') : drv.skidDriver(how === 'mix' ? (tune[1] > 0.5 ? 'hb' : 'stab') : how);
  else if (id === 'adv2') pick = drv.boxDriver('good');
  else if (id === 'adv3') pick = drv.delayedOf(drv.ringDriver(tune[0], tune[1], 'good', tune[2] || tune[0]), 0.2);
  else {
    const auto = await import('/src/ai/autodrive.ts');
    const auto2 = auto.createAutoDriver(drv.routeSubtrack());
    pick = drv.nightDriver((car) => auto2.drive(car, 1 / 120), 'good');
  }
  const memo = {}, state = { last: -1, out: {}, steps: 0, frames: 0 };
  window.__ctl = state;
  window.__trace = [];
  window.__fps = 0;
  { let n = 0, t0 = performance.now(); const tick = () => { n++; const now = performance.now(); if (now - t0 >= 2000) { window.__fps = Math.round(n * 1000 / (now - t0)); n = 0; t0 = now; } requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
  const compute = () => {
    const t = engine.missionSeconds();
    if (t === state.last) return state.out;
    state.last = t; state.steps++;
    state.out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, ...pick(game.car, t, memo, engine.lessonStateNow() || {}) };
    if (state.steps % 60 === 1) {
      const car = game.car, co = Math.cos(car.heading), si = Math.sin(car.heading);
      const slip = Math.atan2(-car.vx * si + car.vy * co, Math.max(1, car.vx * co + car.vy * si)) * 57.3;
      (window.__trace ||= []).push([t.toFixed(1), car.x.toFixed(0), car.y.toFixed(0), Math.hypot(car.vx, car.vy).toFixed(1), slip.toFixed(0), state.out.steer.toFixed(2), state.out.throttle.toFixed(2), (state.out.brake || 0).toFixed(2), (car.wheelSurf || []).map((w) => (w && w.id ? w.id.slice(0, 4) + (w.mu ? w.mu.toFixed(2) : '') : '-')).join('/')].join(' '));
    }
    return state.out;
  };
  game.input.update = () => {
    state.frames++;
    return { get steer() { return compute().steer; }, get throttle() { return compute().throttle; },
      get brake() { return compute().brake; }, get handbrake() { return compute().handbrake; },
      get reverse() { return compute().reverse || 0; }, shiftUp: false, shiftDown: false };
  };
}, [lesson, TUNES[tryNo % TUNES.length], process.env.PLAN ? process.env.PLAN.split(',')[tryNo % process.env.PLAN.split(',').length] : process.env.DRIVER || 'good']);
async function waitRead(maxMs = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (await page.evaluate(() => window.__ctl && window.__ctl.steps > 0)) return true;
    await page.waitForTimeout(250);
  }
  return false;
}
/** What the lesson's reader holds now: the longest slide, the way round, the time, why it ended. */
const reading = () => page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), les = eng.lessonStateNow(), car = window.__game.car;
  const { LEVEL } = await import('/src/world/state.ts');
  const standing = [...(LEVEL.props || []), ...(LEVEL.solids || [])].map((one) => [one.kind || one.type || 'solid', one.x ?? one.cx, one.y ?? one.cy]).filter((one) => one[1] !== undefined && Math.hypot(one[1] - car.x, one[2] - car.y) < 12).map((one) => [one[0], +one[1].toFixed(0), +one[2].toFixed(0), +Math.hypot(one[1] - car.x, one[2] - car.y).toFixed(1)]).slice(0, 6);
  if (!les) return 'none';
  const keep = ['catches', 'started', 'peak', 'best', 'slideS', 'wt', 'orbit', 'caught', 'stopped', 'idx', 'turns', 'offS', 'chain'];
  const mem = Object.fromEntries(keep.filter((key) => key in les.mem).map((key) => [key, +Number(les.mem[key]).toFixed(2)]));
  return JSON.stringify({ t: +les.t.toFixed(1), done: les.done, fail: les.fail && les.fail.key, mem,
    surface: car.surface && car.surface.id, mu: car.surface && +car.surface.mu.toFixed(2), hits: car.dmgHits || 0,
    standing,
    at: [+car.x.toFixed(1), +car.y.toFixed(1)], speed: +Math.hypot(car.vx, car.vy).toFixed(1),
    nearest: (window.__game.cones.list || []).map((one) => [one.kind, +Math.hypot(one.x - car.x, one.y - car.y).toFixed(1), +one.x.toFixed(0), +one.y.toFixed(0), one.moved ? 'moved' : one.down > 0.5 ? 'down' : 'stands']).sort((one, two) => one[1] - two[1]).slice(0, 3),
    fps: window.__fps || null,
    stepsPerFrame: window.__ctl ? +(window.__ctl.steps / Math.max(1, window.__ctl.frames)).toFixed(1) : null });
});
/** The pan: surface and mu under a grid, the room from the stop point, and what stands near the car's end. */
const panSurvey = () => page.evaluate(async () => {
  const { groundAt } = await import('/src/world/wear.ts');
  const rows = [];
  for (let y = 56; y <= 136; y += 8) {
    let row = String(y).padStart(4) + ' ';
    for (let x = -140; x <= -60; x += 8) { const g = groundAt(x, y).surface; row += (g.id === 'puddle' || /pud|wet/.test(g.id) ? 'W' : g.id === 'tarmac' ? 'T' : g.id.startsWith('grass') ? 'g' : '?') + ' '; }
    rows.push(row);
  }
  const ids = new Set();
  for (let y = 50; y <= 140; y += 5) for (let x = -145; x <= -55; x += 5) { const g = groundAt(x, y).surface; ids.add(g.id + ' mu ' + g.mu.toFixed(2)); }
  return rows.join('\n') + '\nsurfaces seen: ' + [...ids].join(' | ');
});
const START_GAS = { adv3: 'ring', adv1: 'road', adv4: 'lap' };
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
await tap(/^EVENTS/); await tap(/^LICENCES/);
await tap(/ADVANCED (LICENCE|DRIVING)/);
await tap(TITLE[LESSON], 500);
await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
if (LESSON === 'adv1') console.log('PAN GROUND (W wet, T tarmac, g grass; x -140..-60 step 8, y 56..136 step 8)\n' + (await panSurvey()));
const out = [];
for (let tryNo = 0; tryNo < TRIES; tryNo++) {
  if (tryNo > 0) {
    await driveOnce(LESSON, tryNo);
    await tap(/RETRY/, 500);
  }
  const isUp = await waitGuide(90000);
  if (tryNo === 0) { await driveOnce(LESSON, 0); await shot(LESSON + '-pass-start'); }
  await closeAll();
  const read = await waitRead();
  // (the LIGHTS button, only when the lights are off: they stay on across a retry, as a player sees)
  if (LESSON === 'adv4' && !(await page.evaluate(() => !!window.__game.car.lightsOn))) {
    await page.touchscreen.tap(93, 814);
  }
  const t0 = Date.now();
  let sheet = '';
  while (Date.now() - t0 < Number(process.env.TRYCAP || 300) * 1000) {
    await page.waitForTimeout(500);
    sheet = await text();
    if (/TICKED|NOT YET|PASSED|RETRY/.test(sheet)) break;
  }
  const info = await reading();
  // (a try that did not end in its cap: the RESET button ends it as a player's would, the sheet comes)
  if (!/NOT YET|PASSED|TICKED/.test(sheet)) { await page.touchscreen.tap(115, 28); await page.waitForTimeout(2500); }
  if (process.env.TRACE) console.log('TRACE t x y speed slip steer throttle brake ground\n' + (await page.evaluate(() => (window.__trace || []).join('\n'))));
  const verdict = /PASSED|TICKED/.test(sheet) && !/NOT PASSED|NOT YET|FAILED/.test(sheet) ? 'PASS' : 'FAIL';
  console.log(LESSON, 'TRY', tryNo + 1, verdict, '| goal card up', !!isUp, '| driver read', read, '| tune', JSON.stringify(TUNES[tryNo % TUNES.length]), '|', info, '|', sheet.slice(0, 330));
  out.push(verdict);
  await page.waitForTimeout(1500);
}
console.log(LESSON, 'TRIES', out.join(' '), 'passes', out.filter((v) => v === 'PASS').length, 'of', TRIES);
console.log('page errors:', errors.length);
await browser.close(); server.stop(); process.exit(0);
