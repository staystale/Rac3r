// world/levels/fafe.ts - FAFE (the Rally de Portugal's Fafe stage, behind ?fafe=1): fast gravel
// through the eucalyptus and pine plantations of the hills above Fafe, crowds on the banks and
// the jump. The road is OSM way 267322686 east of Fafe (ASSUMED to be the stage's road), traced
// by tools/wrcstagetrace.mjs with its EU-DEM heights (venues/fafe.ts), half scale, laid by
// wrcstage.ts. The jump is an AUTHORED crest (the Ouninpohja mechanism) at the road's sharpest
// crest in the heights. WHAT IT IS MEANT TO FAIL YOU AT: carrying speed over the crest and
// landing late for the bend after it.
import { SURFACES } from '../surfaces.ts';
import { FAFE_ROAD, FAFE_RISE } from './venues/fafe.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { plantationOf } from './fafedress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a Portuguese forest gravel road, ASSUMED); the hour (day)
const FAFE_ROAD_M = 6.5, FAFE_HOUR = 13;
// the share of the trees that are pines; the stage dressing's seed
const FAFE_PINE_SHARE = 0.4, FAFE_SEED = 7711;
// the jump wanted: near road m 530 (the heights' sharpest crest: a 15 % climb ending in a shelf),
// 2 m high, 24 m half length (the crest's radius is 2 L^2 / (H pi^2), 58 m)
const FAFE_JUMP = { at: 530, height: 2, half: 24 };
/** The stage's name (a parody; the owner's register decides). */
export const FAFE_NAME = 'Fafe Flyover';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const FAFE_KM_M = 2190;

/**
 * Builds FAFE (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildFafe(): Level {
  return buildWrcStage({
    id: 'fafe', name: FAFE_NAME, road: FAFE_ROAD, rises: FAFE_RISE, widthM: FAFE_ROAD_M,
    surface: SURFACES.gravel, base: SURFACES.grass, seed: FAFE_SEED, theme: 'forest',
    hour: FAFE_HOUR, firShare: FAFE_PINE_SHARE, bushes: RALLY_BUSHES, jumps: [FAFE_JUMP],
    scenery: plantationOf,
  });
}
