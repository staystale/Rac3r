// car batch 18 plan: per class (family / type / band) the cars, the builds (road versions that join it), and every roster car's name, power, mass
import { ROSTER } from '../../src/cars.ts';
import { CAR_CLASSES, classLabel } from '../../src/carclass.ts';
import { RACE_BUILDS } from '../../src/carlevels.ts';
const by = Object.fromEntries(ROSTER.map((r) => [r.id, r]));
const kw = (r) => { let pk = 0; for (const [rpm, nm] of r.curve || []) pk = Math.max(pk, nm * rpm * Math.PI / 30 / 1000); return Math.round(pk); };
const row = (id) => { const r = by[id]; return r ? `${id} "${r.name}" ${kw(r)}kW ${r.mass}kg drive${r.drive}` : id + ' ??'; };
console.log('ROSTER', ROSTER.length, 'RACE_BUILDS', JSON.stringify(RACE_BUILDS).slice(0, 1500));
const want = process.argv[2] ? process.argv[2].split(',') : ['rally', 'touring', 'gt', 'rx'];
for (const c of CAR_CLASSES) {
  if (!want.includes(c.family)) continue;
  console.log(`\n== ${c.family} / ${classLabel(c)}  cars ${c.cars.length} builds ${(c.builds || []).length}`);
  for (const id of c.cars) console.log('  car   ', row(id));
  for (const id of c.builds || []) console.log('  build ', row(id));
}
