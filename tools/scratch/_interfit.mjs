// _interfit.mjs - searches dry / wet grip for an intermediate: the best of its price class (tyres
// from 0.6 to 1.15 times its price that fit the same cars) between about 20 and 55 % wet and
// nowhere else, and never ahead at 0 % or 100 %; prints the candidates by the size of the lead.
// INTERTYRES=0 TYREBALANCE=1 node tools/scratch/_interfit.mjs
import { TYRES } from '../../src/cars.ts';
import { setPrice } from '../../src/story/tyrebuy.ts';

const at = (dry, wet, level) => dry + (wet - dry) * level;
for (const [name, price, cls] of [['p-inter', 1200, 'gt'], ['yk-damp', 700, 'road'],
  ['gy-drizzle', 380, 'road']]) {
  const rivals = TYRES.filter((tyre) => tyre.fits.includes(cls) && tyre.id !== 'pre-spun'
    && setPrice(tyre.id) >= price * 0.6 && setPrice(tyre.id) <= price * 1.15);
  const best = (level) => Math.max(...rivals.map((tyre) => at(tyre.grip.tarmac, tyre.grip.wet, level)));
  const found = [];
  for (let dry = 1.0; dry <= 1.3; dry += 0.01) for (let wet = 1.0; wet <= 1.4; wet += 0.01) {
    const lead = (level) => at(dry, wet, level) - best(level);
    if (lead(0) > -0.01 || lead(1) > -0.01) continue;   // behind at both ends
    const mids = [0.25, 0.3, 0.35, 0.4, 0.45, 0.5].map(lead);
    const outer = [0, 0.05, 0.1, 0.9, 0.95, 1].map(lead);
    if (Math.max(...outer) > 0) continue;
    found.push({ dry: dry.toFixed(2), wet: wet.toFixed(2), mid: Math.min(...mids),
      peak: Math.max(...mids) });
  }
  found.sort((one, two) => two.mid - one.mid);
  console.log(name, '£' + price, 'rivals', rivals.map((tyre) => tyre.id).join(','));
  console.log('  best candidates (dry/wet, the worst lead at 25-50% wet):',
    found.slice(0, 4).map((each) => `${each.dry}/${each.wet} ${each.mid.toFixed(3)} (peak ${each.peak.toFixed(3)})`)
      .join('  |  ') || 'none');
}
