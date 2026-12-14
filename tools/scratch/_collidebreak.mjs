// _collidebreak.mjs - THE MOMENT A PIN BREAKS, through contact.ts carContacts as game/sim.ts runs it
// (a far hatch makes the pass run): the cab and trailer lined up on the pin, pinFree set, the pass run for
// STEPS steps with the bodies at rest; how far each body moved, the speeds the contact gave them.
// [FREETRAILER=1] node tools/scratch/_collidebreak.mjs
import { makeCar, reset } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { carContacts } from '../../src/contact.ts';

const STEPS = 10;
for (const speed of [0, 8]) {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0); attachTrailer(car);
  const trailer = car.trailer, far = makeCar('hatch-rwd'); reset(far, 500, 500, 0);
  car.vx = trailer.vx = speed;
  trailer.pinFree = true;
  const before = { cab: car.x, trailer: trailer.x };
  const first = { cab: 0, trailer: 0 };
  for (let step = 0; step < STEPS; step++) {
    const was = { cab: car.x, trailer: trailer.x };
    carContacts([car, trailer, far]);
    if (step === 0) { first.cab = car.x - was.cab; first.trailer = trailer.x - was.trailer; }
  }
  console.log(`${process.env.FREETRAILER === '1' ? 'ON ' : 'off'} at ${speed} m/s: first step cab ${first.cab.toFixed(2)} m, trailer ${first.trailer.toFixed(2)} m; after ${STEPS} steps cab ${(car.x - before.cab).toFixed(2)} m trailer ${(trailer.x - before.trailer).toFixed(2)} m; speeds ${car.vx.toFixed(2)} / ${trailer.vx.toFixed(2)}; cabClear ${trailer.cabClear}`);
}
