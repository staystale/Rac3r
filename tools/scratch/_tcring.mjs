// _tcring.mjs - the Test Centre ring with N learner AI (hatch-fwd): does the plain circuit AI drive it?
// TCMAP=1 node tools/scratch/_tcring.mjs [n] [seconds]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
const { createAIDriver } = await import('../../src/ai/circuit.ts');
const { aiTraits } = await import('../../src/ai/traits.ts');
const N = +(process.argv[2] || 3), SECS = +(process.argv[3] || 120);
L.setLevel('testcentre');
const sub = L.LEVEL.subtrack, total = sub.totalDist;
console.log('ring', total.toFixed(0), 'bays', L.LEVEL.bays.length, 'solids', L.LEVEL.solids.length);
const field = [];
for (let i = 0; i < N; i++) {
  const car = makeCar('hatch-fwd'); car.spec = { ...car.spec, id: 'hatch-fwd#' + i };
  const p = L.onTrack(sub, (total - 15 - i * 120 + total) % total, -2, {});
  reset(car, p.x, p.y, p.rot);
  field.push({ car, drv: createAIDriver(L.LEVEL, aiTraits(1, i, N, 7)) });
}
let t = 0, maxOff = 0;
while (t < SECS) {
  for (const f of field) {
    const c = f.car;
    L.barrierClamp(c); L.solidClamp(c); L.applyGround(c, DT);
    step(c, f.drv.drive(c, DT, { cars: field.filter((o) => o !== f).map((o) => o.car), lap: 1, laps: 99 }), DT);
  }
  t += DT;
  if (Math.round(t / DT) % 1200 === 0) console.log(t.toFixed(0), field.map((f) => `${f.car.x.toFixed(0)},${f.car.y.toFixed(0)} ${Math.hypot(f.car.vx, f.car.vy).toFixed(1)}`).join(' | '));
}
