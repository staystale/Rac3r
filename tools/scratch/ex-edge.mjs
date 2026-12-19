// ex-edge.mjs - ?axlegrip edge cases: a car driven by step() over a made-up two-surface ground
// (split by x or by y), the world's own wheel-ground pass done as world/wear.ts does it.
// AXLEGRIP=1 node tools/scratch/ex-edge.mjs   (off without it)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
import { carWheels } from '../../src/world/wheels.ts';
import { axleGroundStep } from '../../src/physics/axlegrip.ts';
const ON = process.env.AXLEGRIP === '1';
const S = SURFACES;
function ground(car, sample, clock) {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  car.surface = sample(car.x - cosH * car.spec.lr, car.y - sinH * car.spec.lr);   // the rear axle centre, as before
  const w = carWheels(car);
  car.wheelSurf = w.map((p) => sample(p.x, p.y)); car.wheelSurfClock = clock;
  axleGroundStep(car, 0, clock, sample, carWheels);
}
const f = (v, n = 2) => (+v).toFixed(n);
function run(label, carId, sample, x0, y0, v0, thr, secs, every, steer = 0, brake = 0) {
  const car = makeCar(carId); reset(car, x0, y0, 0); car.vx = v0; car.rpm = 4000;
  console.log(`\n## ${label} | ${carId} | ${ON ? 'ON' : 'OFF'}`);
  console.log('t     fx     v    surf(rear) F-wheels R-wheels  muF  muR   ax    yaw   y');
  let clock = 0, n = Math.round(secs / DT), maxYaw = 0, minV = 1e9;
  for (let i = 0; i <= n; i++) {
    clock += DT; ground(car, sample, clock);
    if (i % every === 0) {
      const g = car.axleG, ws = car.wheelSurf.map((s) => s.id.slice(0, 3));
      const fx = car.x + Math.cos(car.heading) * car.spec.lf;
      console.log(`${f(i * DT)} ${f(fx, 1).padStart(6)} ${f(Math.hypot(car.vx, car.vy), 1).padStart(5)} ${car.surface.id.padEnd(8)} ${ws[0]},${ws[1]}   ${ws[2]},${ws[3]}   `
        + `${g ? f(g.F.tyreMu) : f(car.surface.mu)} ${g ? f(g.R.tyreMu) : f(car.surface.mu)} ${f(car.t.ax || 0, 2).padStart(6)} ${f(car.yawRate, 3).padStart(6)} ${f(car.y, 2)}`);
    }
    step(car, { steer, throttle: thr, brake, handbrake: 0 }, DT);
    maxYaw = Math.max(maxYaw, Math.abs(car.yawRate)); minV = Math.min(minV, Math.hypot(car.vx, car.vy));
  }
  console.log(`SUMMARY end v ${f(Math.hypot(car.vx, car.vy), 2)} min v ${f(minV, 2)} max|yaw| ${f(maxYaw, 3)} heading ${f(car.heading * 57.3, 1)} deg y ${f(car.y, 2)} x ${f(car.x, 1)}`);
  return car;
}
const byX = (a, b, at) => (x) => (x < at ? a : b);
const byY = (a, b, at) => (x, y) => (y < at ? a : b);
const E = Math.round(0.05 / DT);
run('FWD, tarmac -> ice at x=0 (front crosses first)', 'hatch-fwd', byX(S.tarmac, S.ice, 0), -14, 0, 12, 0.6, 1.2, E);
run('FWD, ice -> tarmac at x=0 (front leaves first)', 'hatch-fwd', byX(S.ice, S.tarmac, 0), -14, 0, 12, 0.6, 1.2, E);
run('RWD, tarmac -> ice at x=0', 'hatch-rwd', byX(S.tarmac, S.ice, 0), -14, 0, 12, 0.6, 1.2, E);
run('RWD, ice -> tarmac at x=0', 'hatch-rwd', byX(S.ice, S.tarmac, 0), -14, 0, 12, 0.6, 1.2, E);
run('FWD, tarmac -> gravel at x=0, coasting 20 m/s', 'hatch-fwd', byX(S.tarmac, S.gravel, 0), -27, 0, 20, 0, 2.2, E);
run('RWD, tarmac -> gravel at x=0, coasting 20 m/s', 'hatch-rwd', byX(S.tarmac, S.gravel, 0), -27, 0, 20, 0, 2.2, E);
run('4WD, tarmac -> gravel at x=0, coasting 20 m/s', 'rally-4x4', byX(S.tarmac, S.gravel, 0), -27, 0, 20, 0, 2.2, E);
// one side on grass at speed: the left wheels (+y) on grass, centre line 0.2 m on the tarmac side
run('FWD, left wheels on grass at 25 m/s, full throttle (centre on tarmac)', 'hatch-fwd', byY(S.tarmac, S.grass, 0.45), 0, -0.1, 25, 1, 1.5, E * 4);
run('RWD, left wheels on grass at 25 m/s, full throttle (centre on tarmac)', 'hatch-rwd', byY(S.tarmac, S.grass, 0.45), 0, -0.1, 25, 1, 1.5, E * 4);
run('FWD, turning (steer 0.07), tarmac -> ice at x=0, coasting 15 m/s', 'hatch-fwd', byX(S.tarmac, S.ice, 0), -12, 0, 15, 0, 1.2, E * 2, 0.07);
run('RWD, turning (steer 0.07), tarmac -> ice at x=0, coasting 15 m/s', 'hatch-rwd', byX(S.tarmac, S.ice, 0), -12, 0, 15, 0, 1.2, E * 2, 0.07);
process.exit(0);
