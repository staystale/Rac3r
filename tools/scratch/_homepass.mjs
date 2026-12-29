// _homepass.mjs - the cars that pass a Story home (?homepass): for each home, with the switch off
// and on, the whole frame's cost (the rAF callback: sim and draw) and, with it on, what passes in a
// watch of SECONDS: how often a car comes into view, most in view at once, the least speed while in
// view, the closest it came to a parked car or yours (m between middles), the roaming stats.
// node tools/scratch/_homepass.mjs [ids flat,terrace,semi,detached,caravan] [seconds 90]
// env: CARS=6 EXTRA=&night=1 SIZE=390x844; ONLY_ON=1 skips the switch-off run; MOVING=n and GAP=min,max (s, or 0) rewrite the cars on the
// move and the rest out of view for this run only (the numbers of PASSERS otherwise)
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
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
for (const id of IDS) for (const on of process.env.ONLY_ON ? [1] : [0, 1]) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 1, isMobile: true, hasTouch: true });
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
      let body = (await res.text()).replace(/moving: \[[^\]]*\],\s*visitGapS: [^,]*,/,
        `moving: ${moving}, visitGapS: ${gap},`);
      if (env.POLICE) {
        body = body.replace(/policeShare: [^,]*,/, `policeShare: ${process.env.POLICE},`);
      }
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
  const report = await page.evaluate((seconds) => new Promise(async (done) => {
    const scene = (await import('/src/world/levels/homes/scene.ts')).homeScene();
    const rack = scene.rack(30);
    const game = window.__game, renderer = game.renderer;
    window.__work.length = 0;
    const seen = new Map(), entries = [], trace = [];
    let most = 0, slowest = Infinity, closest = Infinity, samples = 0, closestRack = Infinity;
    const timer = setInterval(() => {
      const world = game.traffic.roamWorld && game.traffic.roamWorld();
      const roamers = world ? world.cars : [];
      let inView = 0;
      for (const roam of roamers) {
        const car = roam.car, x = renderer.toScreenX(car.x), y = renderer.toScreenY(car.y);
        const isIn = x > 0 && x < renderer.W && y > 0 && y < renderer.H;
        const was = seen.get(roam) || false;
        if (isIn && !was) entries.push(performance.now());
        seen.set(roam, isIn);
        if (isIn) {
          inView++;
          slowest = Math.min(slowest, Math.hypot(car.vx, car.vy));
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
    }, 50);
    setTimeout(() => {
      clearInterval(timer);
      const work = [...window.__work].sort((a, b) => a - b);
      const world = game.traffic.roamWorld && game.traffic.roamWorld();
      done({ roamers: world ? world.cars.length : 0, entries: entries.length,
        gapsS: entries.slice(1).map((time, i) => Math.round((time - entries[i]) / 100) / 10),
        trace,
        mostInView: most, slowestInView: slowest === Infinity ? null : +slowest.toFixed(1),
        closestM: closest === Infinity ? null : +closest.toFixed(1),
        closestRackM: closestRack === Infinity ? null : +closestRack.toFixed(1),
        stats: world ? { holds: world.stats.holds, putBacks: world.stats.stuckPutBacks,
          yields: world.stats.yields, wakes: world.stats.wakes } : null,
        cops: world.cop ? { visits: world.cop.visits, made: world.cop.cops } : null,
        frames: work.length, meanMs: +(work.reduce((a, b) => a + b, 0) / work.length).toFixed(2),
        p95Ms: +work[Math.floor(work.length * 0.95)].toFixed(2) });
    }, seconds * 1000);
  }), SECONDS);
  if (!process.env.TRACE) delete report.trace;
  console.log(id, on ? 'pass ON ' : 'pass OFF', JSON.stringify(report));
  await context.close();
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
