// _oilsource.mjs - WHO SPILLS OIL WHEN A RIG ROLLS (scratch; CARGO=1, no ?cargospill): the trailer alone and the
// cab alone rolled 80 times each (roll.ts with damage.ts hitRoll), the oil cells (cover 'oil') left within 8 m.
import { makeCar, reset } from '../../src/vehicle.ts';
import * as L from '../../src/lab.ts';
import { attachTrailer } from '../../src/physics/trailer.ts';
import { hitRoll } from '../../src/damage.ts';
import { startRoll, stepRoll } from '../../src/roll.ts';
import { getCell, WEAR_CELL } from '../../src/world/wear.ts';

L.setLevel('test-track');
const oilNear = (body) => {
  let count = 0;
  for (let gx = -6; gx <= 6; gx++) for (let gy = -6; gy <= 6; gy++) {
    const cell = getCell(Math.floor(body.x / WEAR_CELL) + gx, Math.floor(body.y / WEAR_CELL) + gy, false);
    if (cell && cell.cover === 'oil') count++;
  }
  return count;
};
for (const who of ['trailer', 'cab']) {
  let spills = 0, cells = 0;
  for (let n = 0; n < 80; n++) {
    const cab = makeCar('scanyah-r450'); reset(cab, 300 * n, 300 * n, 0);
    cab.trailerChoice = 'haulage-logs'; attachTrailer(cab);
    const body = who === 'trailer' ? cab.trailer : cab;
    if (who === 'trailer') reset(body, 300 * n, 300 * n, 0);
    body.vx = 0; body.vy = 9; body.surface = L.SURFACES.tarmac;
    L.clearWear?.();
    startRoll(body, n % 2 ? 1 : -1, 6 + (n % 9));
    for (let step = 0; step < 4000 && body.roll; step++) {
      stepRoll(body, 1 / 120, (kind, side, weight) => hitRoll(body, kind, side, weight));
      if (body.roll && body.roll.phase !== 'rolling' && step > 3000) break;
    }
    const found = oilNear(body);
    if (found) spills++;
    cells += found;
  }
  console.log(who, 'rolled 80 times: oil on the ground after', spills, 'of them,', cells, 'cells in all');
}
