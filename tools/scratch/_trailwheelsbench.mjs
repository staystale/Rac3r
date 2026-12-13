// _trailwheelsbench.mjs - per-step cost (node, one core) of a rig's trailer on snow: the trailer's
// ground + wear + force step, plain (4-point stepWear) against ?trailwheels. Prints microseconds a step.
// node tools/scratch/_trailwheelsbench.mjs ; TRAILWHEELS=1 node tools/scratch/_trailwheelsbench.mjs
import * as L from '../../src/lab.ts';
import { makeCar, step, setAidsDefault } from '../../src/vehicle.ts';
import { hitchTrailer, stepTrailer, chooseTrailer } from '../../src/physics/trailer.ts';
import { applyGround } from '../../src/world/wear.ts';
import { stepTrailerWear } from '../../src/world/trailwear.ts';
import { FIX } from '../../src/core/fixes.ts';
setAidsDefault(true); L.setLevel('lab');
const DT = 1 / 120, car = makeCar('scanyah-r450');
car.x = -230; car.y = 34; car.heading = 0; chooseTrailer(car, 'curtain'); hitchTrailer(car);
const trailer = car.trailer; car.vx = 15; trailer.vx = 15;
let spent = 0, count = 0;
for (let n = 0; n < 60 / DT; n++) {
  const speed = Math.hypot(car.vx, car.vy);
  if (car.x > 230) { car.x = -230; car.rigReset = true; hitchTrailer(car); }
  applyGround(car, DT);
  step(car, { steer: 0, throttle: Math.max(0, Math.min(1, (15 - speed) * 0.5 + 0.15)), brake: 0, handbrake: 0, reverse: 0 }, DT);
  const t0 = performance.now();
  applyGround(trailer, DT);
  if (FIX.trailwheels) stepTrailerWear(trailer, DT);
  stepTrailer(car, 0, DT);
  if (n > 600) { spent += performance.now() - t0; count++; }
}
console.log(`${FIX.trailwheels ? 'ON ' : 'OFF'} trailer step ${(spent / count * 1000).toFixed(1)} us`);
