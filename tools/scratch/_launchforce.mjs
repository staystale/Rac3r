// _launchforce.mjs - THE PUSH A CAR LEAVES A SLOPE WITH: the slope's pull set by hand (a car alone,
// flat ground), full throttle and half; the drive tyres' mean force and load, the speed after 10 s.
// node tools/scratch/_launchforce.mjs <car,car> [tcs 0|1]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
const [ids = 'scanyah-r450,volvoh-fh460,hatch-fwd', tcs = '1'] = process.argv.slice(2);
for (const id of ids.split(',')) for (const grade of [0, 0.07, 0.12]) for (const throttle of [1, 0.4]) {
  const car = makeCar(id); reset(car, 0, 0, 0); car.tcsOn = tcs === '1' && !!car.spec.aids?.tcs;
  let force = 0, load = 0, spin = 0, n = 0, prev = 0;
  for (let t = 0; t < 10; t += DT) {
    car.surface = SURFACES.tarmac; car.slopeLong = -car.spec.mass * 9.81 * grade;
    step(car, { steer: 0, throttle, brake: 0, handbrake: 0, reverse: 0 }, DT);
    const now = car.vx; if (t > 1 && t < 4) { force += car.spec.mass * (now - prev) / DT - car.slopeLong; load += car.t.FzR ?? NaN; spin += car.wheelSpin; n++; } prev = now;
  }
  console.log(id.padEnd(13), `${grade * 100}% thr ${throttle}`.padEnd(14), `push ${(force / n / 1000).toFixed(1)} kN of rear load ${(load / n / 1000).toFixed(1)} kN, spin ${(spin / n).toFixed(1)} m/s, 10 s ${(car.vx * 3.6).toFixed(1)} km/h`);
}
