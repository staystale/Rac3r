// fa-climb.mjs (worker FA, ?tyres2): THE STEEPEST CLIMB per tyre. A car from a standstill, full
// throttle, straight, on one ground with a slope force of m g sin(theta) against it (what
// world/wear.ts applySlopeForces sets on a hill): the steepest grade (rise/run, 1 % steps, a
// bisection) at which it still covers REACH_M within LIMIT_S. Every tyre that fits the car, on
// wet grass (damp surface at full wetness), mud, thick mud, sand, snow and ice.
//   [TYRES2=1] node tools/scratch/fa-climb.mjs <car> [tyre,tyre,...|all] [surf,surf,...]
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as DT } from '../../src/vehicle.ts';
import { TYRES, applyTyre, tyreFits, ROSTER } from '../../src/cars.ts';
import { SURFACES } from '../../src/lab.ts';
import { dampSurface } from '../../src/world/wet.ts';

const [carId, tyreArg = 'all', surfArg = 'wetgrass,mud,thickMud,sand,snow,ice'] =
  process.argv.slice(2);
const REACH_M = 30, LIMIT_S = 25;
const GROUNDS = {
  wetgrass: dampSurface(SURFACES.grassShort, 1), mud: SURFACES.mud, thickMud: SURFACES.thickMud,
  sand: SURFACES.sand, snow: SURFACES.snow, ice: SURFACES.ice,
  wetdirt: dampSurface(SURFACES.dirt, 1), wetgravel: dampSurface(SURFACES.gravel, 1),
};
const row = ROSTER.find((entry) => entry.id === carId);
const list = tyreArg === 'all' ? TYRES.filter((tyre) => tyreFits(tyre, row)).map((tyre) => tyre.id)
  : tyreArg.split(',');

/** Whether the car gets REACH_M up this grade on this ground in LIMIT_S. */
function climbs(tyreId, ground, grade) {
  const car = makeCar(carId);
  applyTyre(car.spec, tyreId);
  reset(car, 0, 0, 0);
  const pull = car.spec.mass * 9.81 * Math.sin(Math.atan(grade));
  for (let time = 0; time < LIMIT_S; time += DT) {
    car.surface = ground;
    car.slopeLong = -pull;
    step(car, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, DT);
    if (car.x >= REACH_M) return true;
    if (!Number.isFinite(car.x)) return false;
  }
  return false;
}

/** The steepest grade climbed, in whole per cent. */
function steepest(tyreId, ground) {
  if (!climbs(tyreId, ground, 0)) return 0;
  let low = 0, high = 90;
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2);
    if (climbs(tyreId, ground, mid / 100)) low = mid; else high = mid;
  }
  return low;
}

const grounds = surfArg.split(',');
console.log('car ' + carId + ' (rim ' + row.rimIn + ', drive ' + row.drive + ') %: '
  + grounds.join(' '));
for (const tyreId of list) {
  const tyre = TYRES.find((entry) => entry.id === tyreId);
  const out = grounds.map((name) => String(steepest(tyreId, GROUNDS[name])).padStart(4));
  console.log(tyreId.padEnd(15) + String(tyre.price).padStart(5) + ' ' + out.join(' '));
}
process.exit(0);
