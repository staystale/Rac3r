// world/levels/croatia.ts - CROATIA (the Croatia Rally's hill tarmac, behind ?croatia=1): county
// road 2215 in the Zagorje hills north-west of Zagreb, fast and bumpy (its traced heights roll)
// between villages, vineyards and fields, its tarmac cut and patched. The road is OSM ways
// 162470558, 1079586087, 1132078778 and 1132078777 (ASSUMED to be the stage's road), traced by
// tools/wrcstagetrace.mjs with its EU-DEM heights (venues/croatia.ts), half scale, laid by
// wrcstage.ts. WHAT IT IS MEANT TO FAIL YOU AT: a fast run over the rolling road and patched
// tarmac that unsettles the car before a village bend, where houses and trees stand close.
import { SURFACES } from '../surfaces.ts';
import { CROATIA_ROAD, CROATIA_RISE } from './venues/croatia.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { balesOf, farmlandOf } from './croatiadress.ts';
import type { RoadPatch } from './wrcstage.ts';
import type { Level } from '../types.ts';

// m: the road's width (as the other WRC stages, ASSUMED); the hour (afternoon)
const CROATIA_ROAD_M = 6.5, CROATIA_HOUR = 15;
// the share of the trees that are firs (a hill farm's few conifers); the stage dressing's seed
const CROATIA_FIR_SHARE = 0.1, CROATIA_SEED = 6203;
// the cut and patched stretches: road distance and length (m) laid in broken tarmac, each short
// (a trench or a patch; the AI plans no patch under 15 m: ai/patchPlan.ts), on the straightest
// stretches (heading within 17 degrees over 80 m either side) so none is met mid-bend
const CROATIA_PATCHES: RoadPatch[] = [
  { atM: 230, lengthM: 12, surface: SURFACES.broken },
  { atM: 330, lengthM: 10, surface: SURFACES.broken },
  { atM: 640, lengthM: 14, surface: SURFACES.broken },
  { atM: 1090, lengthM: 12, surface: SURFACES.broken },
  { atM: 1180, lengthM: 10, surface: SURFACES.broken }];
/** The stage's name (a parody; the owner's register decides). */
export const CROATIA_NAME = 'Croatian Crumble';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const CROATIA_KM_M = 2500;

/**
 * Builds CROATIA (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildCroatia(): Level {
  return buildWrcStage({
    id: 'croatia', name: CROATIA_NAME, road: CROATIA_ROAD, rises: CROATIA_RISE,
    widthM: CROATIA_ROAD_M, surface: SURFACES.tarmac, base: SURFACES.grass, seed: CROATIA_SEED,
    theme: 'forest', hour: CROATIA_HOUR, firShare: CROATIA_FIR_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: farmlandOf, loose: balesOf, crowdsClear: true,
    boardsClear: true, dressClear: true, lines: true, patches: CROATIA_PATCHES,
  });
}
