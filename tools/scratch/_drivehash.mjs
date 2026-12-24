// a fixed drive of every car, hashed: the same number before and after = driving unchanged
import { createHash } from 'node:crypto';
import { makeCar, step } from '../../src/vehicle.ts';
import { ROSTER } from '../../src/cars.ts';
import * as L from '../../src/lab.ts';
L.setLevel('crash-bench');
const sum = createHash('sha1'); let cars = 0;
for (const row of ROSTER) {
  const car = makeCar(row.id ?? row); cars++;
  for (let i = 0; i < 2400; i++) {
    const t = i / 120;
    step(car, { steer: Math.sin(t * 1.3) * (t > 4 ? 0.7 : 0.1), throttle: t % 7 < 5 ? 1 : 0,
      brake: t % 7 > 5.8 ? 0.9 : 0, handbrake: t > 12 && t < 13 ? 1 : 0, reverse: t > 18.5 ? 1 : 0 });
  }
  sum.update([car.x, car.y, car.heading, car.vx, car.vy, car.rpm, ...car.tyreT].join());
}
console.log(cars, 'cars', sum.digest('hex'));
