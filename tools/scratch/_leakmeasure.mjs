// _leakmeasure.mjs - A SPLIT TANKER'S HOLE (scratch; CARGO=1 CARGOSPILL=1): after a wall hit and
// after a roll, the hole's place in the tank's own frame at every step (it must not move), the
// first pool cell's distance from the hole, the steps the spray burst runs (on the impact only).
// node tools/scratch/_leakmeasure.mjs
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES, setLevel } from '../../src/lab.ts';
import { attachTrailer, stepTrailer } from '../../src/physics/trailer.ts';
import { stepRigRoll } from '../../src/physics/trailroll.ts';
import { rolling, stepRoll } from '../../src/roll.ts';
import { hit, hitRoll } from '../../src/damage.ts';
import { stepTankerLeak, holeWorld } from '../../src/world/tankspill.ts';
import { getCell, WEAR_CELL } from '../../src/world/wear.ts';

setLevel('test-track');
const cellsNear = (body) => {
  const out = [];
  for (let gx = -14; gx <= 14; gx++) for (let gy = -14; gy <= 14; gy++) {
    const cell = getCell(Math.floor(body.x / WEAR_CELL) + gx, Math.floor(body.y / WEAR_CELL) + gy, false);
    if (cell && /fuel|milk/.test(String(cell.cover))) out.push([(cell.cx + 0.5) * WEAR_CELL, (cell.cy + 0.5) * WEAR_CELL]);
  }
  return out;
};
const frameOf = (body) => {
  const [hx, hy] = holeWorld(body), cosH = Math.cos(body.heading), sinH = Math.sin(body.heading);
  return [(hx - body.x) * cosH + (hy - body.y) * sinH, -(hx - body.x) * sinH + (hy - body.y) * cosH];
};
for (const how of ['wall', 'roll']) {
  const car = makeCar('scanyah-r450'); reset(car, 0, 0, 0);
  car.trailerChoice = process.env.CHOICE || 'tanker-fuel'; attachTrailer(car);
  const trailer = car.trailer; car.surface = SURFACES.tarmac; trailer.surface = SURFACES.tarmac;
  let sprayAt = [], firstCell = null, holeMin = [99, 99], holeMax = [-99, -99], seen = 0;
  if (how === 'wall') { trailer.vx = 0; trailer.vy = 0; hit(trailer, 22, 6); trailer.sprayS = trailer.sprayS; }
  for (let tick = 0; tick < 120 * 8; tick++) {
    const v0x = trailer.vx, v0y = trailer.vy;
    if (how === 'roll') {
      if (tick === 60) { car.vx = 0; trailer.pinFree = true; trailer.vx = 0; trailer.vy = 9;
        (await import('../../src/roll.ts')).startRoll(trailer, 1, 8); }
      if (trailer.roll) stepRoll(trailer, dt, (kind, side, weight) => hitRoll(trailer, kind, side, weight));
    }
    stepTankerLeak(trailer, dt);
    if (trailer.hole) {
      const [along, across] = frameOf(trailer);
      holeMin = [Math.min(holeMin[0], along), Math.min(holeMin[1], across)];
      holeMax = [Math.max(holeMax[0], along), Math.max(holeMax[1], across)];
      if (trailer.sprayS > 0) sprayAt.push(tick);
      if (!firstCell) {
        const cells = cellsNear(trailer), [hx, hy] = holeWorld(trailer);
        if (cells.length) firstCell = { tick, dist: Math.min(...cells.map(([cx, cy]) => Math.hypot(cx - hx, cy - hy))), n: cells.length };
      }
    }
  }
  console.log(how, JSON.stringify({ hole: trailer.hole, holeRangeInBodyFrame: { along: holeMax[0] - holeMin[0], across: holeMax[1] - holeMin[1] },
    firstCell, sprayTicks: sprayAt.length, sprayFirst: sprayAt[0], sprayLast: sprayAt[sprayAt.length - 1], litresLeft: Math.round(trailer.litres) }));
}
