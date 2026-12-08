// _cargolooseinfo.mjs - PIECES RELEASED PER CRASH AND PER ROLL, by cargo (scratch; CARGO=1 CARGOMORE=1
// CARGOLOOSE=1): the trailer hit by a wall (speed changes 8, 14, 22 m/s, from the front and the side) and
// rolled (roll.ts with damage.ts hitRoll as the game runs it), N trials each, the mean pieces released.
// node tools/scratch/_cargolooseinfo.mjs [trials]
import { makeCar, reset } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { startRoll, stepRoll } from '../../src/roll.ts';

const TRIALS = Number(process.argv[2] || 60);
L.setLevel('test-track');
const IDS = ['curtain', 'flatbed-pallets', 'flatbed-pipes', 'flatbed-container', 'box', 'haulage-logs',
  'military-tarp', 'transporter-loaded'];
const fresh = (id) => {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0);
  car.trailerChoice = id === 'curtain' ? undefined : id; attachTrailer(car);
  const trailer = car.trailer; reset(trailer, 0, 0, 0);
  return trailer;
};
const mean = (list) => (list.reduce((sum, val) => sum + val, 0) / list.length).toFixed(2);
for (const id of IDS) {
  const row = { pieces: fresh(id).load.pieces.length };
  for (const dv of [8, 14, 22]) {
    const lost = [];
    for (let n = 0; n < TRIALS; n++) {
      const trailer = fresh(id); trailer.vx = 0; trailer.vy = 0;
      hit(trailer, n % 2 ? dv : 0, n % 2 ? 0 : dv);
      lost.push(trailer.load.lost);
    }
    row['hit' + dv] = mean(lost);
  }
  const lost = [], mass = [];
  for (let n = 0; n < TRIALS; n++) {
    const trailer = fresh(id);
    trailer.vx = 0; trailer.vy = 9; trailer.surface = L.SURFACES.tarmac;
    startRoll(trailer, n % 2 ? 1 : -1, 6 + (n % 9));
    for (let step = 0; step < 4000 && trailer.roll; step++) {
      stepRoll(trailer, 1 / 120, (kind, side, weight) => hitRoll(trailer, kind, side, weight));
      if (trailer.roll && trailer.roll.phase !== 'rolling' && step > 3000) break;
    }
    lost.push(trailer.load.lost); mass.push(Math.round(trailer.spec.mass));
  }
  row.roll = mean(lost); row.massAfterRoll = mean(mass);
  console.log(id.padEnd(20), JSON.stringify(row));
}
