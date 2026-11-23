// _spool.mjs - ?turbolag's step response (TURBOLAG=1): a turbo car held in 3rd (its box on manual)
// at 2,500 rpm, part throttle (0.3) for 3 s, then floored: the engine's torque (telemetry) each
// 0.1 s and the time to 90 % of its full torque - about its spool time with the switch, at once
// without. Then a 0.5 s lift and back on. node tools/scratch/_spool.mjs id,id,...
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT, setAidsDefault } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { turboOf } from '../../src/physics/turbo.ts';
setAidsDefault(false);
for (const id of (process.argv[2] || 'octayevia-mk3,hatch-fwd,rally-4x4').split(',')) {
  const car = makeCar(id); reset(car, 0, 0, 0); car.surface = SURFACES.tarmac;
  const spec = car.spec, ratio = spec.gears[2] * spec.finalDrive;
  car.autoBox = false; car.gear = 3;
  car.vx = 2500 / 60 * 2 * Math.PI * spec.wheelR / ratio;
  const run = (secs, throttle) => {
    const out = [];
    for (let i = 0; i < secs / DT; i++) {
      car.surface = SURFACES.tarmac; car.gear = 3;
      step(car, { steer: 0, throttle, brake: 0 }, DT);
      if (i % 12 === 0) out.push(car.t.torque);
    }
    return out;
  };
  run(3, 0.3);
  const rpm0 = car.rpm, floor = run(2, 1), full = Math.max(...floor);
  const t90 = floor.findIndex((torque) => torque >= 0.9 * full) * 0.1;
  run(0.5, 0);
  const back = run(1.5, 1), turbo = turboOf(car);
  console.log(`${id} (spool ${turbo ? turbo.spoolS : '-'} s), floored at ${rpm0.toFixed(0)} rpm: torque`
    + ` ${floor.slice(0, 8).map((torque) => torque.toFixed(0)).join(' ')} .. max ${full.toFixed(0)} Nm,`
    + ` 90 % at ${t90.toFixed(1)} s; back on after a 0.5 s lift: ${back.slice(0, 6)
      .map((torque) => torque.toFixed(0)).join(' ')}`);
}
