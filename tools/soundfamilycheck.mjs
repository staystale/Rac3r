// soundfamilycheck.mjs - COVERAGE of the engine sound families (CLAUDE.md sim rule 12): walks the
// WHOLE roster and lists the cars per family (src/enginefamily.ts). Fails on a car with no family
// or one whose family has no baked sounds (assets/sound/manifest.json).
import { readFileSync } from 'node:fs';
import { CAR_IDS } from '../src/cars.ts';
import { makeCar } from '../src/vehicle.ts';
import { familyOfCar, litresOfCar } from '../src/enginefamily.ts';
import { engineKindOf } from '../src/carlevels.ts';

const groups = new Map();
let bad = 0;
const manifest = JSON.parse(readFileSync(new URL('../assets/sound/manifest.json', import.meta.url)));
for (const id of CAR_IDS) {
  const spec = makeCar(id).spec;
  let family = null;
  try { family = familyOfCar(id, spec.cyl); } catch (err) { bad++; console.log('FAIL', id, err.message); }
  const key = family ?? 'none';
  if (!family || !manifest.families[family]) { bad++; console.log('FAIL no baked family:', id, family); }
  const note = `${id}(${spec.cyl ?? '-'}cyl ${engineKindOf(id) ?? 'no row'} ${litresOfCar(id)}L)`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(note);
}
console.log(`roster: ${CAR_IDS.length} cars`);
for (const [family, list] of [...groups].sort()) {
  console.log(`\n${family}: ${list.length}\n  ${list.join(', ')}`);
}
const none = groups.get('none') ?? [];
console.log(`\ncars with no family: ${none.length}`);
if (none.length) bad++;
process.exitCode = bad ? 1 : 0;
