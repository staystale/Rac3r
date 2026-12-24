// does a side hit taken while tipping / rolling start a NEW roll once the car is back on its wheels?
import { makeCar } from '../../src/vehicle.ts';
import { tripCheck, stepRoll } from '../../src/roll.ts';
import * as L from '../../src/lab.ts';
L.setLevel('crash-bench');
const run = (phase) => {
  let rolled = 0;
  for (let i = 0; i < 2000; i++) {
    const car = makeCar('hatch-fwd');
    car.vx = 10; car.heading = 0;
    car.roll = phase ? { phase, phi: 0.2, w: 0, still: 0 } : null;
    if (phase) { car._sideKick = { dir: 1, dv: 12 }; (phase === 'rolling' ? stepRoll(car, 1 / 120, () => {}) : tripCheck(car, 1 / 120)); }
    car.roll = null;                       // back on its wheels, nothing hits it now
    for (let step = 0; step < 240 && !car.roll; step++) tripCheck(car, 1 / 120);
    if (car.roll) rolled++;
  }
  return rolled / 20;
};
console.log('no hit', run(null), '%  hit while tipping', run('tipping'), '%  hit while rolling', run('rolling'), '%');
