// _tyrevalue.mjs - quality per pound: every tyre with its price, its grip on what it is for, its
// life (1 / wearK) and grip x life per 1000 pounds, sorted within each use; then the pairs where a
// dearer tyre of a PREMIUM brand is worse than a cheaper one at the same job, and where a BUDGET
// brand's tyre is better than a premium brand's. INTERTYRES=1 TYREBALANCE=1 node tools/scratch/_tyrevalue.mjs
import { TYRES, TYRE_BRANDS } from '../../src/cars.ts';
import { TYRE_USE, usesOf } from '../../src/tyreuse.ts';
import { setPrice } from '../../src/story/tyrebuy.ts';

const PREMIUM = new Set(['mishlin', 'pirrelly', 'dunflop', 'yokohammer', 'toyoh', 'falkin', 'maxxiss']);
const BUDGET = new Set(['spum', 'wanlee', 'kender', 'westleak', 'linglung', 'nankank', 'coopa',
  'goodyeah', 'goodwrench']);
const FOR = { dry: ['tarmac'], wet: ['wet'], gravel: ['gravel'], dirt: ['dirt'], mud: ['mud'],
  sand: ['sand'], snow: ['snow', 'ice'], mix: ['tarmac', 'wet', 'gravel', 'snow'] };
const grip = (tyre, use) => FOR[use].reduce((sum, key) => sum + (tyre.grip[key] ?? 1), 0) / FOR[use].length;
const life = (tyre) => 1 / (tyre.wearK ?? 1);
const brandName = (id) => TYRE_BRANDS.find((brand) => brand.id === id)?.name ?? id;
const flags = [];
for (const use of Object.keys(TYRE_USE)) {
  const list = TYRES.filter((tyre) => usesOf(tyre.id)[0] === use || (use === 'gravel'
    && usesOf(tyre.id).includes(use) && usesOf(tyre.id)[0] === 'dry'));
  list.sort((one, two) => grip(two, use) * life(two) / setPrice(two.id)
    - grip(one, use) * life(one) / setPrice(one.id));
  console.log(`\n${use.toUpperCase()} (by grip x life per 1000 pounds)`);
  console.log('tyre'.padEnd(16), 'brand'.padEnd(12), 'price', 'grip', 'life', 'g*l/£k  fits');
  for (const tyre of list) {
    const price = setPrice(tyre.id);
    console.log(tyre.id.padEnd(16), brandName(tyre.brand).padEnd(12), String(price).padStart(5),
      grip(tyre, use).toFixed(2), life(tyre).toFixed(2), (grip(tyre, use) * life(tyre) / price * 1000)
        .toFixed(2).padStart(6), ' ', (tyre.fits || []).join('/') || '(series)');
  }
  for (const dear of list) for (const cheap of list) {
    if (dear === cheap || setPrice(dear.id) <= setPrice(cheap.id)) continue;
    const shares = (cheap.fits || []).some((fit) => (dear.fits || []).includes(fit));
    if (!shares) continue;
    const worse = grip(dear, use) <= grip(cheap, use) && life(dear) <= life(cheap);
    if (PREMIUM.has(dear.brand) && worse) flags.push(`premium ${dear.id} (${brandName(dear.brand)} £${setPrice(dear.id)}) `
      + `is no better than ${cheap.id} (${brandName(cheap.brand)} £${setPrice(cheap.id)}) for ${use}`);
    else if (worse) flags.push(`dearer ${dear.id} (£${setPrice(dear.id)}) is no better than ${cheap.id} `
      + `(£${setPrice(cheap.id)}) for ${use}`);
    if (BUDGET.has(cheap.brand) && PREMIUM.has(dear.brand) && !worse && grip(cheap, use) > grip(dear, use)) {
      flags.push(`budget ${cheap.id} (${brandName(cheap.brand)}) out-grips premium ${dear.id} `
        + `(${brandName(dear.brand)}) for ${use}`);
    }
  }
}
console.log('\nFLAGS');
console.log([...new Set(flags)].join('\n') || 'none');
console.log('\nBRANDS and their tyres');
for (const brand of TYRE_BRANDS) {
  const mine = TYRES.filter((tyre) => tyre.brand === brand.id);
  console.log(brand.name.padEnd(14), brand.blurb.padEnd(14), mine.length, mine.map((tyre) => `${tyre.id} £${setPrice(tyre.id)}`).join(', '));
}
