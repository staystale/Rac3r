// world/levels/estoniadress.ts - ESTONIA'S DRESSING (world/levels/estonia.ts): a pine and birch
// forest crowded to a gravel road and thinned further out, three open fields where the trees
// stand back (with round hay bales, loose), a few grey boulders, and the crowds on the banks,
// thickest at each jump crest and its landing. A plan for world/levels/wrcscatter.ts: seeded, the
// same every build, nothing nearer the road than the plan's gap, the crests' landings kept clear.
import { cactusBeside, crowdsBeside, scatterBeside } from './wrcscatter.ts';
import type { CactusPlan, CrowdPlan, ScatterPlan } from './wrcscatter.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// the forest: a try every 2 m each side, crowded to the road within 38 m past a 5 m bare edge;
// pine and birch (the level's pine share decides which), a few grey boulders
const FOREST: ScatterPlan = { seed: 0xe570, everyM: 2, edgeGapM: 5, bandM: 38, nearBias: 2.4,
  kinds: [
    { kind: 'tree', chance: 0.85, minS: 3.6, moreS: 2.2 },
    { kind: 'rock', pal: 'grey', chance: 0.04, minS: 1.4, moreS: 2 }] };
// the fields: road stretches (road m from, to) where the trees stand back, all but one in
// FIELD_KEEP are dropped within FIELD_BAND_M of the road, round bales lie in them
const FIELDS: [number, number][] = [[330, 520], [1290, 1470], [2060, 2200]];
const FIELD_KEEP = 8, FIELD_BAND_M = 45;
// hay bales: a try every 7 m each side, 38 % set one, from 6 m past the edge over 26 m
const BALES: CactusPlan = { seed: 0xba1e, everyM: 7, chance: 0.38, tallShare: 1, fromM: 6,
  bandM: 26, kinds: ['bale', 'bale'] };
// the crest's clear zone: no tree within CLEAR_ROAD_M of the road from CLEAR_BEFORE_M before the
// crest to CLEAR_AFTER_M past it (the landing included)
const CLEAR_ROAD_M = 26, CLEAR_BEFORE_M = 60, CLEAR_AFTER_M = 110;
// a crowd every 420 m, 9 m past the edge, 14 m long
const CROWD_OFF_M = 9, CROWDS: CrowdPlan = { everyM: 420, offM: CROWD_OFF_M, widthM: 14,
  heightM: 4, people: 18 };
// at a crest: where along it (m from the lip, in half lengths) a crowd stands, and on which side:
// two at the take-off, one past the landing run-out (none where a car comes down)
const JUMP_CROWDS: [number, number][] = [[-0.9, 1], [-0.3, -1], [3.8, 1]];

/**
 * Whether a road distance is in a field.
 * @param dist road distance, m
 * @returns true when it is
 */
function isField(dist: number): boolean {
  return FIELDS.some(([from, until]) => dist >= from && dist <= until);
}

/**
 * The forest, the boulders and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (their zone is kept clear of trees, a crowd stands at each)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function forestAndFieldsOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const half = sub.width / 2;
  const crowds = crowdsBeside(sub, endDist, CROWDS).filter((crowd) => !jumps.some((jump) =>
    Math.abs(jump.at - querySubtrack(sub, crowd.x, crowd.y).trackDist) < jump.half * 4));
  const fans = jumps.flatMap((jump) => JUMP_CROWDS.map(([along, side], index) => {
    const spot = sub.pts.find((point) => point.dist >= jump.at + along * jump.half) || sub.pts[0];
    const off = side * (half + CROWD_OFF_M);
    return { kind: 'crowd', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off,
      rot: spot.heading, w: 14, h: 4, n: 18, seed: index + 40 } as Prop;
  }));
  const plants = scatterBeside(sub, endDist, [...avoid, ...crowds, ...fans], FOREST)
    .filter((prop) => {
      const hit = querySubtrack(sub, prop.x, prop.y), gap = hit.dist - half;
      if (jumps.some((jump) => hit.trackDist > jump.at - CLEAR_BEFORE_M
        && hit.trackDist < jump.at + CLEAR_AFTER_M) && gap < CLEAR_ROAD_M) return false;
      return !(isField(hit.trackDist) && gap < FIELD_BAND_M
        && (prop.seed ?? 0) % FIELD_KEEP !== 0);
    });
  return [...crowds, ...fans, ...plants];
}

/**
 * The round hay bales in the fields, kept clear of every prop of the level.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param props the level's props
 * @returns the loose bales
 */
export function balesOf(sub: Subtrack, endDist: number, props: Prop[]): Cone[] {
  return cactusBeside(sub, endDist, props, BALES).filter((bale) =>
    isField(querySubtrack(sub, bale.x, bale.y).trackDist));
}
