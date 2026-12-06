// _paceloss.mjs: measured acceleration vs the ideal (engine torque x gearing / wheel / mass) in each gear. node ... id,id
import { makeCar, step, reset, torqueAt, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/world/surfaces.ts';
for (const id of process.argv[2].split(',')) {
  const car = makeCar(id); reset(car, 0, 0, 0); car.tyreT = [85, 85, 85, 85];
  const s = car.spec; let prev = 0, rows = [];
  for (let time = 0, n = 0; time < 12; time += DT, n++) {
    car.surface = SURFACES.racetarmac;
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, DT);
    if (n % 60 === 59 && car.clutch === 1 && car.t.vLong > 8 && car.t.vLong < 28) {
      const a = (car.t.vLong - prev) / (60 * DT);
      const tot = s.gears[car.gear - 1] * s.finalDrive;
      const ideal = torqueAt(s, car.rpm) * car.mods.power * (car.boost === undefined ? 1 : Math.min(1, 0.55 + 0.45 * car.boost)) * tot * s.driveEff / s.wheelR / s.mass;
      rows.push(`${(car.t.vLong * 3.6).toFixed(0)}km/h g${car.gear} ${Math.round(car.rpm)}rpm a=${a.toFixed(1)} ideal=${ideal.toFixed(1)} ratio=${(a / ideal).toFixed(2)}`);
    }
    if (n % 60 === 59) prev = car.t.vLong;
  }
  console.log(id, 'mass', s.mass, 'wheelR', s.wheelR.toFixed(3), 'power', car.mods.power, '\n  ' + rows.join('\n  '));
}
