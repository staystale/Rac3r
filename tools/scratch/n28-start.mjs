import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { createAutoDriver } from '../../src/ai/autodrive.ts';
L.setLevel(process.env.LEVEL);
const sub = L.LEVEL.subtrack, car = makeCar(process.env.CAR);
reset(car, L.LEVEL.spawn.x, L.LEVEL.spawn.y, L.LEVEL.spawn.heading);
const driver = createAutoDriver(sub);
let t = 0, next = 0;
while (t < 25) {
  const input = driver.drive(car);
  L.applyGround(car, PHYSICS_STEP_SECONDS); step(car, input, PHYSICS_STEP_SECONDS); t += PHYSICS_STEP_SECONDS;
  if (t >= next) { next += 1; const q = L.querySubtrack(sub, car.x, car.y); console.log(t.toFixed(0), 'dist', q.trackDist.toFixed(0), 'speed', (Math.hypot(car.vx, car.vy) * 3.6).toFixed(0), 'load', car.loadK.toFixed(2), 'air', car.air > 0 ? car.air.toFixed(2) : 0, 'off', q.dist.toFixed(1)); }
}
