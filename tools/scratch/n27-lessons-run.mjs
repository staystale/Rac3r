// n27-lessons-run.mjs - THE REBUILT ADVANCED LESSONS (?advlessons2) IN THE REAL GAME: each lesson is
// started from the LICENCES checklist and driven from its real start with controls only (the game's
// input is replaced by a getter worked out once per physics step; nothing sets the car's place,
// speed or lights). A style list per lesson (good, a miss, a lazy driver) with the result of each
// and pictures at 390x844 and 844x390 of the briefing and key moments in tools/scratch/n27a/.
//   set RAC3R_QUERY=advlicence=1,advlessons2=1,rules=1&& node tools/scratch/n27-lessons-run.mjs
// env: ONLY=adv1,adv2  PLAN="adv1:good,early;adv2:good" (default: the four, good x TRIES)  TRIES=3
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
const OUT = new URL('./n27a/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
mkdirSync(OUT, { recursive: true });
const UP = { width: 390, height: 844 }, WIDE = { width: 844, height: 390 };
const LINK = ('story storyhub storybank storymoney storycosts streetraces careerramp storyevents '
  + 'storypaint hwbonus homeclock').split(' ').map((name) => '&' + name + '=1').join('')
  + '&menu=1&loadscreen=0' + extraQuery();
const TRIES = Number(process.env.TRIES || 3);
const PLAN = (process.env.PLAN || `adv1:${'good,'.repeat(TRIES)}early,lazy;adv2:${'good,'.repeat(TRIES)}lazy;`
  + `adv3:${'good,'.repeat(TRIES)}lazy;adv4:${'good,'.repeat(TRIES)}nolights,lazy`).split(';')
  .filter(Boolean).map((part) => { const [id, list] = part.split(':'); return [id, list.split(',').filter(Boolean)]; })
  .filter(([id]) => !process.env.ONLY || process.env.ONLY.split(',').includes(id));
const TITLE = { adv1: /SKID CONTROL/, adv2: /HANDBRAKE TURNS/, adv3: /DRIFT CONTROL/, adv4: /NIGHT AND WET/ };
const errors = [];
setTimeout(() => { console.log('TIMEOUT', errors.join(' | ')); process.exit(2); }, 870000);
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
page.on('pageerror', (err) => { errors.push(String(err)); console.log('PAGE ERROR', err.stack || String(err)); });
await page.goto(`${server.url}/?touch=1${LINK}`);
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000 });
await page.waitForTimeout(3000);
const text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 1200));
async function shot(name) {
  for (const [tag, size] of [['up', UP], ['short', { width: 390, height: 660 }], ['wide', WIDE]]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(700);
    await page.screenshot({ path: OUT + name + '-' + tag + '.png', timeout: 200000 });
  }
  await page.setViewportSize(UP);
}
async function tap(words, wait = 1200) {
  await page.locator('#menu button:visible', { hasText: words }).first().click({ timeout: 120000, noWaitAfter: true });
  await page.waitForTimeout(wait);
}
const inSession = async () => {
  await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
  await page.waitForTimeout(3000);
};
/** Closes the walkthrough cards if they are up (a picture of each first when pic is given). */
async function cards(pic) {
  for (let i = 0; i < 6; i++) {
    const active = await page.evaluate(() => window.__game.guideActive?.() ?? null);
    const up = await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.active);
    if (!up) return i;
    if (pic) await shot(pic + '-card' + (i + 1));
    await page.evaluate(async () => { const g = (await import('/src/game/state.ts')).shared.guide; g.key('enter'); });
    await page.waitForTimeout(500);
    void active;
  }
  return 6;
}
/** Waits (up to maxMs) for the walkthrough to come up: it opens after the fly-in lands. */
async function waitCards(maxMs = 45000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.active)) return true;
    await page.waitForTimeout(300);
  }
  return false;
}
/** Closes the cards by tapping their NEXT / DONE button as a player does (the key if no button). */
async function closeCards(pic) {
  for (let i = 0; i < 6; i++) {
    const box = await page.evaluate(async () => {
      const guide = (await import('/src/game/state.ts')).shared.guide;
      if (!guide.active) return 'closed';
      const next = guide.last && guide.last.nextB;
      return next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null;
    });
    if (box === 'closed') return i;
    if (pic) await shot(pic + '-card' + (i + 1));
    if (box) await page.touchscreen.tap(box.x, box.y);
    else await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.key('enter'));
    await page.waitForTimeout(600);
  }
  return 6;
}
/** Waits until the game has read the driver (its first step with it). */
async function waitRead(maxMs = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxMs) {
    if (await page.evaluate(() => window.__ctl && window.__ctl.steps > 0)) return true;
    await page.waitForTimeout(250);
  }
  return false;
}
const isSheet = (words) => /TICKED|NOT YET|PASSED|ACCEPT|RETRY/.test(words);
/** Replaces the game's input with a per-step driver. */
const TUNES = [[12.5, 0.45], [13, 0.45], [12, 0.6], [11, 0.3], [12.5, 0.6], [14, 0.45], [10.5, 0.6],
  [13, 0.3], [12, 0.3], [14, 0.6]];
