// _n58same.mjs - the Carstle's parked cars for fleets of 1..120: a hash of every place, printed so the
// switch off and on can be compared (they must match for each fleet size the gravel holds)
import { createHash } from 'node:crypto';
import { ROSTER } from '../../src/cars.ts';
import { CAR_VALUES } from '../../src/carvalues.ts';
import { parkInYard } from '../../src/story/yardpark.ts';
import { sceneOf } from '../../src/world/levels/homes/scene.ts';
const POOL = ROSTER.filter((row) => CAR_VALUES[row.id] && row.len < 5.6);
for (const count of [1, 7, 24, 60, 100, 110, 120]) {
  const hash = createHash('sha1');
  for (let draw = 0; draw < 30; draw++) {
    const cars = Array.from({ length: count }, (unused, i) => {
      const row = POOL[(draw * 31 + i * 17) % POOL.length];
      return { lengthM: row.len, widthM: row.wid, key: 'c' + i, uses: draw }; });
    const spots = parkInYard(cars, sceneOf('carstle').yard());
    // (only the cars the gravel itself places: the field is the new part)
    hash.update(JSON.stringify(spots.map((spot) => spot && spot.x > -40 && spot.x < 40 && spot.y > 8
      && spot.y < 46 ? spot : null)));
  }
  console.log(count, hash.digest('hex').slice(0, 12));
}
