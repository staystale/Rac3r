// _rollwallproof.mjs - ?rollwall (headless, contact.ts as game/sim.ts runs it): a hatch driven at 0.5 m/s square
// into the side of a held rolled trailer, from each side, at each roll side: where it first touches (its nearest
// edge's distance from the trailer's centre line) against the DRAWN edge (physics/rollfoot.ts numbers) and the old
// upright half width; and a hatch parked 0.3 m outside the drawn edge: touching or free.
// [ROLLWALL=1] node tools/scratch/_rollwallproof.mjs
import { makeCar, reset } from '../../src/vehicle.ts';
import { spec as rowSpec } from '../../src/cars.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { rolledFoot } from '../../src/physics/rollfoot.ts';
import { CARGO_CHOICES } from '../../src/physics/cargo.ts';
import { carContact } from '../../src/contact.ts';
import { FIX } from '../../src/core/fixes.ts';

const on = FIX.rollwall;
const hatchHalf = rowSpec('hatch-rwd').len * 0.48;   // (it is driven nose first: its half length reaches the trailer)
/** The drawn foot (always computed with the switch on). */
const drawn = (trailer) => { const was = FIX.rollwall; FIX.rollwall = true; const foot = rolledFoot(trailer); FIX.rollwall = was; return foot; };
function rig(choice, phi) {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0); car.trailerChoice = choice === 'curtain' ? undefined : choice;
  attachTrailer(car);
  const trailer = car.trailer;
  trailer.x = 0; trailer.y = 0; trailer.heading = 0; trailer.vx = trailer.vy = 0; trailer.yawRate = 0; trailer.pinFree = true;
  trailer.roll = { phase: 'side', phi, w: 0, still: 0 };
  return trailer;
}
function hatchAt(across, side) {   // a hatch at local y = side*across, heading toward the trailer, at the trailer's middle
  const h = makeCar('hatch-rwd'); reset(h, 0, side * across, -side * Math.PI / 2);
  h.vx = h.vy = 0; h.yawRate = 0; return h;
}
const f2 = (v) => (v >= 0 ? ' ' : '') + v.toFixed(2);
console.log(`rollwall ${on ? 'ON' : 'off'}; hatch half length ${hatchHalf.toFixed(2)} m. per case: first touch edge distance from the centre line (m) | drawn edge | gap to drawn | parked 0.3 m outside drawn edge`);
for (const choice of ['curtain', ...CARGO_CHOICES.map((c) => c.id)]) {
  const cells = [];
  for (const [label, phi] of [['270', 3 * Math.PI / 2], ['90', Math.PI / 2]]) {
    const trailer = rig(choice, phi), foot = drawn(trailer);
    for (const side of [1, -1]) {
      const edge = side > 0 ? foot.high : -foot.low;
      // driven in from 6 m at 0.5 m/s, 1/120 s steps
      const hatch = hatchAt(6, side);
      let touchAt = null;
      for (let n = 0; n < 120 * 14 && touchAt === null; n++) {
        hatch.y -= side * 0.5 / 120;
        const before = hatch.y;
        if (carContact(trailer, hatch) || Math.abs(hatch.y - before) > 1e-6) touchAt = Math.abs(before) - hatchHalf;
      }
      // parked 0.3 m outside the drawn edge
      const parked = hatchAt(edge + 0.3 + hatchHalf, side);
      const px = parked.y; const touch = carContact(trailer, parked);
      cells.push(`${label}${side > 0 ? '+' : '-'}: ${touchAt === null ? 'none' : f2(touchAt)} | ${f2(edge)} | ${touchAt === null ? '-' : f2(touchAt - edge)} | ${touch ? 'HIT' : 'free'}`);
    }
  }
  console.log(choice.padEnd(19), cells.join('  ;  '));
}
