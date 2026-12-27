// _nearwalk.mjs - THE TEACHER'S NEAR LINES DRIVEN IN THE GAME: from the menu, the stop lesson (tc1)
// and the slalom (tc6) stopped short of the box and past it, the ring lap (tc2) with a wheel off.
// The car is driven by the keys, by a small driver in the page. Logged: each line of the teacher's
// box and each voice clip with the time, the car's place, and whether a clip cut the one before it.
//   node tools/scratch/_nearwalk.mjs            (SETS=tc1,tc6,tc2)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser, extraQuery } from '../lib/browser.mjs';
import { LINK_NAMES } from './n28-link.mjs';
const OUT = 'tools/scratch/nearwalk';
mkdirSync(OUT, { recursive: true });
const NAMES = [...new Set([...LINK_NAMES, 'advlessons2'])];
const LINK = NAMES.map((name) => '&' + name + '=1').join('') + '&menu=1&loadscreen=0&rules=1' + extraQuery();
const TITLE = { tc1: /PULL AWAY/, tc6: /CONE SLALOM/, tc2: /A LAP WITHOUT/ };
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
const server = await startServer(), browser = await launchBrowser({ args: ['--mute-audio'] });
const save = { v: 1, diff: 'game', money: 2000, rep: 25, licences: ['driving'], tried: true, started: true,
  owned: [{ id: 'c1', carId: 'yawris-xp90', condition: 'good', levels: { engine: 3, body: 3, suspension: 3,
    drivetrain: 3, quality: 8 } }], done: ['tc1', 'tc2', 'tc3', 'tc4', 'tc6', 'tc5', 'hw-first'],
  market: { seed: 4242, bought: [], saved: [] } };
let errors = 0;

