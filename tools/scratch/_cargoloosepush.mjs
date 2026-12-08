// _cargoloosepush.mjs - THROWN PIECES COLLIDE, PUSH AND HURT (scratch; the real game, ?cargoloose): a hatchback
// driven at 14 m/s into a loose pallet, log, pipe and container placed 10 m ahead (the same objects
// game/sim.ts throws); per kind the object's speed afterwards, the car's speed loss and its damage.
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1&cargo=1&cargoloose=1`);
  await page.waitForTimeout(1200);
  await page.mouse.click(195, 422);
  await page.waitForTimeout(800);
  const rows = await page.evaluate(async () => {
    const game = window.__game, loop = await import('/src/game/loop.ts'), cones = await import('/src/cones/coneConsts.ts');
    game.launch('lab', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
    await new Promise((done) => setTimeout(done, 5000));
    const out = [];
    for (const kind of ['pallet', 'log', 'pipe', 'container']) {
      const car = game.car;
      Object.assign(car, { x: 40, y: 40, heading: 0, vx: 14, vy: 0, yawRate: 0 });
      car.dmg = null; car.dmgBill = 0;
      const table = cones.DEBRIS[kind];
      game.cones.add({ kind, mode: kind === 'log' || kind === 'pipe' ? 'roll' : kind, part: true, mass: table.mass, r: table.r,
        x: 52, y: 40, vx: 0, vy: 0, ang: 0, spin: 0, fade: 1 });
      const obj = game.cones.list[game.cones.list.length - 1];
      let carAfter = 14;
      for (let n = 0; n < 240; n++) { loop.stepWorld({ steer: 0, throttle: 0, brake: 0, handbrake: 0 }); }
      carAfter = Math.hypot(car.vx, car.vy);
      out.push({ kind, objSpeedMax: +Math.hypot(obj.vx, obj.vy).toFixed(1), objMoved: +Math.hypot(obj.x - 52, obj.y - 40).toFixed(1),
        carSpeedAfter: +carAfter.toFixed(1), carDamage: car.dmg ? +car.dmg.reduce((a, b) => a + b, 0).toFixed(2) : 0, bill: Math.round(car.dmgBill || 0) });
    }
    return out;
  });
  for (const row of rows) console.log(JSON.stringify(row));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
