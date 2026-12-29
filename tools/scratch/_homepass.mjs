// _homepass.mjs - the cars that pass a Story home (?homepass): for each home, with the switch off
// and on, the whole frame's cost (the rAF callback: sim and draw) and, with it on, what passes in a
// watch of SECONDS: how often a car comes into view, most in view at once, the least speed while in
// view, the closest it came to a parked car or yours (m between middles), the roaming stats.
// node tools/scratch/_homepass.mjs [ids flat,terrace,semi,detached,caravan] [seconds 90]
// env: GAME=1 counts SECONDS in the game's own clock (a slow PC runs it slower than the wall), CARS=6 EXTRA=&night=1 SIZE=390x844; ONLY_ON=1 skips the switch-off run; MOVING=n and GAP=min,max (s, or 0) rewrite the cars on the
// move and the rest out of view for this run only (the numbers of PASSERS otherwise)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const IDS = (process.argv[2] || 'flat,terrace,semi,detached').split(',');
const SECONDS = Number(process.argv[3]) || 90, CARS = Number(process.env.CARS || 6);
const [WIDTH, HEIGHT] = (process.env.SIZE || '390x844').split('x').map(Number);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 17 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: CARS }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair',
    levels: stockLevels(POOL[(i * 5) % POOL.length]), uses: i * 3 })) } };
/**
 * SHOT=1: a picture (shots/homepass-<id>.png) the moment a roaming car is well in view (SHOTCOP=1:
 * a police car with its blues on).
 * @param page the page
 * @param id the home
 */
async function takeShot(page, id) {
  mkdirSync('shots', { recursive: true });
  const tag = process.env.SHOTTAG ? '-' + process.env.SHOTTAG : '';
  if (process.env.SHOTANY) {
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `shots/homepass-${id}${tag}.png` });
    return;
  }
  const want = process.env.SHOTPARKED ? 'parked' : process.env.SHOTCOP ? 'cop' : 'any';
  for (let tries = 0; tries < 800; tries++) {
    const ready = await page.evaluate((kind) => {
      const game = window.__game, world = game.traffic.roamWorld && game.traffic.roamWorld();
      const view = game.renderer;
      return !!world && world.cars.some((roam) => {
        const x = view.toScreenX(roam.car.x), y = view.toScreenY(roam.car.y);
        if (kind === 'parked') return roam.parkedAt > 0 && !roam.isLeaving && x > 0 && x < view.W
          && y > 0.1 * view.H && y < 0.62 * view.H;
        if (kind === 'cop') return roam.isCop && roam.car.blues && x > 0 && x < view.W
          && y > 0.1 * view.H && y < 0.62 * view.H;
        return x > 40 && x < view.W - 40 && y > 0.14 * view.H && y < 0.6 * view.H;
      });
    }, want);
    if (ready) {
      // (the blues flash at 160 ms: four looks 70 ms apart, the police car cropped close)
      for (let look = 1; look <= (process.env.SHOTCOP ? 4 : 1); look++) {
        const clip = process.env.SHOTCOP ? await page.evaluate(() => {
          const game = window.__game, view = game.renderer, roam = game.traffic.roamWorld();
          const cop = roam.cars.find((one) => one.isCop);
          return cop ? { x: Math.max(0, view.toScreenX(cop.car.x) - 50),
            y: Math.max(0, view.toScreenY(cop.car.y) - 50), width: 100, height: 100 } : null;
        }) : null;
        const name = `shots/homepass-${id}${process.env.SHOTCOP ? '-cop' : ''}${tag}`;
        await page.screenshot({ path: process.env.SHOTCOP ? `${name}-${look}.png` : `${name}.png` });
        if (clip) await page.screenshot({ path: `${name}-crop${look}.png`, clip });
        await page.waitForTimeout(70);
      }
      return;
    }
    await page.waitForTimeout(150);
  }
  console.log(id, 'no picture: nothing came into view');
}

const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
// A HARD END: whatever happens (a timeout, a throw, a hang) the browser and the server are closed
// and the process exits by itself, HARD_S seconds at the most (default 540), so no leftover
// holds the job's port
const closeAll = async (code) => {
  // (a browser that will not close must not keep the process: it is given 5 s)
  await Promise.race([browser.close().catch(() => {}), new Promise((done) => setTimeout(done, 5000))]);
  try { server.stop?.(); } catch { /* (gone) */ }
  process.exit(code);
};
setTimeout(() => { console.log('HARD END: time limit'); closeAll(3); },
  (Number(process.env.HARD_S) || 540) * 1000);
