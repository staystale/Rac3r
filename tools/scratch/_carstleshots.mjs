// _carstleshots.mjs - the Carstle's tracks as the game draws them (?carstle): for each track the
// driven level at its start (day, night, rain) and the whole map from above, and the whole frame's
// cost (the rAF callback: sim and draw) there and at the mansion's level, same way, back to back.
// node tools/scratch/_carstleshots.mjs <out dir> [a,b,c] [seconds 8]
// env: SIZE=844x390 DSF=2 FRAMES=1 (the frame costs too)
import { mkdirSync, writeFileSync } from 'node:fs';
import { startServer, launchBrowser } from '../lib/browser.mjs';

const OUT = (process.argv[2] || 'carstleshots') + '/';
const KEYS = (process.argv[3] || 'a,b,c').split(',');
const SECONDS = Number(process.argv[4]) || 8;
const [WIDTH, HEIGHT] = (process.env.SIZE || '844x390').split('x').map(Number);
mkdirSync(OUT, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
const errors = [];
const BASE = '/?pc=1&guide=0&menu=0&noaudio=1&loadscreen=0&story=1&storyhub=1&homebuy=1&carstle=1'
  + '&flyfields=1&flylive=1';

/** Opens a level in its own page and runs the steps. */
async function visit(levelId, extra, steps) {
  const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: Number(process.env.DSF || 2) });
  // (every frame's own cost: the rAF callback, sim and draw)
  await context.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    window.__work = [];
    window.requestAnimationFrame = (frame) => raf((now) => {
      const began = performance.now();
      try { frame(now); } finally { window.__work.push(performance.now() - began); }
    });
  });
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  page.on('pageerror', (err) => errors.push(`${levelId}: ${err}`));
  page.on('console', (msg) => msg.type() === 'error' && console.log('console:', msg.text()));
  await page.goto(`${server.url}${BASE}&level=${levelId}${extra}`);
  await page.waitForFunction('window.__game && window.__game.level', null, { timeout: 60000 })
    .catch((err) => { console.log('NO LEVEL', levelId, String(errors)); throw err; });
  await page.mouse.click(WIDTH / 2, HEIGHT / 2);
  await page.waitForTimeout(3500);
  await steps(page);
  await context.close();
}

const cost = (page) => page.evaluate((seconds) => new Promise((done) => {
  window.__work.length = 0;
  setTimeout(() => {
    const work = [...window.__work].sort((one, two) => one - two);
    done({ frames: work.length, meanMs: +(work.reduce((sum, ms) => sum + ms, 0) / work.length)
      .toFixed(2), p95Ms: +work[Math.floor(work.length * 0.95)].toFixed(2) });
  }, seconds * 1000);
}), SECONDS);

/** Throws the car at the lane out's gate position at 12 m/s from 4 m and reports where it ends. */
const gateTest = (page, gateX, laneY) => page.evaluate(([gx, ly]) => new Promise((done) => {
  const game = window.__game, car = game.car;
  game.input.update = () => ({ steer: 0, throttle: 0, brake: 0, handbrake: 0, reverse: 0,
    shiftUp: false, shiftDown: false });
  car.x = gx - 4;
  car.y = ly;
  car.heading = 0;
  car.vx = 12;
  car.vy = 0;
  car.yawRate = 0;
  game.renderer.snap(car);
  // (the page runs slowly here: wait until it is past the gate, or has stopped short of it)
  const began = performance.now();
  const timer = setInterval(() => {
    const speed = Math.hypot(car.vx, car.vy), waited = performance.now() - began;
    if (car.x > gx + 4 || (waited > 4000 && speed < 1) || waited > 30000) {
      clearInterval(timer);
      done({ endX: +car.x.toFixed(1), gateX: +gx.toFixed(1), speed: +speed.toFixed(1) });
    }
  }, 200);
}), [gateX, laneY]);

/** Puts the car off the road, resets it, reports how far from the road line it stands. */
const resetTest = (page) => page.evaluate(() => new Promise((done) => {
  const game = window.__game, car = game.car;
  car.x += 70;
  car.y += 55;
  car.heading += 2;
  car.vx = 0;
  car.vy = 0;
  game.reset();
  setTimeout(() => {
    let gap = Infinity;
    for (const point of game.level.subtrack.pts) {
      gap = Math.min(gap, Math.hypot(point.x - car.x, point.y - car.y));
    }
    done({ fromRoadLineM: +gap.toFixed(1), speed: +Math.hypot(car.vx, car.vy).toFixed(2) });
  }, 1500);
}));

for (const key of KEYS) {
  let gateAt = null;
  const id = `storyhub-carstle-${key}-track`;
  const MODES = (process.env.MODES || 'day,night,rain').split(',');
  for (const [mode, extra] of [['day', '&night=0'], ['night', '&night=1'], ['rain', '&night=0&rain=1']]
    .filter(([name]) => MODES.includes(name))) {
    await visit(id, extra, async (page) => {
      await page.screenshot({ path: `${OUT}${key}-start-${mode}.png` });
      if (mode !== 'day') return;
      const data = await page.evaluate(() => {
        window.__game.selectLevel(window.__game.level.id);
        return window.__game.renderer.thumbnail(1280).toDataURL();
      });
      writeFileSync(`${OUT}${key}-above.png`, Buffer.from(data.split(',')[1], 'base64'));
      const fence = await page.evaluate(() => (window.__game.level.barriers || [])
        .find((barrier) => barrier.kind === 'fence')?.pts);
      if (fence) gateAt = [fence[0][0], (fence[0][1] + fence[1][1]) / 2];
      const gate = gateAt;
      console.log(id, 'reset', JSON.stringify(await resetTest(page)));
      console.log(id, 'gate', gate ? JSON.stringify(await gateTest(page, gate[0], gate[1])) : 'none');
      if (process.env.FRAMES === '1') console.log(id, 'frame', JSON.stringify(await cost(page)));
    });
  }
  await visit(`storyhub-carstle-${key}`, '&night=0', async (page) => {
    console.log(`storyhub-carstle-${key}`, 'open lane: where the gate stands when shut', gateAt,
      JSON.stringify(gateAt ? await gateTest(page, gateAt[0], gateAt[1]) : null));
  });
  console.log('shots', key);
}
if (process.env.FRAMES === '1') {
  await visit('storyhub-mansion', '&night=0', async (page) => {
    console.log('storyhub-mansion frame', JSON.stringify(await cost(page)));
  });
}
console.log(errors.length ? 'PAGE ERRORS ' + errors.join(' | ') : 'page errors: none');
await browser.close();
server.stop?.();
process.exit(0);
