// _n60strip.mjs - frames of ONE visitor at the semi (?homestreets): it starts out of view at the
// turning circle, comes in, drives to the neighbour's drive, parks, stands, reverses out and leaves.
// A frame is saved every STEP game seconds with what the car is doing in its name.
// node tools/scratch/_n60strip.mjs <out dir> [size 440x746] [step s 3] [seconds 160]
// env: PARK=1 (default) the visitor always parks, WAIT=6,8 the seconds it stands (shortened here)
import { mkdirSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { stockLevels } from '../../src/carlevels.ts';

const OUT = (process.argv[2] || 'n60strip') + '/';
const [WIDTH, HEIGHT] = (process.argv[3] || '440x746').split('x').map(Number);
const STEP = Number(process.argv[4]) || 3, SECONDS = Number(process.argv[5]) || 160;
const WAIT_S = (process.env.WAIT || '6,8').split(',').map(Number);
mkdirSync(OUT, { recursive: true });
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6 && stockLevels(row.id))
  .filter((row, index) => index % 7 === 3).map((row) => row.id);
const store = { v: 1, backedOut: true, save: { v: 1, diff: 'game', money: 90000, rep: 4,
  licences: [], done: ['tc1', 'tc2'], tried: true, started: true,
  owned: Array.from({ length: 18 }, (unused, i) => ({ id: 'c' + (i + 1),
    carId: POOL[(i * 5) % POOL.length], condition: 'fair', levels: stockLevels(POOL[(i * 5)
    % POOL.length]), uses: i * 3 })) } };
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
  deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await context.addInitScript((data) => localStorage.setItem('carsim.story.v1', JSON.stringify(data)),
  store);
const page = await context.newPage();
page.setDefaultTimeout(120000);
page.on('pageerror', (err) => console.log('PAGE ERROR', err));
await page.goto(`${server.url}/?touch=1&guide=0&loadscreen=0&noaudio=1&menu=1&story=1&storyhub=1`
  + '&storybank=1&storymoney=1&homecars=1&flylive=1&flyfields=1&night=0&homeshow=semi&homepass=1'
  + '&homestreets=1');
await page.waitForFunction('window.__game && window.__game.menu', null, { timeout: 120000 });
await page.waitForTimeout(2000);
await page.locator('#menu button', { hasText: /^STORY$/ }).first().click();
await page.waitForFunction("window.__game.level && window.__game.level.id === 'storyhub-semi' "
  + "&& document.querySelector('.hmenu')", null, { timeout: 120000 });
await page.waitForFunction('!window.__game.renderer.flyView?.stats.phase');
await page.waitForTimeout(3000);
// the visitor starts at the turning circle (out of view), the draw says park, the stand is short
const started = await page.evaluate(async ([waitS, isPark]) => {
  const game = window.__game, world = game.traffic.roamWorld();
  const { reset } = await import('/src/vehicle.ts');
  const learners = game.level.learners;
  learners.visitGapS = [1, 2];
  learners.waitS = waitS;
  if (isPark) learners.parkShare = 1;
  const roam = world.cars.find((one) => !one.isCop);
  const awayAt = learners.visit.awayAt;
  let best = 0, bestGap = Infinity;
  world.graph.nodes.forEach((node, i) => {
    const gap = Math.hypot(node.x - awayAt[0], node.y - awayAt[1]);
    if (gap < bestGap) { bestGap = gap; best = i; }
  });
  const node = world.graph.nodes[best], next = world.graph.nodes[node.out.find((out) => !out.link)
    .to];
  const heading = Math.atan2(next.y - node.y, next.x - node.x);
  reset(roam.car, node.x, node.y, heading);
  roam.route = null;
  roam.restUntil = 0;
  return { model: roam.car.spec.id, start: [node.x, node.y] };
}, [WAIT_S, process.env.PARK !== '0']);
console.log('visitor', JSON.stringify(started));
// (the car put out of view is made over at once: only the changes after that end the watch)
await page.waitForTimeout(1500);
const startFresh = await page.evaluate(() => window.__game.traffic.roamWorld().stats.fresh);
let lastShot = -99, frame = 0;
const began = Date.now();
while (Date.now() - began < SECONDS * 4000) {
  const state = await page.evaluate(() => {
    const game = window.__game, world = game.traffic.roamWorld();
    const roam = world.cars.find((one) => !one.isCop), view = game.renderer;
    const x = view.toScreenX(roam.car.x), y = view.toScreenY(roam.car.y);
    return { clock: world.clock, x: +roam.car.x.toFixed(1), y: +roam.car.y.toFixed(1),
      speed: +Math.hypot(roam.car.vx, roam.car.vy).toFixed(1), parkedAt: roam.parkedAt,
      leaving: roam.isLeaving, model: roam.car.spec.id, fresh: world.stats.fresh,
      shown: x > 0 && x < view.W && y > 0 && y < view.H };
  });
  if (state.clock - lastShot >= STEP && state.shown) {
    lastShot = state.clock;
    const tag = `${String(frame++).padStart(2, '0')}-${state.parkedAt ? 'parked' : state.leaving
      ? 'leaving' : 'driving'}`;
    await page.screenshot({ path: `${OUT}${tag}-${Math.round(state.clock)}s.png`,
      clip: { x: 0, y: 0, width: WIDTH, height: Math.round(HEIGHT * 0.62) } });
    console.log(tag, JSON.stringify(state));
  }
  if (state.fresh > startFresh) break;
  await page.waitForTimeout(150);
}
await browser.close();
server.stop?.();
process.exit(0);
