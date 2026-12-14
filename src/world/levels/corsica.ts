// world/levels/corsica.ts - CORSICA (the Tour de Corse's mountain tarmac, behind ?corsica=1): the
// D 56 above Appricciani in the hills north-east of Ajaccio, driven uphill, narrow and twisting
// between maquis scrub, granite boulders and dry-stone walls. The road is OSM ways 701822222,
// 1286414159, 1102370962 and 1102370961 (ASSUMED to be the stage's road), traced by
// tools/wrcstagetrace.mjs with its EU-DEM heights (venues/corsica.ts), half scale, laid by
// wrcstage.ts. WHAT IT IS MEANT TO FAIL YOU AT: a long run of blind hairpins on a narrow road,
// where a wide line meets a stone wall or a boulder and the tarmac gives no slide.
import { SURFACES } from '../surfaces.ts';
import { CORSICA_ROAD, CORSICA_RISE } from './venues/corsica.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { maquisOf } from './corsicadress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a Corsican departmental road, ASSUMED); the hour (late morning)
const CORSICA_ROAD_M = 5.5, CORSICA_HOUR = 11;
// the share of the trees that are pines (the rest are oaks); the stage dressing's seed
const CORSICA_PINE_SHARE = 0.6, CORSICA_SEED = 7741;
/** The stage's name (a parody; the owner's register decides). */
export const CORSICA_NAME = 'Corsican Corkscrew';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const CORSICA_KM_M = 2500;

/**
 * Builds CORSICA (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildCorsica(): Level {
  return buildWrcStage({
    id: 'corsica', name: CORSICA_NAME, road: CORSICA_ROAD, rises: CORSICA_RISE,
    widthM: CORSICA_ROAD_M, surface: SURFACES.tarmac, base: SURFACES.grass, seed: CORSICA_SEED,
    theme: 'alpine', hour: CORSICA_HOUR, firShare: CORSICA_PINE_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: maquisOf, crowdsClear: true, boardsClear: true, lines: true,
  });
}
