// world/levels/japan.ts - JAPAN (Rally Japan's mountain tarmac, behind ?japan=1): Aichi prefectural
// road 490 and the start of road 19 in the hills east of Toyota, a narrow tarmac road between
// dense cedar and cypress forest, guard rails on the bends. The road is OSM ways 117257684 and
// 117261305 (ASSUMED to be the stage's road), traced by tools/wrcstagetrace.mjs with its SRTM
// heights (venues/japan.ts), half scale, laid by wrcstage.ts. WHAT IT IS MEANT TO FAIL YOU AT: a
// narrow road between trees that start 5 m from its edge, where a wide line meets the trunks.
import { SURFACES } from '../surfaces.ts';
import { JAPAN_ROAD, JAPAN_RISE } from './venues/japan.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { cedarsOf } from './japandress.ts';
import type { Level } from '../types.ts';

// m: the road's width (as the other WRC stages, ASSUMED); the hour (morning)
const JAPAN_ROAD_M = 6.5, JAPAN_HOUR = 10;
// the share of the trees that are conifers (cedar and cypress; the rest broadleaf); the seed
const JAPAN_CEDAR_SHARE = 0.92, JAPAN_SEED = 8123;
/** The stage's name (a parody; the owner's register decides). */
export const JAPAN_NAME = 'Cedar Sayonara';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const JAPAN_KM_M = 2500;

/**
 * Builds JAPAN (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildJapan(): Level {
  return buildWrcStage({
    id: 'japan', name: JAPAN_NAME, road: JAPAN_ROAD, rises: JAPAN_RISE,
    widthM: JAPAN_ROAD_M, surface: SURFACES.tarmac, base: SURFACES.grass, seed: JAPAN_SEED,
    theme: 'alpine', hour: JAPAN_HOUR, firShare: JAPAN_CEDAR_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: cedarsOf, crowdsClear: true, boardsClear: true, dressClear: true,
    lines: true,
    rails: true,
  });
}
