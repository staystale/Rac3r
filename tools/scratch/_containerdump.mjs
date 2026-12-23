// _containerdump.mjs - WHO TURNS THE CAR when it hits a loose container (scratch): wraps car.yawRate
// and logs every change during the hit with the code that made it, per physics step.
// node tools/scratch/_containerdump.mjs [kmh] [ang deg] [offset m]
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const [kmh = 50, angDeg = 90, offset = 0] = process.argv.slice(2).map(Number);
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1`);
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(async ([kmhIn, angIn, offIn]) => {
    const game = window.__game, loop = await import('/src/game/loop.ts'), cones = await import('/src/cones/coneConsts.ts');
    game.launch('lab', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 4000));
    game.cones.list.length = 0;
    const car = game.car, speed = kmhIn / 3.6, ang = angIn * Math.PI / 180;
    Object.assign(car, { x: 40, y: 40, heading: 0, vx: speed, vy: 0, yawRate: 0 });
    car.dmg = null; car.dmgBill = 0;
    const table = cones.DEBRIS.container, gap = ang === 0 ? 12.1 : 6;
    game.cones.add({ kind: 'container', mode: 'container', part: true, fromLoad: true, mass: table.mass, r: table.r,
      x: 40 + gap + 1.5, y: 40 + offIn, vx: 0, vy: 0, ang, spin: 0, fade: 1 });
    let step = 0, yaw = car.yawRate;
    const log = [];
    Object.defineProperty(car, 'yawRate', { get: () => yaw, set: (value) => {
      if (Math.abs(value - yaw) > 0.02) {
        const frames = new Error().stack.split('\n').slice(2, 4).map((l) => l.trim().replace(/\(.*[\\/]/, '(')).join(' < ');
        log.push(`step ${step} x=${car.x.toFixed(2)} vx=${car.vx.toFixed(2)} vy=${car.vy.toFixed(2)} yaw ${yaw.toFixed(2)} -> ${value.toFixed(2)} by ${frames}`);
      }
      yaw = value;
    }, configurable: true });
    for (step = 0; step < 120; step++) loop.stepWorld({ steer: 0, throttle: 0, brake: 0, handbrake: 0 });
    return log.slice(0, 40);
  }, [kmh, angDeg, offset]);
  for (const row of rows) console.log(row);
} finally {
  await browser.close();
  server.stop();
}
