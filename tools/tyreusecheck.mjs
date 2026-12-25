// tyreusecheck.mjs - node test of the tyre screens' FOR table (src/tyreuse.ts): every tyre in TYRES
// is made for at least one condition, and every id in the table is a tyre of TYRES.
// node tools/tyreusecheck.mjs
import { TYRES } from '../src/cars.ts';
import { TYRE_USE, USE_CONDITIONS, usesOf } from '../src/tyreuse.ts';

const known = new Set(TYRES.map((tyre) => tyre.id));
const problems = [];
for (const tyre of TYRES) {
  if (!usesOf(tyre.id).length) problems.push(`tyre ${tyre.id} is for nothing`);
}
for (const [condition, ids] of Object.entries(TYRE_USE)) {
  for (const id of ids) if (!known.has(id)) problems.push(`${condition}: no tyre called ${id}`);
  if (new Set(ids).size !== ids.length) problems.push(`${condition}: an id twice`);
  if (!USE_CONDITIONS.some((each) => each.id === condition)) {
    problems.push(`${condition}: no button for it`);
  }
}
for (const each of USE_CONDITIONS) {
  if (each.id !== 'all' && !TYRE_USE[each.id]) problems.push(`${each.id}: no table row`);
}
if (problems.length) {
  console.log(problems.join('\n'));
  console.log(`FAIL tyreusecheck: ${problems.length} problem(s)`);
  process.exit(1);
}
console.log(`OK tyreusecheck: ${TYRES.length} tyres, all for something`);