for (const kind of ['uncaughtException', 'unhandledRejection']) {
  process.on(kind, (err) => { console.log('FAILED', String(err).slice(0, 300)); closeAll(2); });
}
const errors = [];
for (const id of IDS) for (const on of process.env.ONLY_ON ? [1] : [0, 1]) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: Number(process.env.SCALE || 1), isMobile: true, hasTouch: true });
  await context.addInitScript((data) => {
    localStorage.setItem('carsim.story.v1', JSON.stringify(data));
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (cb) => raf((now) => {
      const began = performance.now();
      try { cb(now); } finally { window.__work.push(performance.now() - began); }
    });
  }, store);
  if (process.env.MOVING || process.env.GAP || process.env.POLICE) {
    await context.route('**/homes/traffic.ts*', async (route) => {
      const res = await route.fetch();
      const env = process.env;
      const moving = env.MOVING ? `[${env.MOVING}, ${env.MOVING}]` : '[traffic.moving ?? 1, traffic.moving ?? 1]';
      const gap = env.GAP ? (env.GAP === '0' ? 'undefined' : '[' + env.GAP + ']') : 'traffic.visitGapS';
      let body = (await res.text()).replace(/moving: [^\n]*\n\s*startMoving: [^,]*,\s*visitGapS: [^,]*,/,
        `moving: ${moving}, startMoving: undefined, visitGapS: ${gap},`);
      if (env.POLICE) {
        body = body.replace(/policeShare: [^,]*,/g, `policeShare: ${process.env.POLICE},`);
      }
      await route.fulfill({ response: res, body });
    });
  }
  if (process.env.FLATY) {
    await context.route('**/homes/flat.ts*', async (route) => {
      const res = await route.fetch();
      const body = (await res.text()).replace(/(VIEW_BY_RACK = \{ x: 14\.5, y: )[^,]+/,
        `$1${process.env.FLATY}`);
      await route.fulfill({ response: res, body });
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${id} ${on}: ${err}`));
  const shown = id === 'caravan' ? '' : `&homeshow=${id}`;
  await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1`
    + `&storyhub=1&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=0${shown}`
    + `${on ? '&homepass=1' : ''}${process.env.EXTRA || ''}`);
  await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
  await page.waitForTimeout(2000);
  await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
  const levelId = id === 'caravan' ? 'storyhub' : 'storyhub-' + id;
  await page.waitForFunction(`window.__game.level && window.__game.level.id === '${levelId}' `
    + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
  await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
  await page.waitForTimeout(4000);
  if (process.env.SHOT && on) await takeShot(page, id);
  const report = await page.evaluate(([seconds, byGame]) => new Promise(async (done) => {
    const scene = (await import('/src/world/levels/homes/scene.ts')).homeScene();
    const rack = scene.rack(30);
    const game = window.__game, renderer = game.renderer;
    window.__work.length = 0;
    const seen = new Map(), entries = [], trace = [];
    let most = 0, slowest = Infinity, closest = Infinity, samples = 0, closestRack = Infinity;
    let standing = 0, clock0 = null, lastClock = 0, finished = false, parkedS = 0, parks = 0;
    const wasParked = new Map();
    const timer = setInterval(() => {
      const world = game.traffic.roamWorld && game.traffic.roamWorld();
      const clockNow = world ? world.clock : 0, stepS = clockNow - lastClock;
      lastClock = clockNow;
      if (clock0 === null) clock0 = clockNow;
      const roamers = world ? world.cars : [];
      let inView = 0;
      for (const roam of roamers) {
        const nowParked = roam.parkedAt > 0 && !roam.isLeaving;
        if (nowParked) parkedS += stepS;
        if (nowParked && !wasParked.get(roam)) parks++;
        wasParked.set(roam, nowParked);
        const car = roam.car, x = renderer.toScreenX(car.x), y = renderer.toScreenY(car.y);
        const isIn = x > 0 && x < renderer.W && y > 0 && y < renderer.H;
        const was = seen.get(roam) || false;
        if (isIn && !was) entries.push(clockNow * 1000);
        seen.set(roam, isIn);
        if (isIn) {
          inView++;
          const speed = Math.hypot(car.vx, car.vy);
          slowest = Math.min(slowest, speed);
          // (a car standing in view for more than the first 5 s, other than one parked in a bay)
          if (speed < 0.3 && samples > 100 && !nowParked) standing += stepS;
        }
        for (const spot of rack) {
          closestRack = Math.min(closestRack, Math.hypot(car.x - spot[0], car.y - spot[1]));
        }
        for (const other of [...game.traffic.parked.map((entry) => entry.car), game.car]) {
          closest = Math.min(closest, Math.hypot(car.x - other.x, car.y - other.y));
        }
      }
      if (samples % 40 === 0) {
        trace.push(roamers.map((roam) => [Math.round(roam.car.x), Math.round(roam.car.y),
          +Math.hypot(roam.car.vx, roam.car.vy).toFixed(1), roam.holding ? 'H' : '',
          roam.blocked ? 'B' : '']).join(' '));
      }
      most = Math.max(most, inView);
      samples++;
      if (byGame && clockNow - clock0 >= seconds) finish();
    }, 50);
    const finish = () => {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      const work = [...window.__work].sort((a, b) => a - b);
      const world = game.traffic.roamWorld && game.traffic.roamWorld();
      done({ roamers: world ? world.cars.length : 0, entries: entries.length,
        gapsS: entries.slice(1).map((time, i) => Math.round((time - entries[i]) / 100) / 10),
        trace,
        gameS: Math.round(lastClock - clock0), standingInViewS: +standing.toFixed(1), parks, parkedS: Math.round(parkedS), mostInView: most, slowestInView: slowest === Infinity ? null : +slowest.toFixed(1),
        closestM: closest === Infinity ? null : +closest.toFixed(1),
        closestRackM: closestRack === Infinity ? null : +closestRack.toFixed(1),
        stats: world ? { holds: world.stats.holds, putBacks: world.stats.stuckPutBacks,
          yields: world.stats.yields, wakes: world.stats.wakes } : null,
        cops: world.cop ? { visits: world.cop.visits, made: world.cop.cops } : null,
        frames: work.length, meanMs: +(work.reduce((a, b) => a + b, 0) / work.length).toFixed(2),
        p95Ms: +work[Math.floor(work.length * 0.95)].toFixed(2) });
    };
    setTimeout(finish, seconds * 1000 * (byGame ? 8 : 1));
  }), [SECONDS, !!process.env.GAME]);
  if (!process.env.TRACE) delete report.trace;
  console.log(id, on ? 'pass ON ' : 'pass OFF', JSON.stringify(report));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
