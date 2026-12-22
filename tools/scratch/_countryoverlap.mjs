// _countryoverlap.mjs - ?openedge: does the countryside lie over the level's own ground? For every
// level, every cell of the countryside ring is laid and each of its zones is sampled every 8 m
// (corners included); a sample is an OVERLAP when the level's own ground (its road, lanes and
// zones: zoneAt) claims the point, and INSIDE when it is on the floor. Both must be 0.
// OPENEDGE=1 node tools/scratch/_countryoverlap.mjs [--ids a,b]
import * as L from '../../src/lab.ts';
import { addStageLevels } from '../../src/stagegen.ts';
import { eachCountryCell, countryRing } from '../../src/world/countryside.ts';
import { zoneAt } from '../../src/world/zones.ts';

addStageLevels();
const args = process.argv.slice(2);
const only = args.includes('--ids') ? args[args.indexOf('--ids') + 1].split(',') : [];
const STEP_M = 8;
let total = 0;

/** The sample points of one zone: a grid over its rectangle, turned with it. */
function samplesOf(zone) {
  const points = [];
  const cosTurn = Math.cos(zone.rot || 0), sinTurn = Math.sin(zone.rot || 0);
  for (let u = -zone.w / 2; u <= zone.w / 2 + 1e-6; u += Math.min(STEP_M, zone.w)) {
    for (let v = -zone.h / 2; v <= zone.h / 2 + 1e-6; v += Math.min(STEP_M, zone.h)) {
      points.push([zone.x + u * cosTurn - v * sinTurn, zone.y + u * sinTurn + v * cosTurn]);
    }
  }
  return points;
}

for (const level of L.LEVELS) {
  if (only.length && !only.includes(level.id)) continue;
  try {
    L.setLevel(level.id);
  } catch (error) {
    console.log('OVERLAP', level.id, 'build failed', error.message);
    continue;
  }
  const ring = countryRing();
  if (!ring) continue;
  let samples = 0, overlap = 0, inside = 0, zones = 0;
  const step = 300;
  for (let x = ring.x0; x < ring.x1; x += step) {
    for (let y = ring.y0; y < ring.y1; y += step) {
      eachCountryCell({ x0: x, y0: y, x1: x + step, y1: y + step }, (cell) => {
        for (const zone of cell.zones) {
          zones++;
          for (const [px, py] of samplesOf(zone)) {
            samples++;
            if (L.edgeOut(px, py) < -0.01) inside++;
            else if (zoneAt(px, py) !== L.LEVEL.base) overlap++;
          }
        }
      });
    }
  }
  total += overlap + inside;
  console.log('OVERLAP', level.id, 'zones', zones, 'samples', samples, 'overlap', overlap,
    'inside floor', inside);
}
console.log('countryoverlap: total ' + total);
process.exit(0);
