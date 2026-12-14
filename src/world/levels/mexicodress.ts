// world/levels/mexicodress.ts - MEXICO'S DRESSING (world/levels/mexico.ts): the high dry hills
// round Guanajuato - cactus (loose: a hit snaps it) and barrel cactus, dry scrub, reddish volcanic
// boulders and the crowds. A plan for world/levels/wrcscatter.ts: seeded, the same every build,
// nothing nearer the road than the plan's gap.
import { cactusBeside, crowdsBeside, scatterBeside } from './wrcscatter.ts';
import type { CactusPlan, CrowdPlan, ScatterPlan } from './wrcscatter.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// the scrub and boulders: a try every 4 m each side, crowded to the road within 40 m past a 5 m
// bare edge; dry scrub trees (mesquite), reddish boulders
const SCRUB: ScatterPlan = { seed: 0x3e41c0, everyM: 4, edgeGapM: 5, bandM: 40, nearBias: 2.6,
  kinds: [
    { kind: 'tree', pal: 'dry', chance: 0.3, minS: 2.4, moreS: 1.8 },
    { kind: 'rock', pal: 'red', chance: 0.22, minS: 1.4, moreS: 2.4 }] };
// the cactus: a try every 4 m each side, 45 % set one, 45 % of them tall, from 4 m past the edge
const CACTI: CactusPlan = { seed: 0xcac705, everyM: 4, chance: 0.45, tallShare: 0.45, fromM: 4,
  bandM: 20 };
// a crowd every 400 m, 9 m past the edge, 14 m long
const CROWDS: CrowdPlan = { everyM: 400, offM: 9, widthM: 14, heightM: 4, people: 18 };

/**
 * The scrub, the boulders and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function highlandOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const crowds = crowdsBeside(sub, endDist, CROWDS);
  return [...crowds, ...scatterBeside(sub, endDist, [...avoid, ...crowds], SCRUB)];
}

/**
 * The cactus, kept clear of every prop of the level.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param props the level's props
 * @returns the loose cactus
 */
export function cactusOf(sub: Subtrack, endDist: number, props: Prop[]): Cone[] {
  return cactusBeside(sub, endDist, props, CACTI);
}
