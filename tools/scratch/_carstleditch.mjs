// _carstleditch.mjs - THE MOAT'S DITCH, MEASURED (?carstle): in the page, on a track's level (b by
// default: it has two decks): (1) the ground's height along cuts across the ditch (west side,
// north side, a corner), along the road over each deck, and the steepest slope of each;
// (2) a car coasting into the ditch at 30 and 80 km/h from outside and from inside, the deck
// crossed at 30, 80 and 140 km/h: each run's air time, peak yaw rate, where it ends; (3) RESET from
// the bottom. node tools/scratch/_carstleditch.mjs [track b]
import { startServer, launchBrowser } from '../lib/browser.mjs';

const KEY = process.argv[2] || 'b';
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const page = await (await browser.newContext({ viewport: { width: 320, height: 200 } })).newPage();
page.setDefaultTimeout(300000);
const errors = [];
page.on('pageerror', (err) => errors.push(String(err)));
await page.goto(`${server.url}/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1`
  + `&homebuy=1&carstle=1&flyfields=1&flylive=1&night=0&level=storyhub-carstle-${KEY}-track`);
await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 120000 });
await page.mouse.click(160, 100);
await page.waitForTimeout(2000);
const heights = await page.evaluate(async () => {
  const terrain = await import('/src/world/terrain.ts');
  const cut = (label, from, to, steps = 60) => {
    const out = [];
    let steepest = 0, last = null;
    for (let i = 0; i <= steps; i++) {
      const x = from[0] + (to[0] - from[0]) * i / steps, y = from[1] + (to[1] - from[1]) * i / steps;
      const h = terrain.heightAt(x, y), run = Math.hypot(to[0] - from[0], to[1] - from[1]) / steps;
      if (last !== null) steepest = Math.max(steepest, Math.abs(h - last) / run);
      last = h;
      out.push(+h.toFixed(2));
    }
    return { label, steepest: +steepest.toFixed(2), heights: out };
  };
  const decks = window.__game.level.props.filter((prop) => prop.kind === 'drawbridge');
  const out = [cut('west side, y -40, x -58 to -32', [-58, -40], [-32, -40]),
    cut('east side, y -40, x 32 to 58', [32, -40], [58, -40]),
    cut('north side, x 30, y -76 to -50', [30, -76], [30, -50]),
    cut('south side (front), x 25, y -4 to 18', [25, -4], [25, 18]),
    cut('NW corner diagonal', [-56, -74], [-34, -52], 44)];
  for (const deck of decks) {
    const alongY = !deck.rot;
    out.push(cut('over deck at ' + Math.round(deck.x) + ',' + Math.round(deck.y),
      alongY ? [deck.x, deck.y - 10] : [deck.x - 10, deck.y],
      alongY ? [deck.x, deck.y + 10] : [deck.x + 10, deck.y], 40));
  }
  return out;
});
for (const one of heights) {
  console.log(one.label, 'steepest', one.steepest, 'min', Math.min(...one.heights), '|',
    one.heights.filter((_, i) => i % 3 === 0).join(' '));
}
/** Runs a coasting car from a place, heading, speed; returns what it did. */
async function run(label, [x, y], heading, kmh, seconds = 6) {
  const result = await page.evaluate(([px, py, head, speed, secs]) => new Promise((done) => {
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0;
    car.vx = Math.cos(head) * speed / 3.6; car.vy = Math.sin(head) * speed / 3.6;
    game.renderer.snap(car);
    let air = 0, peakYaw = 0, last = performance.now(), slowFor = 0, wall = 0;
    const timer = setInterval(() => {
      const now = performance.now(), dtMs = now - last;
      last = now;
      air = Math.max(air, car.air || 0);
      peakYaw = Math.max(peakYaw, Math.abs(car.yawRate));
      wall += dtMs;
      if (wall > secs * 1000) {
        clearInterval(timer);
        done({ air: +air.toFixed(2), peakYaw: +peakYaw.toFixed(2), x: +car.x.toFixed(1),
          y: +car.y.toFixed(1), speed: +Math.hypot(car.vx, car.vy).toFixed(1) });
      }
    }, 50);
  }), [x, y, heading, kmh, seconds]);
  console.log(label, kmh, 'km/h', JSON.stringify(result));
  return result;
}
// the ditch from outside: the west side at y -45 (between the orchard's trees), the north side at
// x 30 and the front from the apron side at x 20, coasting at 30 and 80 km/h
for (const kmh of [30, 80]) {
  await run('into the ditch from the west', [-70, -45], 0, kmh);
  await run('into the ditch from the north', [30, -85], Math.PI / 2, kmh);
  await run('into the ditch from the front', [20, 14], -Math.PI / 2, kmh);
}
// the way out: a car at the bottom with the throttle down - at the wall (no way up expected) and
// along the ditch to a ramp (the east side's, at y -12)
async function climb(label, [x, y], heading, seconds) {
  const result = await page.evaluate(([px, py, head, secs]) => new Promise((done) => {
    const game = window.__game, car = game.car;
    game.input.update = () => ({ steer: 0, throttle: 1, brake: 0, handbrake: 0, reverse: 0,
      shiftUp: false, shiftDown: false });
    car.x = px; car.y = py; car.heading = head; car.yawRate = 0; car.vx = 0; car.vy = 0;
    game.renderer.snap(car);
    setTimeout(() => done({ x: +car.x.toFixed(1), y: +car.y.toFixed(1),
      speed: +Math.hypot(car.vx, car.vy).toFixed(1) }), secs * 1000);
  }), [x, y, heading, seconds]);
  console.log(label, JSON.stringify(result));
}
await climb('throttle down at the west wall from the floor (east, up)', [-46.5, -45], 0, 8);
await climb('along the east side to the ramp (north, from y 20)', [45, 0], -Math.PI / 2, 10);
await climb('along the east side to the ramp (north), floor start y -35, south', [45, -35], Math.PI / 2, 10);
// the decks (b): along the road over each at three speeds
for (const kmh of [30, 80, 140]) {
  await run('over the north deck', [-24.3, -90], Math.PI / 2, kmh, 4);
  await run('over the west deck', [-70, -11.2], Math.PI, kmh, 4);
}
// RESET from the bottom
await page.evaluate(() => { const car = window.__game.car; car.x = -45; car.y = -40; car.vx = 0;
  car.vy = 0; window.__game.renderer.snap(car); });
await page.waitForTimeout(1500);
await page.evaluate(() => window.__game.reset());
await page.waitForTimeout(2500);
console.log('after RESET from the ditch bottom', JSON.stringify(await page.evaluate(() => {
  const car = window.__game.car, pts = window.__game.level.subtrack.pts;
  let gap = Infinity;
  for (const point of pts) gap = Math.min(gap, Math.hypot(point.x - car.x, point.y - car.y));
  return { x: +car.x.toFixed(1), y: +car.y.toFixed(1), fromRoadLineM: +gap.toFixed(1) };
})));
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
