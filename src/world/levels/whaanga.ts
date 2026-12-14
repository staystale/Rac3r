// world/levels/whaanga.ts - WHAANGA COAST (Rally New Zealand's coastal gravel, behind
// ?whaanga=1): the Whaanga Coast Road south of Raglan, fast and flowing with the sea on one side
// and farmland on the other. The road is OSM ways 108705227, 1280734236 and 108705226 (ASSUMED to
// be the stage's road), traced by tools/wrcstagetrace.mjs with its SRTM heights and the OSM
// coastline for the sea's edge (venues/whaanga.ts), half scale, laid by wrcstage.ts. The sea is
// the game's scenery water (the 'wet' water covers). WHAT IT IS MEANT TO FAIL YOU AT: carrying
// the coast road's speed into its tight bends, where the runoff is a shelterbelt of trees.
import { SURFACES } from '../surfaces.ts';
import { WHAANGA_ROAD, WHAANGA_RISE } from './venues/whaanga.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { coastOf, seaOf } from './whaangadress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a New Zealand council gravel road, ASSUMED); the hour (late morning)
const WHAANGA_ROAD_M = 6.5, WHAANGA_HOUR = 11;
// the share of the trees that are pines (radiata shelterbelts); the stage dressing's seed
const WHAANGA_PINE_SHARE = 0.25, WHAANGA_SEED = 5527;
/** The stage's name (a parody; the owner's register decides). */
export const WHAANGA_NAME = 'Whaanga Wipeout';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const WHAANGA_KM_M = 2490;

/**
 * Builds WHAANGA COAST (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildWhaanga(): Level {
  return buildWrcStage({
    id: 'whaanga', name: WHAANGA_NAME, road: WHAANGA_ROAD, rises: WHAANGA_RISE,
    widthM: WHAANGA_ROAD_M, surface: SURFACES.gravel, base: SURFACES.grass, seed: WHAANGA_SEED,
    theme: 'forest', hour: WHAANGA_HOUR, firShare: WHAANGA_PINE_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: coastOf, covers: seaOf, crowdsClear: true,
  });
}
