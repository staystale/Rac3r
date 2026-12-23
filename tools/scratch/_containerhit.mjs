// _containerhit.mjs - A CAR HITS A LOOSE CONTAINER (scratch; the real game, ?cargoloose): a hatch at
// 30 and 50 km/h into a container lying broadside (centre and 4 m off-centre) and end-on; logs the
// container's speed and spin and the car's speed after. node tools/scratch/_containerhit.mjs "&loosesolid=1"
import { startServer, launchBrowser, gotoGame } from '../lib/browser.mjs';

const query = process.argv[2] || '';
const server = await startServer();
const browser = await launchBrowser();
try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await gotoGame(page, `${server.url}/?pc=1&touch=1&guide=0&menu=0&rules=0&noaudio=1${query}`);
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(async () => {
    const game = window.__game, loop = await import('/src/game/loop.ts'), cones = await import('/src/cones/coneConsts.ts');
    const out = [];
    const cases = [['broadside centre', Math.PI / 2, 0], ['broadside 2 m off', Math.PI / 2, 2], ['broadside 4 m off', Math.PI / 2, 4], ['end-on', 0, 0]];
    for (const kmh of [15, 30, 50, 70]) for (const [name, ang, offset] of cases) {
      game.launch('lab', 'hatch-rwd', { ai: 0, weather: { mode: 'dry', season: 2, seed: 4 } });
      await new Promise((done) => setTimeout(done, 1500));
      game.cones.list.length = 0;
      const car = game.car, speed = kmh / 3.6;
      Object.assign(car, { x: 40, y: 40, heading: 0, vx: speed, vy: 0, yawRate: 0 });
      car.dmg = null; car.dmgBill = 0;
      const table = cones.DEBRIS.container;
      const gap = ang === 0 ? 6.1 + 6 : 6;
      game.cones.add({ kind: 'container', mode: 'container', part: true, fromLoad: true, mass: table.mass, r: table.r,
        x: 40 + gap + 1.5, y: 40 + offset, vx: 0, vy: 0, ang, spin: 0, fade: 1 });
      const obj = game.cones.list[game.cones.list.length - 1];
      let peakSpin = 0, peakSpeed = 0, carPeakYaw = 0;
      for (let n = 0; n < 360; n++) {
        loop.stepWorld({ steer: 0, throttle: 0, brake: 0, handbrake: 0 });
        peakSpin = Math.max(peakSpin, Math.abs(obj.spin));
        peakSpeed = Math.max(peakSpeed, Math.hypot(obj.vx, obj.vy));
        carPeakYaw = Math.max(carPeakYaw, Math.abs(car.yawRate));
      }
      out.push({ kmh, name, objPeakSpeedMps: +peakSpeed.toFixed(2), objPeakSpinRadps: +peakSpin.toFixed(2),
        objMovedM: +Math.hypot(obj.x - (40 + gap + 1.5), obj.y - (40 + offset)).toFixed(1),
        objTurnedDeg: +(((obj.ang - ang) * 180 / Math.PI)).toFixed(1),
        carSpeedAfterMps: +Math.hypot(car.vx, car.vy).toFixed(1), carX: +car.x.toFixed(1),
        carPeakYawRadps: +carPeakYaw.toFixed(2), carTurnedDeg: +(car.heading * 180 / Math.PI).toFixed(1),
        carBackMps: +Math.max(0, -car.vx).toFixed(2) });
    }
    return out;
  });
  for (const row of rows) console.log(JSON.stringify(row));
  console.log(errors.length ? 'ERRORS ' + errors.join('|') : 'no page errors');
} finally {
  await browser.close();
  server.stop();
}
