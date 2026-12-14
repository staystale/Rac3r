// world/levels/mexico.ts - MEXICO (Rally Guanajuato's high gravel, behind ?mexico=1): a hill road
// north-west of Guanajuato at 2450 to 2660 m, dry and dusty, wide enough to slide, with cactus,
// scrub and reddish boulders beside it. The road is OSM ways 199286678, 742226045 and 742226046
// (a gravel track of grade 3, ASSUMED to be the stage's road), traced by tools/wrcstagetrace.mjs
// with its SRTM heights (venues/mexico.ts), half scale, laid by wrcstage.ts. WHAT IT IS MEANT TO
// FAIL YOU AT: a dry, loose, quick road where a slide that runs wide meets a boulder or snaps a
// cactus (the spines puncture a tyre).
import { SURFACES } from '../surfaces.ts';
import { MEXICO_ROAD, MEXICO_RISE } from './venues/mexico.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { cactusOf, highlandOf } from './mexicodress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a wide ranch road, ASSUMED); the hour (early afternoon)
const MEXICO_ROAD_M = 6.5, MEXICO_HOUR = 14;
// the share of the trees that are pines (the highland grows scrub, almost no pines); the seed
const MEXICO_PINE_SHARE = 0.03, MEXICO_SEED = 9136;
/** The stage's name (a parody; the owner's register decides). */
export const MEXICO_NAME = 'Guanajuato Guacamole';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const MEXICO_KM_M = 2520;

/**
 * Builds MEXICO (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildMexico(): Level {
  return buildWrcStage({
    id: 'mexico', name: MEXICO_NAME, road: MEXICO_ROAD, rises: MEXICO_RISE,
    widthM: MEXICO_ROAD_M, surface: SURFACES.gravel, base: SURFACES.dirt, seed: MEXICO_SEED,
    theme: 'desert', hour: MEXICO_HOUR, firShare: MEXICO_PINE_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: highlandOf, loose: cactusOf, crowdsClear: true, boardsClear: true,
  });
}
