// ga-tyres.mjs - the tyres that fit a car (the shop's own rule, cars.ts tyreFits) with price and grip per
// surface. node tools/scratch/ga-tyres.mjs [car id]
import { ROSTER, TYRES, tyreFits } from '../../src/cars.ts';
const id = process.argv[2] || 'pugoat-206';
const row = ROSTER.find((r) => r.id === id);
console.log(id, 'cls', row.cls, 'rim', row.rimIn, 'stock', row.stockTyre || '-');
for (const t of TYRES.filter((x) => tyreFits(x, row))) {
  const g = t.grip;
  console.log(t.id.padEnd(14), String(t.price).padStart(5), 'tar', g.tarmac, 'wet', g.wet, 'grav', g.gravel, 'dirt', g.dirt, 'mud', g.mud, 'snow', g.snow, 'ice', g.ice, 'opt', JSON.stringify(t.opt || null), 'cold', t.cold || '-');
}
