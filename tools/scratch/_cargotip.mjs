// _cargotip.mjs - the odds a TIPPING tanker opens its tank (scratch; CARGO=1 CARGOSPILL=1): the trailer held
// in the lifted-wheel state at a lean for N seconds, 400 trials each. node tools/scratch/_cargotip.mjs
import { makeCar, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import * as L from '../../src/lab.ts';
import { stepTankerLeak } from '../../src/world/tankspill.ts';
L.setLevel('test-track');
for (const lean of [0.08, 0.15, 0.3]) {
  for (const seconds of [1, 2, 4]) {
    let opened = 0;
    for (let trial = 0; trial < 400; trial++) {
      const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0);
      car.trailerChoice = 'tanker-fuel'; attachTrailer(car);
      const trailer = car.trailer; trailer.roll = { phase: 'tipping', phi: lean, w: 0, still: 0 };
      for (let step = 0; step < seconds / dt; step++) stepTankerLeak(trailer, dt);
      if (trailer.leakLps > 0) opened++;
    }
    console.log(`lean ${lean} rad for ${seconds} s: opened ${(opened / 4).toFixed(0)} %`);
  }
}
