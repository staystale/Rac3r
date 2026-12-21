// ft-ratio.mjs - round 5 (node only): every car whose full-pedal braking is over the road cars' 1.8 g (brakeScale.ts ratio below 1)
import { ROSTER, spec } from '../../src/cars.ts';
const rows = [];
let total = 0;
for (const row of ROSTER) { total++; const s = spec(row.id); const g = s.brakeMaxDecel; if (g > 1.8) rows.push([row.id, row.cls || '', row.kind || '', g, +(1.8 / g).toFixed(2)]); }
console.log('cars', total, 'ratio below 1:', rows.length);
for (const r of rows) console.log(r.join(' | '));
process.exit(0);
