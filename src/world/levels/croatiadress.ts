// world/levels/croatiadress.ts - CROATIA'S DRESSING (world/levels/croatia.ts): the farmland of the
// Zagorje hills - villages of red-roofed houses with a church, vineyard rows on the slopes,
// scattered broadleaf trees, hay bales (loose) in the fields and the crowds. A plan for
// world/levels/wrcscatter.ts: seeded, the same every build, nothing nearer the road than the
// plan's gap.
import {
  cactusBeside, crowdsBeside, scatterBeside, villagesBeside, vineyardsBeside,
} from './wrcscatter.ts';
import type {
  CactusPlan, CrowdPlan, ScatterPlan, VillagePlan, VineyardPlan,
} from './wrcscatter.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// broadleaf trees and hedgerow: a try every 6 m each side, a loose scatter over 30 m past a 5 m
// bare edge
const TREES: ScatterPlan = { seed: 0xc0a71a, everyM: 6, edgeGapM: 5, bandM: 30, nearBias: 1.8,
  kinds: [{ kind: 'tree', chance: 0.3, minS: 4, moreS: 1.8 }] };
// villages: one every 800 m from 300 m, 130 m long, a house every 15 m a side (7 in 10 places),
// the near side 7 m past the road's edge; the tiled roofs
const VILLAGES: VillagePlan = { seed: 0x2a9e8, everyM: 800, firstM: 300, longM: 130,
  houseEveryM: 15, houseChance: 0.7, offM: 7, moreOffM: 6,
  roofs: ['#9a3f2c', '#8a3a2e', '#a8502f', '#7a5a48', '#8a3a2e', '#6e6a5e'] };
// vineyards: a block 90 m long of 4 rows 3.2 m apart, every 500 m from 150 m, the nearest row
// 12 m past the road's edge, a vine every 2 m
const VINES: VineyardPlan = { seed: 0x71e5, everyM: 500, firstM: 150, longM: 90, offM: 12,
  rows: 4, rowGapM: 3.2, vineGapM: 2, vineS: 1.1 };
// hay bales: a try every 10 m each side, 30 % set one, from 6 m past the edge over 24 m
const BALES: CactusPlan = { seed: 0xba1e5, everyM: 10, chance: 0.3, tallShare: 1, fromM: 6,
  bandM: 24, kinds: ['bale', 'bale'] };
// a crowd every 450 m, 9 m past the edge, 14 m long
const CROWDS: CrowdPlan = { everyM: 450, offM: 9, widthM: 14, heightM: 4, people: 18 };

/**
 * The villages, the vineyards, the trees and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function farmlandOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const crowds = crowdsBeside(sub, endDist, CROWDS);
  const villages = villagesBeside(sub, endDist, [...avoid, ...crowds], VILLAGES);
  // (a house is kept clear of by its diagonal)
  const houses = villages.map((house) => ({ ...house, s: Math.hypot(house.w ?? 0, house.h ?? 0) }));
  const kept = [...avoid, ...crowds, ...houses];
  const vines = vineyardsBeside(sub, endDist, kept, VINES);
  const trees = scatterBeside(sub, endDist, [...kept, ...vines], TREES);
  return [...crowds, ...villages, ...vines, ...trees];
}

/**
 * The hay bales, kept clear of every prop of the level.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param props the level's props
 * @returns the loose bales
 */
export function balesOf(sub: Subtrack, endDist: number, props: Prop[]): Cone[] {
  return cactusBeside(sub, endDist, props, BALES);
}
