// _interscan.mjs - for candidate dry/wet figures of each intermediate: the span of wetness where
// it leads its price class (0.6-1.15 x its price, same cars), the biggest lead, and its lead at 0
// and 100 %. TYREBALANCE=1 node tools/scratch/_interscan.mjs
import { TYRES } from '../../src/cars.ts';
import { setPrice } from '../../src/story/tyrebuy.ts';

const at = (dry, wet, level) => dry + (wet - dry) * level;
const STEPS = Array.from({ length: 21 }, (unused, index) => index / 20);
const CASES = [['p-inter', 1200, 'gt', [[1.18, 1.22], [1.19, 1.24], [1.2, 1.25], [1.17, 1.26], [1.2, 1.22]]],
  ['yk-damp', 700, 'road', [[1.12, 1.2], [1.12, 1.22], [1.13, 1.22], [1.13, 1.2], [1.11, 1.24]]],
  ['gy-drizzle', 380, 'road', [[1.07, 1.16], [1.07, 1.12], [1.06, 1.12], [1.06, 1.13], [1.05, 1.13]]]];
for (const [name, price, cls, tries] of CASES) {
  const rivals = TYRES.filter((tyre) => tyre.fits.includes(cls) && tyre.id !== 'pre-spun'
    && !tyre.inter && setPrice(tyre.id) >= price * 0.6 && setPrice(tyre.id) <= price * 1.15);
  const best = (level) => Math.max(...rivals.map((tyre) => at(tyre.grip.tarmac, tyre.grip.wet, level)));
  for (const [dry, wet] of tries) {
    const lead = (level) => at(dry, wet, level) - best(level);
    const ahead = STEPS.filter((level) => lead(level) > 0);
    console.log(name.padEnd(11), `${dry}/${wet}`.padEnd(10), 'ahead', ahead.length
      ? `${Math.round(ahead[0] * 100)}-${Math.round(ahead[ahead.length - 1] * 100)}%` : 'nowhere',
    'peak', Math.max(...STEPS.map(lead)).toFixed(3), 'at0', lead(0).toFixed(3), 'at100', lead(1).toFixed(3));
  }
}
