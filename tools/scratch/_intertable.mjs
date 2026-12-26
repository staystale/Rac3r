// _intertable.mjs - the best tyre by how wet the road is (0, 10 ... 100 %), for a race car (class
// gt) and a road car (class road): grip on a hard road runs in a line from the dry figure to the
// wet one (physics/tyres.ts tyreGripOn). For each intermediate: where it is the best of its price
// class (tyres that cost no more), and by how much. Run with the switches:
// INTERTYRES=1 [TYREBALANCE=1] node tools/scratch/_intertable.mjs
import { TYRES } from '../../src/cars.ts';
import { setPrice } from '../../src/story/tyrebuy.ts';

const at = (tyre, wet) => tyre.grip.tarmac + (tyre.grip.wet - tyre.grip.tarmac) * wet;
const STEPS = Array.from({ length: 21 }, (unused, index) => index * 5);
for (const [cls, label] of [['gt', 'RACE CAR (gt)'], ['road', 'ROAD CAR (road)']]) {
  const mine = TYRES.filter((tyre) => tyre.fits.includes(cls) && tyre.id !== 'pre-spun');
  console.log('\n' + label, 'best by wetness (all tyres)');
  for (const wet of [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]) {
    const top = [...mine].sort((one, two) => at(two, wet / 100) - at(one, wet / 100));
    console.log(String(wet).padStart(4) + '%', top.slice(0, 3).map((tyre) =>
      `${tyre.id} ${at(tyre, wet / 100).toFixed(3)} £${setPrice(tyre.id)}`).join(' | '));
  }
  for (const inter of mine.filter((tyre) => tyre.inter)) {
    const price = setPrice(inter.id);
    const rivals = mine.filter((tyre) => tyre !== inter && setPrice(tyre.id) <= price);
    const margin = (wet) => at(inter, wet / 100) - Math.max(...rivals.map((tyre) =>
      at(tyre, wet / 100)));
    const lead = STEPS.filter((wet) => margin(wet) > 0);
    const best = Math.max(...STEPS.map(margin));
    console.log(`  ${inter.id} £${price} (${inter.grip.tarmac}/${inter.grip.wet}) best of its price`
      + ` class at`, lead.length ? `${lead[0]}% to ${lead[lead.length - 1]}% wet` : 'NOWHERE',
    `| biggest lead ${best.toFixed(3)} at ${STEPS.find((wet) => margin(wet) === best)}%`,
    '| at 0%', margin(0).toFixed(3), 'at 100%', margin(100).toFixed(3));
  }
}
