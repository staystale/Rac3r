// fd-braketest.mjs - the car's real braking and coasting decel on a level's own ground, on its
// longest straight: full brake and no pedal, 100 -> 78 km/h, and the plan's own decel for it
// node tools/scratch/fd-braketest.mjs levels [car]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS, neutralInput } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
addStageLevels();
const { racingLine, carGrip, planGrips } = await import('../../src/ai/line.ts');
const carId = process.argv[3] || 'hatch-rwd', DT = PHYSICS_STEP_SECONDS;
function run(level, brake, v0) {
  const line = racingLine(L.LEVEL), n = line.n;
  let best = 0, bi = 0, run = 0;
  for (let i = 0; i < 2 * n; i++) { if (line.pts[i % n].R > 600) { run++; if (run > best) { best = run; bi = (i % n) - run + 1; } } else run = 0; }
  bi = ((bi % n) + n) % n;
  const p = line.pts[(bi + 5) % n], q = line.pts[(bi + 8) % n], h = Math.atan2(q.y - p.y, q.x - p.x);
  L.clearWear();
  const car = makeCar(carId); reset(car, p.x, p.y, h);
  car.vx = v0 * Math.cos(h); car.vy = v0 * Math.sin(h); car.gear = Math.min(5, car.spec.gears.length); car.rpm = 5000;
  const inp = { ...neutralInput(), brake };
  let t = 0; const vh = () => Math.hypot(car.vx, car.vy); let tHit = null; const target = v0 * 0.78;
  while (vh() > target && t < 15) { L.applyGround(car, DT); step(car, inp, DT); t += DT; if (vh() < 1) break; }
  return { decel: (v0 - vh()) / t, mu: p.mu, run: best * line.sp };
}
for (const lv of process.argv[2].split(',')) {
  L.setLevel(lv);
  const full = run(lv, 1, 27.78), coast = run(lv, 0, 27.78), spec = makeCar(carId).spec, g = carGrip(spec), pg = planGrips(spec, 0.7, 1);
  const plan = pg.kBrake * full.mu * g.brakeG * 9.81;
  console.log(`${lv.padEnd(16)} straight ${full.run.toFixed(0)} m ground mu ${full.mu.toFixed(2)}  full-brake ${full.decel.toFixed(2)} m/s2  coast ${coast.decel.toFixed(2)}  plan decel (kBrake 0.70) ${plan.toFixed(2)}  ratio plan/real ${(plan / full.decel).toFixed(2)}`);
}
process.exit(0);
