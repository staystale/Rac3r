import { bitsOf } from '../../src/carbits.ts';
import { CAR_CLASSES, carClassOf } from '../../src/carclass.ts';
const g = {};
for (const id of new Set(CAR_CLASSES.flatMap((c) => c.cars))) { const b = bitsOf(id); const k = `${b.engine}/${b.radiator}${b.electric ? '/EV' : ''}`; (g[k] ||= []).push(id + ':' + carClassOf(id)?.type); }
for (const [k, v] of Object.entries(g)) console.log(k, v.length, v.slice(0, 4).join(' '));
process.exit(0);