/** In the page: the driver and the log. */
async function install() {
  const eng = await import('/src/missions/engine.ts'), sfx = await import('/src/audiosfx.ts');
  const st = await import('/src/game/state.ts');
  const near = window.__near = { log: [], plan: null, at: 0, clips: {}, held: new Set(), seenSfx: performance.now() };
  const press = (key, isOn) => {
    if (near.held.has(key) === isOn) return;
    if (isOn) near.held.add(key); else near.held.delete(key);
    dispatchEvent(new KeyboardEvent(isOn ? 'keydown' : 'keyup', { key }));
  };
  near.free = () => { for (const key of [...near.held]) press(key, false); };
  const where = () => { const car = window.__game.car;
    return 'x ' + car.x.toFixed(2) + ' y ' + car.y.toFixed(2) + ' ' + Math.hypot(car.vx, car.vy).toFixed(2) + ' m/s'; };
  const note = (kind, text) => near.log.push({ t: performance.now(), run: +eng.missionSeconds().toFixed(1), kind, text, where: where() });
  near.note = note;
  const offCount = (car) => (car.wheelSurf || []).filter((one) => one && one.id !== undefined && one.id !== 'tarmac').length;
  function drive() {
    const car = window.__game.car, plan = near.plan;
    if (!plan || st.shared.guide.active || st.shared.mode !== 'session') { near.free(); return; }
    const fwd = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
    if (plan.edge) {
      plan.from ??= performance.now();
      // (the ring, once the opening lines are over: drift right till a wheel is off, then back)
      if (offCount(car) && !plan.offAt) { plan.offAt = performance.now(); note('DRIVER', 'a wheel is off'); }
      if (plan.offAt && !offCount(car) && !plan.onAt) { plan.onAt = performance.now(); note('DRIVER', 'all wheels back on'); }
      const since = plan.offAt ? performance.now() - plan.offAt : -1;
      const aim = plan.onAt && performance.now() - plan.onAt > 700 ? 0 : plan.offAt ? -0.35
        : performance.now() - plan.from > 12500 ? 0.18 : 0;
      press('w', fwd < 2.5); press('s', false);
      press('d', car.heading < aim - 0.04); press('a', car.heading > aim + 0.04);
      if (since > 5000) { near.plan = null; near.free(); note('DRIVER', 'done'); }
      return;
    }
    if (plan.back) {
      press('w', false); press('s', false);
      const left = car.x - plan.back;
      press('z', left > 0.35 && fwd > -1);
      if (left <= 0.35) press('s', Math.abs(fwd) > 0.1);
      if (left <= 0.35 && Math.abs(fwd) <= 0.1) { near.plan = null; near.free(); note('DRIVER', 'stopped'); }
      return;
    }
    // (the slalom: along the wave round the cones, 4.5 m on)
    if (plan.wave && car.x < 113) {
      const aheadX = car.x + 4.5, amp = 3.3 * Math.min(1, Math.max(0, (aheadX - 36) / 10));
      let turn = Math.atan2(100 - amp * Math.cos(Math.PI * (aheadX - 50) / 14) - car.y, 4.5) - car.heading;
      turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      press('a', turn < -0.05); press('d', turn > 0.05); press('w', fwd < 2.8); press('s', fwd > 3.6);
      return;
    }
    const pts = plan.pts;
    while (plan.i < pts.length - 1 && Math.hypot(pts[plan.i][0] - car.x, pts[plan.i][1] - car.y) < 3) plan.i++;
    const isLast = plan.i === pts.length - 1, goal = pts[plan.i];
    // (on the last leg it aims along the lane, 6 m on)
    const aimX = isLast ? car.x + 6 : goal[0], aimY = goal[1];
    let off = Math.atan2(aimY - car.y, aimX - car.x) - car.heading;
    off = Math.atan2(Math.sin(off), Math.cos(off));
    press('a', off < -0.06); press('d', off > 0.06);
    const left = goal[0] - car.x;
    const want = isLast ? Math.max(0, Math.min(plan.v, Math.sqrt(Math.max(0, 2 * 1.5 * left)))) : plan.v;
    if (isLast && left < 0.12) {
      press('w', false); press('a', false); press('d', false); press('s', fwd > 0.1);
      if (fwd <= 0.1) { near.plan = null; near.free(); note('DRIVER', 'stopped'); }
      return;
    }
    press('w', fwd < want - 0.3 || (fwd < 0.5 && left > 0.12)); press('s', fwd > want + 0.4);
  }
  let shown = null;
  near.timer = setInterval(() => {
    drive();
    const line = eng.examinerLine();
    if (line !== shown) { shown = line; note('BOX', line === null ? '-' : eng.examinerTitle() + ': ' + line); }
    for (const one of sfx.SFX_LOG) if (one.at > near.seenSfx) {
      near.seenSfx = one.at;
      if (one.event.startsWith('instructor-')) near.log.push({ t: one.at, run: +eng.missionSeconds().toFixed(1), kind: 'VOICE', text: one.event.slice(11), where: where() });
    }
  }, 15);
}

const lengths = new Map();
/** @returns the clip's length, s */
async function lengthOf(page, event) {
  if (!lengths.has(event)) {
    const file = event.replace('-', '/') + '.mp3';
    lengths.set(event, await page.evaluate(async (path) => {
      const data = await (await fetch('/assets/instructor/' + path)).arrayBuffer();
      return (await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data)).duration;
    }, file));
  }
  return lengths.get(event);
}
/** Prints the log so far and clears it. */
async function printLog(page, title) {
  const log = await page.evaluate(() => { const out = window.__near.log; window.__near.log = []; return out; });
  console.log('  -- ' + title);
  let last = null;
  const t0 = log.length ? log[0].t : 0;
  for (const one of log) {
    let extra = '';
    if (one.kind === 'VOICE') {
      const long = await lengthOf(page, one.text);
      if (last && one.t < last.t + last.long * 1000 - 60) extra = ' | CUTS the clip before it, ' + ((last.t + last.long * 1000 - one.t) / 1000).toFixed(1) + ' s from its end';
      last = { t: one.t, long };
      extra = ' (' + long.toFixed(1) + ' s)' + extra;
    }
    console.log('  ' + ((one.t - t0) / 1000).toFixed(1).padStart(5) + ' s  run ' + String(one.run).padStart(5) + '  ' + one.kind.padEnd(6) + ' ' + one.text + extra + '   [' + one.where + ']');
  }
}

