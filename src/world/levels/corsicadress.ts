// world/levels/corsicadress.ts - CORSICA'S DRESSING (world/levels/corsica.ts): the maquis hillside
// beside a narrow mountain tarmac road - low dry scrub, a few pines and oaks, granite boulders,
// dry-stone terrace walls and the crowds at the bends. A plan for world/levels/wrcscatter.ts:
// seeded, the same every build, nothing nearer the road than the plan's gap.
import {
  crowdsBeside, scatterBeside, wallsBeside,
} from './wrcscatter.ts';
import type { CrowdPlan, ScatterPlan, WallPlan } from './wrcscatter.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Prop, Subtrack } from '../types.ts';

// the maquis: a try every 3 m each side, crowded to the road within 30 m past a 5 m bare edge; dry
// scrub (the maquis), pines and oaks (the level's fir share decides which), grey granite boulders
const MAQUIS: ScatterPlan = { seed: 0xc025, everyM: 3, edgeGapM: 5, bandM: 30, nearBias: 2.2,
  kinds: [
    { kind: 'tree', pal: 'dry', chance: 0.5, minS: 1.8, moreS: 1.8 },
    { kind: 'tree', chance: 0.1, minS: 4, moreS: 2.6 },
    { kind: 'rock', pal: 'grey', chance: 0.16, minS: 1.4, moreS: 2.4 }] };
// terrace walls of 1.5 m stones: a stretch of 50 m every 70 m, 5.5 m past the road's edge, none
// across a hairpin (a turn of over 1.6 rad in 40 m)
const WALLS: WallPlan = { seed: 0x3a11c, everyM: 70, longM: 50, offM: 5.5, stepM: 1.5,
  stoneS: 1.5, pal: 'grey', turnRad: 1.6 };
// a crowd every 420 m, 9 m past the edge, 14 m long
const CROWDS: CrowdPlan = { everyM: 420, offM: 9, widthM: 14, heightM: 4, people: 18 };

/**
 * The maquis, the terrace walls and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function maquisOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const crowds = crowdsBeside(sub, endDist, CROWDS);
  const walls = wallsBeside(sub, endDist, [...avoid, ...crowds], WALLS);
  const plants = scatterBeside(sub, endDist, [...avoid, ...crowds, ...walls], MAQUIS);
  return [...crowds, ...walls, ...plants];
}
