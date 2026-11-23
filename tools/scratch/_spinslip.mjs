// _spinslip.mjs - what tools/tyrecheck.mjs test 3 (8 s full throttle from rest on wet tarmac) does
// to the driven tyres, in slip: per car, the driven axle's slip speed (m/s at the contact patch),
// its peak, the time it spends over 1 and over 3 m/s, the slip it adds up (m: the distance the
// tyre scrubs), and the tyres' rise (C over ambient). The physical meaning of the check's bands.
// node tools/scratch/_spinslip.mjs id[,id...]   (a car behind its switch: its NAME=1)
import { makeCar, step, reset, PHYSICS_STEP_SECONDS, TYRE_AMBIENT } from '../../src/vehicle.ts';
import { setAidsDefault } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';

setAidsDefault(false);
for (const id of (process.argv[2] || 'hatch-fwd').split(',')) {
  const car = makeCar(id); reset(car, 0, 0, 0);
  const front = car.spec.drive > 0.5;
  let peak = 0, over1 = 0, over3 = 0, scrub = 0;
  for (let i = 0; i < 8 / PHYSICS_STEP_SECONDS; i++) {
    car.surface = SURFACES.wet;
    step(car, { steer: 0, throttle: 1, brake: 0 }, PHYSICS_STEP_SECONDS);
    const slip = Math.abs(front ? car.t.slipSpeedF : car.t.slipSpeedR);
    peak = Math.max(peak, slip);
    if (slip > 1) over1 += PHYSICS_STEP_SECONDS;
    if (slip > 3) over3 += PHYSICS_STEP_SECONDS;
    scrub += slip * PHYSICS_STEP_SECONDS;
  }
  const temps = car.tyreT, driven = front ? (temps[0] + temps[1]) / 2 : (temps[2] + temps[3]) / 2;
  console.log(`${id.padEnd(13)} slip peak ${peak.toFixed(1)} m/s, over 1 m/s ${over1.toFixed(2)} s,`
    + ` over 3 m/s ${over3.toFixed(2)} s, scrubbed ${scrub.toFixed(1)} m | driven tyres`
    + ` +${(driven - TYRE_AMBIENT).toFixed(1)} C`);
}
