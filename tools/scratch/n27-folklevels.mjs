// n27-folklevels.mjs: the folk race's front runners' levels under ?rivalmix2 (upgraded road cars
// fitted up to the band's top) and the rest (none); prints kW per tonne at those levels.
import { EVENTS } from '../../src/story/events.ts';
import { frontOf } from '../../src/story/frontrunners.ts';
import { frontLevelsFor } from '../../src/game/aiupgrades.ts';
import { specAt } from '../../src/seriesspec.ts';
import { stockLevels } from '../../src/carlevels.ts';
for (const id of ['folk-friday', 'folk-sunday-cup']) {
  const ev = EVENTS.find((e) => e.id === id), front = frontOf(ev, 0, 0, 400);
  console.log(id, 'front slots', front.slots.join(','), 'band high', front.bandHigh, 'steps', front.steps);
  front.quick.slice(0, 6).forEach((car, o) => {
    const lv = frontLevelsFor(front, car, 7, front.slots[0]), st = stockLevels(car);
    console.log(' ', car.padEnd(16), 'stock', JSON.stringify(st), 'kW/t', specAt(car, st)?.kwPerTonne.toFixed(1), '-> front', lv && JSON.stringify(lv), 'kW/t', lv && specAt(car, lv)?.kwPerTonne.toFixed(1));
  });
}
