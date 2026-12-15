import { CAR_CLASSES, classLabel } from '../../../src/carclass.ts';
import { stockLevels, rallyLevels } from '../../../src/carlevels.ts';
import { ROSTER } from '../../../src/cars.ts';
const name = (id) => ROSTER.find((r) => r.id === id)?.name;
for (const c of CAR_CLASSES) {
  if (c.family === 'road') { if (!(c.builds||[]).length) continue; }
  const rows = [...c.cars.map((m) => stockLevels(m)), ...(c.builds||[]).map((m) => rallyLevels(m))].filter(Boolean);
  const rng = (s) => `${Math.min(...rows.map((r) => r[s]))}-${Math.max(...rows.map((r) => r[s]))}`;
  console.log(c.family.padEnd(8), classLabel(c).padEnd(28), 'cars', c.cars.length, 'builds', (c.builds||[]).length, 'ENG', rng('engine'), 'BODY', rng('body'));
}
