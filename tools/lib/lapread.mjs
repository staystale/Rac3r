// lapread.mjs - the AI tools' read of a car's place round the lap, as the game reads it
// (game/order.ts progressOf): at the car's own level (never the road below a crossover; in the
// lap's own underpass only it), and held - null - on a bridge or in a tunnel off the lap and where
// the lap crosses itself on the ground (world/gradecross.ts). Shared by aifieldcheck.mjs and
// aijokercheck.mjs.
import { queriesAt, querySubtrack } from '../../src/world/tyrewall.ts';
import { inTrackUnderpass, queryLevelOf } from '../../src/world/trackunder.ts';
import { onGround } from '../../src/world/crossinggeo.ts';
import { atGradeCrossing } from '../../src/world/gradecross.ts';

/**
 * A car's nearest point of the lap as the game reads it, or null where the game holds its progress.
 * @param {object} level the level (LEVEL)
 * @param {object} sub its lap
 * @param {object} car the car (x, y, crossing)
 * @returns {object|null} the query, or null
 */
export function lapReadOf(level, sub, car) {
  if (!onGround(car) && !inTrackUnderpass(car)) return null;
  if (atGradeCrossing(level, car.x, car.y)) return null;
  const was = queriesAt(queryLevelOf(car));
  const hit = querySubtrack(sub, car.x, car.y);
  queriesAt(was);
  return hit;
}
