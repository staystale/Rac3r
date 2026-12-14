// world/levels/japandress.ts - JAPAN'S DRESSING (world/levels/japan.ts): a plantation of cedar and
// cypress close to a narrow road - dense conifers, a few mossy boulders and the small crowds at
// the bends. A plan for world/levels/wrcscatter.ts: seeded, the same every build, nothing nearer
// the road than the plan's gap.
import { crowdsBeside, scatterBeside } from './wrcscatter.ts';
import type { CrowdPlan, ScatterPlan } from './wrcscatter.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Prop, Subtrack } from '../types.ts';

// the plantation: a try every 1.5 m each side, packed to the road within 24 m past a 5 m bare edge;
// tall conifers (the level's cedar share decides which trees are conifers), a few grey boulders
const PLANTATION: ScatterPlan = { seed: 0x1a9a2, everyM: 1.5, edgeGapM: 5, bandM: 24,
  nearBias: 1.5,
  kinds: [
    { kind: 'tree', chance: 0.85, minS: 3.6, moreS: 2.2 },
    { kind: 'rock', pal: 'grey', chance: 0.04, minS: 1.2, moreS: 1.8 }] };
// a crowd every 600 m, 9 m past the edge, 14 m long
const CROWDS: CrowdPlan = { everyM: 600, offM: 9, widthM: 14, heightM: 4, people: 16 };

/**
 * The plantation, the boulders and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function cedarsOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]): Prop[] {
  const crowds = crowdsBeside(sub, endDist, CROWDS);
  return [...crowds, ...scatterBeside(sub, endDist, [...avoid, ...crowds], PLANTATION)];
}
