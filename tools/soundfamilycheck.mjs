// soundfamilycheck.mjs - COVERAGE of the engine sound families (CLAUDE.md sim rule 12): walks the
// WHOLE roster and lists the cars per family (src/enginefamily.ts), and the ones with no family
// (they keep today's live engine voice). Fails on a car the rule throws on.
import { CAR_IDS } from '../src/cars.ts';
import { makeCar } from '../src/vehicle.ts';
import { familyOfCar, litresOfCar } from '../src/enginefamily.ts';
import { engineKindOf } from '../src/carlevels.ts';

const groups = new Map();
let bad = 0;
for (const id of CAR_IDS) {
  const spec = makeCar(id).spec;
  let family = null;
  try { family = familyOfCar(id, spec.cyl); } catch (err) { bad++; console.log('FAIL', id, err.message); }
  const key = family ?? 'none';
  const note = `${id}(${spec.cyl ?? '-'}cyl ${engineKindOf(id) ?? 'no row'} ${litresOfCar(id)}L)`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(note);
}
console.log(`roster: ${CAR_IDS.length} cars`);
for (const [family, list] of [...groups].sort()) {
  console.log(`\n${family}: ${list.length}\n  ${list.join(', ')}`);
}
const none = groups.get('none') ?? [];
console.log(`\nunmapped (today's sound): ${none.length}`);
process.exitCode = bad ? 1 : 0;
