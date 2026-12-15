// cu-reachdiff.mjs - which cars left which series when the TYPE rule joined the spec gate.
//   UPVARIETY=1 (all roster switches on) node tools/scratch/upvariety/cu-reachdiff.mjs
import { ROSTER } from '../../../src/cars.ts';
import { stockLevels } from '../../../src/carlevels.ts';
import { CAR_CLASSES, classLabel, carClassOf, seriesReachOf } from '../../../src/carclass.ts';
import { bandOf, canReachBand } from '../../../src/seriesspec.ts';
import { ASSIGNED } from '../../../src/upgradeprofiles.ts';
const series = CAR_CLASSES.filter((c) => c.family !== 'road' && (c.builds || []).length);
const cars = ROSTER.filter((r) => !/^R\d$/.test(ASSIGNED[r.id] || '') && stockLevels(r.id));
for (const c of series) {
  const band = bandOf(c.cars, c.builds);
  const before = cars.filter((r) => canReachBand(r.id, { ...band, types: [carClassOf(r.id).type] }, carClassOf(r.id).type)).map((r) => r.id);
  const after = new Set(cars.filter((r) => seriesReachOf(r.id).includes(c)).map((r) => r.id));
  const left = before.filter((id) => !after.has(id));
  console.log(`${classLabel(c)} [${c.family}]: ${before.length} -> ${after.size}; left (${left.length}): ${left.map((id) => id + '(' + carClassOf(id).type + ')').join(' ')}`);
}