async function open(name) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await context.addInitScript((arg) => {
    if (localStorage.getItem('carsim.story.v1')) return;
    localStorage.setItem('carsim.story.v1', JSON.stringify({ v: 1, backedOut: true, save: arg }));
    localStorage.setItem('carsim.clock.v1', String(9 * 86400 + 12 * 3600));
  }, save);
  const page = await context.newPage();
  page.on('pageerror', (err) => { errors++; console.log('PAGE ERROR', (err.stack || String(err)).split('\n').slice(0, 3).join(' | ')); });
  await page.goto(`${server.url}/?touch=1${LINK}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 400000, polling: 200 });
  await page.waitForTimeout(3000);
  const at = { page, context };
  at.text = () => page.evaluate(() => (document.querySelector('#menu')?.innerText || '').replace(/\s+/g, ' ').slice(0, 330));
  at.tap = async (words, wait = 1300) => {
    const button = page.locator('#menu button:visible', { hasText: words }).first();
    await button.waitFor({ timeout: 120000 });
    await page.waitForTimeout(700);   // (the ghost-click guard: no tap within 500 ms of a new screen)
    await button.dispatchEvent('click');
    await page.waitForTimeout(wait);
  };
  at.guide = () => page.evaluate(async () => {
    const guide = (await import('/src/game/state.ts')).shared.guide, next = guide.last && guide.last.nextB;
    return { active: !!guide.active, next: next ? { x: next.x + next.w / 2, y: next.y + next.h / 2 } : null };
  });
  /** Closes the cards that are up, or come up within some seconds. @returns how many taps */
  at.cards = async (maxS) => {
    const t0 = Date.now(); let taps = 0;
    while (Date.now() - t0 < maxS * 1000) {
      const now = await at.guide();
      if (now.active && now.next) { await page.waitForTimeout(700); await page.touchscreen.tap(now.next.x, now.next.y); taps++; }
      else if (taps) { await page.waitForTimeout(700); if (!(await at.guide()).active) break; }
      await page.waitForTimeout(300);
    }
    return taps;
  };
  /** Drives a plan to its end, closing a hint card on the way. */
  at.drive = async (plan, maxS = 90) => {
    await page.evaluate((arg) => { window.__near.plan = { i: 0, ...arg }; }, plan);
    const t0 = Date.now();
    while (Date.now() - t0 < maxS * 1000) {
      const now = await at.guide();
      if (now.active && now.next) { await page.waitForTimeout(700); await page.touchscreen.tap(now.next.x, now.next.y); }
      if (await page.evaluate(() => !window.__near.plan)) return true;
      if (/RETRY/.test(await at.text())) { await page.evaluate(() => { window.__near.plan = null; window.__near.free(); }); return false; }
      await page.waitForTimeout(200);
    }
    console.log('  the driver did not get there'); await page.evaluate(() => { window.__near.plan = null; window.__near.free(); });
    return false;
  };
  at.wait = (seconds) => page.waitForTimeout(seconds * 1000);
  at.shot = (tag) => page.screenshot({ path: `${OUT}/${name}-${tag}.png`, timeout: 200000 });
  at.reset = async () => {
    await page.evaluate(() => { window.__near.plan = null; window.__near.free(); window.__near.note('DRIVER', 'RESET tapped'); });
    await page.touchscreen.tap(115, 28);
    let cards = false;
    for (let i = 0; i < 16; i++) { await page.waitForTimeout(500); cards = cards || (await at.guide()).active; }
    const place = await page.evaluate(() => window.__game.car.x.toFixed(1) + ', ' + window.__game.car.y.toFixed(1));
    console.log('  RESET: a card came up', cards, '| the sheet', /RETRY/.test(await at.text()), '| car at', place);
  };
  await at.tap(/^STORY$/);
  await page.waitForFunction("document.querySelector('.hmenu')", null, { timeout: 400000, polling: 200 });
  await at.wait(3.5);
  await at.tap(/^EVENTS/); await at.tap(/^LICENCES/);
  if (await page.locator('#menu button:visible', { hasText: /DRIVING LICENCE/ }).count()) await at.tap(/DRIVING LICENCE/);
  await at.tap(TITLE[name], 500);
  await page.waitForFunction(() => window.__game.mode === 'session', null, { timeout: 300000, polling: 200 });
  await page.evaluate(install);
  console.log('  start: cards closed with', await at.cards(40), 'taps');
  return at;
}
const OUTWAY = [[-176, -94], [-173, -99], [-167, -100.5], [-158, -100], [-145, -100]];
const sets = {
  tc1: async (at) => {
    for (const round of [1, 2, 3]) {
      await at.drive({ pts: [...OUTWAY, [-127.6, -100]], v: 5 });
      await at.wait(12);
      if (round === 1) await at.shot('short');
      await printLog(at.page, 'try ' + round + ': stopped SHORT of the box, 9 s');
      if (round === 3) break;
      if (round === 1) {
        await at.drive({ pts: [[-125.2, -100]], v: 1.5 });
        await at.wait(4);
        await printLog(at.page, 'did what he said: rolled in and stopped');
        console.log('  sheet:', await at.text());
        await at.tap(/RETRY/); console.log('  RETRY: goal card taps', await at.cards(40));
      } else { await at.reset(); await printLog(at.page, 'RESET, 8 s'); }
    }
    await at.reset(); await printLog(at.page, 'RESET again, 8 s');
    await at.drive({ pts: [...OUTWAY, [-123.15, -100]], v: 5 }); await at.wait(6);
    await printLog(at.page, 'stopped with the nose 0.65 m over the far end');
    console.log('  sheet:', await at.text());
    await at.tap(/RETRY/); await at.cards(40);
    await at.drive({ pts: [...OUTWAY, [-121.5, -100]], v: 5 }); await at.wait(5);
    await at.shot('overrun'); await printLog(at.page, 'drove PAST the box'); console.log('  sheet:', await at.text());
  },
  tc6: async (at) => {
    for (const round of [1, 2]) {
      await at.drive({ wave: true, pts: [[118, 100], [round === 1 ? 132.6 : 137.4, 100]], v: 3.5 }, 150);
      await at.wait(9);
      await printLog(at.page, 'try ' + round + ': stopped ' + (round === 1 ? 'SHORT' : 'PAST'));
      if (round === 1) {
        await at.drive({ pts: [[137.4, 100]], v: 1.5 }); await at.wait(9); await at.shot('past');
        await printLog(at.page, 'rolled on, stopped just PAST it, 9 s');
        await at.drive({ back: 135.3 }); await at.wait(4);
        await printLog(at.page, 'R held, back into the box'); console.log('  sheet:', await at.text());
        await at.tap(/RETRY/); console.log('  RETRY: goal card taps', await at.cards(40));
      } else { await at.reset(); await printLog(at.page, 'RESET, 8 s'); }
    }
  },
  tc2: async (at) => {
    for (const round of [1, 2]) {
      await at.drive({ edge: true }, 40); await at.wait(6);
      await printLog(at.page, 'try ' + round + ': a wheel off the road'); console.log('  sheet:', await at.text());
      if (/RETRY/.test(await at.text())) { await at.tap(/RETRY/); await at.cards(40); } else await at.reset();
      await printLog(at.page, 'started again');
    }
  },
};
for (const name of (process.env.SETS || 'tc1,tc6,tc2').split(',')) {
  console.log('=== ' + name);
  let at = null;
  try { at = await open(name); await sets[name](at); } catch (err) { console.log('STOPPED', String(err).slice(0, 300), at ? await at.text() : ''); }
  if (at) await at.context.close();
}
console.log('page errors:', errors);
await browser.close(); server.stop(); process.exit(0);
