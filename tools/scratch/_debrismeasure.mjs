// _debrismeasure.mjs - PIECES PER CRASH (scratch; CARGO=1 [TRUCKDEBRIS=1]): a car, a cab and a rig's
// trailer each hit a wall (a speed change of 18 m/s, from the front, the side and the rear) and
// rolled (roll.ts, damage.ts hitRoll as game/sim.ts runs it); per crash the pieces left: parts off,
// windows out, wheels off, mirrors and bits, glass cells (the cover cells of 'glass' near it).
// node tools/scratch/_debrismeasure.mjs [trials]
import { makeCar, reset } from '../../src/vehicle.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import * as L from '../../src/lab.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { startRoll, stepRoll } from '../../src/roll.ts';

const TRIALS = Number(process.argv[2] || 100);
L.setLevel('test-track');
const pop = (num) => { let count = 0; for (let n = num || 0; n; n >>= 1) count += n & 1; return count; };
const pieces = (car) => (car.partSpawn || []).length + pop(car.glassOut)
  + (car.wheelOff || []).filter(Boolean).length;

/** A fresh subject: 'car', 'cab' or 'trailer'. */
function subject(kind) {
  const car = makeCar(kind === 'car' ? 'hatch-fwd' : 'scanyah-r450');
  reset(car, 0, 0, 0);
  if (kind !== 'trailer') return car;
  car.trailerChoice = process.env.CHOICE || 'tanker-fuel';
  attachTrailer(car);
  const trailer = car.trailer;
  reset(trailer, 0, 0, 0);
  return trailer;
}

const results = {};
for (const kind of ['car', 'cab', 'trailer']) {
  const hits = [], rolls = [];
  for (let trial = 0; trial < TRIALS; trial++) {
    for (const [name, vx0, vy0] of [['front', 18, 0], ['side', 0, 18], ['rear', -18, 0]]) {
      const car = subject(kind);
      car.vx = 0; car.vy = 0;
      hit(car, vx0, vy0);
      hits.push(pieces(car));
    }
    const car = subject(kind);
    car.vx = 0; car.vy = 9; car.surface = L.SURFACES.tarmac;
    startRoll(car, trial % 2 ? 1 : -1, 6 + (trial % 9));
    for (let step = 0; step < 4000 && car.roll; step++) {
      stepRoll(car, 1 / 120, (kindHit, side, weight) => hitRoll(car, kindHit, side, weight));
      if (car.roll && car.roll.phase !== 'rolling' && step > 3000) break;
    }
    rolls.push(pieces(car));
  }
  const mean = (list) => (list.reduce((sum, val) => sum + val, 0) / list.length).toFixed(2);
  results[kind] = { hit: mean(hits), roll: mean(rolls) };
}
console.log(JSON.stringify(results), 'trials', TRIALS);
