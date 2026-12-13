// _rollwallfoot.mjs - ?rollwall: a rolled trailer's collision footprint across it, per trailer type
// and roll step (physics/rollfoot.ts), against the upright box. ROLLWALL=1 node tools/scratch/_rollwallfoot.mjs
import { makeCar, reset } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { rolledFoot } from '../../src/physics/rollfoot.ts';
import { CARGO_CHOICES } from '../../src/physics/cargo.ts';

const deg = (d) => d * Math.PI / 180;
console.log('type'.padEnd(20), 'upright wid', ' roll deg: width (low..high) m');
for (const choice of ['curtain', ...CARGO_CHOICES.map((c) => c.id)]) {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0); car.trailerChoice = choice === 'curtain' ? undefined : choice;
  attachTrailer(car);
  const trailer = car.trailer, cells = [];
  for (const d of [0, 15, 30, 45, 60, 90, 120, 150, 180]) {
    trailer.roll = { phase: 'rolling', phi: deg(d), w: 0, still: 0 };
    const foot = rolledFoot(trailer);
    cells.push(`${d}:` + (foot ? `${(foot.high - foot.low).toFixed(2)}(${foot.low.toFixed(2)}..${foot.high.toFixed(2)})` : 'box'));
  }
  console.log(choice.padEnd(20), String(trailer.spec.wid).padEnd(10), cells.join(' '));
}
