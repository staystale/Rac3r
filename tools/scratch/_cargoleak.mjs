// _cargoroll.mjs - HOW OFTEN A TIPPED OR ROLLED TANKER LEAKS (scratch; CARGO=1 CARGOSPILL=1): the
// Scanyah with a fuel tanker in a circle of random speed and lock until its trailer lifts a wheel or
// goes over, the game's own steps (damage.ts hit and hitRoll on the trailer as game/sim.ts runs them);
// per trial: tipped (wheels lifted), rolled (went over), leaked. node tools/scratch/_cargoroll.mjs [trials] [choice]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepTipping } from '../../src/physics/tip.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll, tripCheck } from '../../src/roll.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { stepTankerLeak } from '../../src/world/tankspill.ts';

const TRIALS = Number(process.argv[2] || 24), CHOICE = process.argv[3] || 'tanker-fuel';
let seed = 11;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const rows = { tipped: 0, rolled: 0, leakedTipOnly: 0, leakedRoll: 0, tipOnly: 0, none: 0 };
for (let trial = 0; trial < TRIALS; trial++) {
  const car = makeCar('scanyah-r450');
  reset(car, 0, 0, 0);
  car.trailerChoice = CHOICE;
  attachTrailer(car);
  car.surface = SURFACES.tarmac;
  const trailer = car.trailer;
  const steer = 0.1 + rnd() * 0.2, ramp = 0.35 + rnd() * 0.5;
  let tipped = false, rolled = false, time = 0, easeFrom = null;
  while (time < 60 && !(rolled && time - rolled > 4)) {
    car.surface = SURFACES.tarmac; trailer.surface = SURFACES.tarmac;
    const v0x = trailer.vx, v0y = trailer.vy;
    // (the speed ramps up until the trailer lifts a wheel, then the throttle is lifted)
    if (easeFrom === null && trailer.roll) easeFrom = time;
    const input = { steer, throttle: easeFrom !== null ? 0 : car.t.vLong < 6 + ramp * time ? 1 : 0.2, brake: 0, handbrake: 0, reverse: 0 };
    if (rolling(car)) stepRoll(car, dt, () => {});
    else { step(car, input, dt); tripCheck(car, dt, () => 0); stepTipping(car, dt); }
    hit(trailer, v0x, v0y);
    stepTankerLeak(trailer, dt);
    stepRigRoll(car, trailer, { vx: v0x, vy: v0y }, () => stepTrailer(car, input.brake, dt),
      (body) => stepRoll(body, dt, (kind, side, weight) => hitRoll(body, kind, side, weight)), dt);
    const phase = trailer.roll?.phase;
    if (phase === 'tipping') tipped = true;
    if (phase && phase !== 'tipping' && !rolled) rolled = time || 0.0001;
    time += dt;
  }
  const leaked = (trailer.leakLps || 0) > 0 || trailer.litres < 24999;
  if (tipped) rows.tipped++;
  if (rolled) rows.rolled++;
  if (rolled && leaked) rows.leakedRoll++;
  if (tipped && !rolled) { rows.tipOnly++; if (leaked) rows.leakedTipOnly++; }
  if (!tipped && !rolled) rows.none++;
}
console.log(`${CHOICE}: ${TRIALS} trials | tipped ${rows.tipped}, rolled ${rows.rolled}, no event ${rows.none}`);
console.log(`  rolled and leaked ${rows.leakedRoll} / ${rows.rolled}; tipped without going over ${rows.tipOnly}, of which leaked ${rows.leakedTipOnly}`);
