// _rolledcarproof.mjs - ?rolledcar (headless, contact.ts as game/sim.ts runs it): a hatch driven at
// 0.5 m/s square into the side of a held rolled CAR, from each side, at each roll step: where it first
// touches (its nearest edge's distance from the rolled car's centre line) against the edge as DRAWN
// (the JSON of tools/scratch/_drawnedge.mjs). The gap is touch - drawn edge: + a wall in the air, - a
// body overlapping the drawn shape. ROLLEDCAR=1 DRAWN=drawn.json node tools/scratch/_rolledcarproof.mjs
import { readFileSync } from 'node:fs';
import { makeCar, reset } from '../../src/vehicle.ts';
import { spec as rowSpec } from '../../src/cars.ts';
import { carContact } from '../../src/contact.ts';
import { rolledFoot } from '../../src/physics/rollfoot.ts';

const drawn = JSON.parse(readFileSync(process.env.DRAWN, 'utf8'));
const hatchHalf = rowSpec('hatch-rwd').len * 0.48;
const f2 = (v) => (v >= 0 ? '+' : '') + v.toFixed(2);
/** A held rolled car at the origin. */
function rolled(id, deg) {
  const car = makeCar(id); reset(car, 0, 0, 0);
  car.vx = car.vy = car.yawRate = 0;
  car.roll = { phase: 'side', phi: deg * Math.PI / 180, w: 0, still: 0 };
  return car;
}
/** The driven hatch: at local y = side * across, nose toward the rolled car. */
function hatchAt(across, side) {
  const hatch = makeCar('hatch-rwd'); reset(hatch, 0, side * across, -side * Math.PI / 2);
  hatch.vx = hatch.vy = hatch.yawRate = 0; return hatch;
}
console.log(`rolledcar ${process.env.ROLLEDCAR === '1' ? 'ON' : 'off'}; per roll step and side: gap from the first touch to the DRAWN edge, m (+ air, - inside the picture)`);
const worst = [];
for (const [id, byDeg] of Object.entries(drawn)) {
  const cells = [];
  for (const [deg, span] of Object.entries(byDeg)) {
    if (!span) continue;
    const car = rolled(id, Number(deg)), foot = rolledFoot(car);
    for (const side of [1, -1]) {
      const edge = side > 0 ? span[1] : -span[0];
      const hatch = hatchAt(6, side);
      let touchAt = null;
      for (let n = 0; n < 120 * 14 && touchAt === null; n++) {
        hatch.y -= side * 0.5 / 120;
        const before = hatch.y;
        if (carContact(car, hatch) || Math.abs(hatch.y - before) > 1e-6) touchAt = Math.abs(before) - hatchHalf;
        if (touchAt !== null) { car.x = 0; car.y = 0; }
      }
      const gap = touchAt === null ? null : touchAt - edge;
      if (gap !== null) worst.push([Math.abs(gap), id, deg, side]);
      cells.push(`${deg}${side > 0 ? '+' : '-'}:${gap === null ? 'none' : f2(gap)}`);
    }
    void foot;
  }
  console.log(id.padEnd(18), cells.join(' '));
}
worst.sort((first, second) => second[0] - first[0]);
const gaps = worst.map((entry) => entry[0]).sort((first, second) => first - second);
console.log(`cases ${gaps.length}, median |gap| ${gaps[gaps.length >> 1].toFixed(2)} m, worst ${worst.slice(0, 3).map((e) => `${e[1]} ${e[2]}${e[3] > 0 ? '+' : '-'} ${e[0].toFixed(2)}`).join('; ')}`);