let attempt = 0;
const driveOnce = (lesson, style) => page.evaluate(async ([id, how, tune]) => {
  const game = window.__game, engine = await import('/src/missions/engine.ts');
  const drv = await import('/tools/scratch/n27drivers.mjs');
  const dt = 1 / 120;
  let pick;
  if (id === 'adv1') pick = drv.skidDriver(how);
  else if (id === 'adv2') pick = drv.boxDriver(how);
  else if (id === 'adv3') {
    pick = how === 'spin' ? drv.ringDriver(12, 'spin') : how === 'lazy'
      ? drv.ringDriver(tune[0], tune[1], 'lazy')
      : drv.delayedOf(drv.ringDriver(tune[0], tune[1], 'good'), 0.2);
  }
  else {
    const auto = await import('/src/ai/autodrive.ts');
    const auto2 = auto.createAutoDriver(drv.routeSubtrack());
    pick = drv.nightDriver((car) => auto2.drive(car, dt), how);
  }
  const memo = {}, state = { last: -1, out: {}, steps: 0, frames: 0 };
  window.__ctl = state;
  const compute = () => {
    const t = engine.missionSeconds();
    if (t === state.last) return state.out;
    state.last = t; state.steps++;
    const own = pick(game.car, t, memo, {});
    state.out = { steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0, ...own };
    return state.out;
  };
  game.input.update = () => {
    state.frames++;
    return { get steer() { return compute().steer; }, get throttle() { return compute().throttle; },
      get brake() { return compute().brake; }, get handbrake() { return compute().handbrake; },
      get reverse() { return compute().reverse || 0; }, shiftUp: false, shiftDown: false };
  };
}, [lesson, style, TUNES[(attempt) % TUNES.length]]);
/** Installs the driver; again while the game has not read it (a slow start replaces the input). */
async function drive(lesson, style) {
  for (let i = 0; i < 8; i++) {
    await driveOnce(lesson, style);
    await page.waitForTimeout(2500);
    const steps = await page.evaluate(() => window.__ctl.steps);
    if (steps > 0 || await page.evaluate(async () => (await import('/src/game/state.ts')).shared.guide.active)) break;
  }
  attempt++;
}
const snapshot = () => page.evaluate(async () => {
  const eng = await import('/src/missions/engine.ts'), les = eng.lessonStateNow(), car = window.__game.car;
  const i = window.__game.in || {};
  if (!les) return 'none';
  const mem = Object.fromEntries(Object.entries(les.mem).filter(([key]) => !key.startsWith('said-')).map(([key, v]) => [key, +Number(v).toFixed(2)]));
  return JSON.stringify({ t: +les.t.toFixed(1), x: +car.x.toFixed(1), y: +car.y.toFixed(1), hd: Math.round(car.heading * 57.3), v: +Math.hypot(car.vx, car.vy).toFixed(1), steer: +(i.steer ?? 0).toFixed(2), hb: i.handbrake ? 1 : 0, hits: car.dmgHits || 0, fail: les.fail && les.fail.key, mem });
});
async function watch(tag, maxMs = 330000) {
  const t0 = Date.now();
  let last = null, pics = 0;
  while (Date.now() - t0 < maxMs) {
    await page.waitForTimeout(250);
    if (isSheet(await text())) break;
    if (Date.now() - (watch.logAt ?? 0) > 3000) {
      watch.logAt = Date.now();
      console.log('  LES', await snapshot());
      console.log('  CAR', await page.evaluate(() => { const car = window.__game.car, ctl = window.__ctl;
        return [car.x, car.y, Math.hypot(car.vx, car.vy)].map((v) => v.toFixed(1)).join(' ') + ' steps ' + ctl.steps + ' frames ' + ctl.frames; }));
    }
    const line = await page.evaluate(async () => (await import('/src/missions/engine.ts')).examinerLine());
    if (line !== last && line) {
      console.log('  LINE', ((Date.now() - t0) / 1000).toFixed(1), line);
      if (pics < 2 && process.env.PICS) { pics++; await shot(tag + '-line' + pics); }
    }
    last = line;
  }
  await page.waitForTimeout(1200);
}
await tap(/^STORY$/);
await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000 });
await page.waitForTimeout(3500);
const results = [];
let isFirstLesson = true;
for (const [id, styles] of PLAN) {
  if (isFirstLesson) { await tap(/^EVENTS/); await tap(/^LICENCES/); }
  isFirstLesson = false;
  await tap(/ADVANCED LICENCE/);
  await tap(TITLE[id], 500);
  await inSession();
  let first = true;
  for (const style of styles) {
    if (!first) {
      // (the new driver is in place before the restart; the game is read only once the cards close)
      await driveOnce(id, style);
      attempt++;
      await tap(/RETRY|AGAIN/, 500);
      await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
    } else {
      await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 200000 }).catch(() => {});
      const isUp = await waitCards();
      console.log('CARDS up before the start:', isUp);
      if (process.env.PICS) await shot(id + '-start');
      await drive(id, style);
    }
    first = false;
    const upAgain = await waitCards(45000);
    const shown = await closeCards(process.env.PICS && upAgain ? id + '-brief-' + style : null);
    console.log('CARDS closed after', shown, 'taps; driver read:', await waitRead());
    // (the real LIGHTS button, tapped as a player taps it; a keyboard press would swap the input)
    if (id === 'adv4' && style === 'good') await page.touchscreen.tap(93, 814);
    await watch(id + '-' + style);
    console.log('  LES END', await snapshot());
    const sheet = await text();
    console.log('RESULT', id, style, 'tune', TUNES[(attempt - 1) % TUNES.length].join('/'), '|', sheet.slice(0, 260));
    results.push([id, style, /TICKED|PASSED/.test(sheet) ? 'PASS' : 'FAIL']);
    if (process.env.PICS) await shot(id + '-' + style + '-sheet');
  }
  await tap(/HOME|BACK/, 3000);
}
console.log('PICTURES IN', process.cwd() + '\\tools\\scratch\\n27a');
console.log('SUMMARY');
for (const [id, style, res] of results) console.log(' ', id, style, res);
console.log('page errors:', errors.length, errors.join(' | '));
await browser.close(); server.stop(); process.exit(errors.length ? 1 : 0);
