// _pace.mjs: where the 0-100 time goes (gears, shifts, launch slip, limiter). node tools/scratch/_pace.mjs id,id
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
const ids = process.argv[2].split(',');
for (const id of ids) {
  let best = null;
  for (const cap of [0.9, 0.8, 0.7, 0.6, 1]) {
    const car = makeCar(id); reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85];
    const gearT = {}, shifts = []; let t0 = 0, t50 = 0, t100 = 0, slipT = 0, slipSum = 0, lim = 0, lastG = 1, shiftStart = -1, launchRpm = 0, shiftT = 0;
    let time = 0;
    for (; time < 30; time += DT) {
      car.surface = SURFACES.racetarmac;
      step(car, { steer: 0, throttle: car.t.vLong < 15 ? cap : 1, brake: 0, handbrake: 0 }, DT);
      const v = car.t.vLong;
      gearT[car.gear] = (gearT[car.gear] || 0) + DT;
      if (time < 1.0) { launchRpm = Math.max(launchRpm, car.rpm); }
      const sl = car.t.slipSpeedDriven || 0;
      if (v < 15 && sl > 0.3) { slipT += DT; slipSum += sl * DT; }
      if (car.rpm >= car.spec.redline - 50) lim += DT;
      if (car.gear !== lastG) { shifts.push(+time.toFixed(2)); lastG = car.gear; }
      if (!t50 && v >= 13.89) t50 = time;
      if (v >= 27.78) { t100 = time; break; }
    }
    if (t100 && (!best || t100 < best.t100)) best = { cap, t50, t100, gearT, shifts, slipT, slipSum, lim, launchRpm };
  }
  const b = best;
  console.log(id, 'cap', b.cap, '0-50', b.t50.toFixed(2), '50-100', (b.t100 - b.t50).toFixed(2), '0-100', b.t100.toFixed(2),
    'gears', Object.entries(b.gearT).map(([g, s]) => g + ':' + s.toFixed(2)).join(' '), 'shifts@', b.shifts.join(','),
    'slipT', b.slipT.toFixed(2), 'slipSum', b.slipSum.toFixed(2), 'limT', b.lim.toFixed(2), 'rpm<1s', Math.round(b.launchRpm));
}
