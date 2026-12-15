import { ROSTER } from '../../../src/cars.ts';
import { stockLevels } from '../../../src/carlevels.ts';
import { carClassOf, classLabel } from '../../../src/carclass.ts';
import { ASSIGN } from './profiles.mjs';
const ids = new Set(ROSTER.map((r) => r.id));
console.log('roster', ids.size, 'assigned', Object.keys(ASSIGN).length);
console.log('ASSIGN not in roster:', Object.keys(ASSIGN).filter((i) => !ids.has(i)).join(' '));
for (const r of ROSTER) if (!ASSIGN[r.id]) console.log('UNASSIGNED', r.id, r.name, classLabel(carClassOf(r.id)), JSON.stringify(stockLevels(r.id)), r.mass);
