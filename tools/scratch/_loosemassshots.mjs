// _loosemassshots.mjs - PICTURES for ?loosemass (scratch): a hatch at 60 km/h into a pallet-stack
// block and into a log pile, switch off and on, at 844x390: before, 0.25 s after the first touch
// and settled. node tools/scratch/_loosemassshots.mjs <out dir>  (CHECK_PORT=8192)
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';
import { mkdirSync } from 'node:fs';

const outDir = process.argv[2];
mkdirSync(outDir, { recursive: true });
const server = await startServer();
const browser = await launchBrowser({ args: ['--disable-gpu'] });
try {
  for (const on of [false, true]) for (const what of ['pallets', 'logs']) {
    const context = await browser.newContext({ viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await gotoGame(page, `${server.url}/?touch=1&guide=0&menu=0&rules=0&noaudio=1`
      + (on ? '&loosemass=1' : ''));
    await page.touchscreen.tap(422, 195);
    await page.waitForTimeout(800);
    await page.evaluate(async (kind) => {
      const game = window.__game;
      game.launch('lab', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 3500));
      game.cones.list.length = 0;
      const table = (await import('/src/cones/coneConsts.ts')).DEBRIS;
      const add = (name, x, y) => game.cones.add({ kind: name, mode: name, part: true,
        fromLoad: true, mass: table[name].mass, r: table[name].r, x, y, vx: 0, vy: 0, ang: 0,
        spin: 0, fade: 1 });
      if (kind === 'pallets') {
        for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) {
          add('palletstack', 60 + col * 1.4, 40 + (row - 1) * 1.4);
        }
      } else {
        for (const [dx, dy] of [[0, -0.9], [0, 0], [0, 0.9], [1, -0.45], [1, 0.45], [2, 0]]) {
          add('log', 60 + dx, 40 + dy);
        }
      }
      const car = game.car;
      Object.assign(car, { x: 36, y: 40, heading: 0, vx: 60 / 3.6, vy: 0, yawRate: 0 });
      car.dmg = null; car.dmgBill = 0;
      if (game.renderer.debugZoom) game.renderer.debugZoom(0.9);
      if (game.renderer.snap) game.renderer.snap(car);
    }, what);
    const shot = async (tag) => page.screenshot({ path: `${outDir}/${what}-${on ? 'on' : 'off'}-${tag}.png` });
    const stepN = async (count) => page.evaluate(async (steps) => {
      const loop = await import('/src/game/loop.ts');
      for (let n = 0; n < steps; n++) loop.stepWorld({ steer: 0, throttle: 0, brake: 0, handbrake: 0 });
      if (window.__game.renderer.snap) window.__game.renderer.snap(window.__game.car);
    }, count);
    await stepN(1); await page.waitForTimeout(150); await shot('1-before');
    await stepN(150); await page.waitForTimeout(150); await shot('2-hit');
    await stepN(60); await page.waitForTimeout(150); await shot('3-after');
    await stepN(360); await page.waitForTimeout(250); await shot('4-settled');
    const info = await page.evaluate(() => ({ carX: +window.__game.car.x.toFixed(1),
      carSpeedKmh: +(Math.hypot(window.__game.car.vx, window.__game.car.vy) * 3.6).toFixed(1),
      objects: window.__game.cones.list.length }));
    console.log(what, on ? 'ON' : 'OFF', JSON.stringify(info), errors.length ? errors : 'no errors');
    await context.close();
  }
} finally { await browser.close(); server.stop(); }
