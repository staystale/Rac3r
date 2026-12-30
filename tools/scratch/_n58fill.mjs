// _n58fill.mjs - how many mixed cars a home's gravel and field place (?homegarage)
// env: HOMEGARAGE=1 HOMEBUY=1 STORYHUB=1 STORY=1 CARSTLE=1
// node tools/scratch/_n58fill.mjs [draws] [home id] [cars]
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { parkInYard } from '../../src/story/yardpark.ts';
import { sceneOf } from '../../src/world/levels/homes/scene.ts';

const DRAWS = Number(process.argv[2] || 20);
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
const scene = sceneOf(process.argv[3] || 'carstle'), yard = scene.yard();
const COUNT = Number(process.argv[4] || 250);
let worst = Infinity, total = 0;
for (let draw = 0; draw < DRAWS; draw++) {
  const cars = Array.from({ length: COUNT }, (unused, i) => {
    const row = POOL[(draw * 31 + i * 17) % POOL.length];
    return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw };
  });
  const spots = parkInYard(cars, yard);
  const own = parkInYard(cars, { ...yard, overflow: undefined });
  const placed = spots.filter(Boolean).length, gravel = own.filter(Boolean).length;
  worst = Math.min(worst, placed);
  total += placed;
  if (draw < 3) console.log('draw', draw, 'placed', placed, 'of', COUNT, 'gravel', gravel);
}
console.log('worst', worst, 'mean', (total / DRAWS).toFixed(1));
