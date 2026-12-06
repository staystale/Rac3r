// _pacetrace.mjs: a launch traced every 0.25 s. node tools/scratch/_pacetrace.mjs id [cap]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
const id = process.argv[2], cap = Number(process.argv[3] || 1);
const car = makeCar(id); reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85];
console.log(id, 'driveEff', car.spec.driveEff, 'tcsOn', car.tcsOn, 'drive', car.spec.drive, 'shiftTime', car.spec.shiftTime);
let prev = 0;
for (let time = 0, n = 0; time < 6; time += DT, n++) {
  car.surface = SURFACES.racetarmac;
  step(car, { steer: 0, throttle: car.t.vLong < 15 ? cap : 1, brake: 0, handbrake: 0 }, DT);
  if (n % 30 === 0) {
    const a = (car.t.vLong - prev) / (30 * DT); prev = car.t.vLong;
    console.log(time.toFixed(2), 'v', (car.t.vLong * 3.6).toFixed(0), 'a', a.toFixed(1), 'g', car.gear, 'rpm', Math.round(car.rpm),
      'wspin', (car.wheelSpin || 0).toFixed(2), 'tcsK', (car.tcsK ?? 0).toFixed(2), 'boost', (car.boost ?? -1).toFixed(2), 'clutch', car.clutch.toFixed(2), 'slipDr', (car.t.slipSpeedDriven || 0).toFixed(2));
  }
  if (car.t.vLong >= 27.78) { console.log('100 at', time.toFixed(2)); break; }
}
