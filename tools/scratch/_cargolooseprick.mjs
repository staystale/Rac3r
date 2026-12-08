// _cargolooseprick.mjs - A TYRE PUNCTURE FROM A PIECE (scratch): a Golf hit at an 18 m/s speed change by
// each kind of loose piece (physics/punctures.ts noteHit, the kind's big-hit chance), 400 trials each; the
// share of cars with a punctured tyre afterwards. node tools/scratch/_cargolooseprick.mjs
import { makeCar, reset } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { hit } from '../../src/damage.ts';
import { noteHit } from '../../src/physics/punctures.ts';
import { isPunctured } from '../../src/physics/tyrepressure.ts';

L.setLevel('test-track');
const TRIALS = 400, out = {};
for (const kind of ['box', 'pallet', 'crate', 'pipe', 'log', 'container', 'barrel', 'wall']) {
  let punctured = 0;
  for (let n = 0; n < TRIALS; n++) {
    const car = makeCar('hatch-fwd'); reset(car, 0, 0, 0);
    car.vx = 0; car.vy = 0; noteHit(car, kind);
    hit(car, 18, 0);
    if ([0, 1, 2, 3].some((corner) => isPunctured(car, corner))) punctured++;
  }
  out[kind] = +(100 * punctured / TRIALS).toFixed(1) + '%';
}
console.log(JSON.stringify(out));
