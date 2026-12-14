// world/levels/condor.ts - EL CONDOR (the Rally Argentina's high mountain gravel, behind
// ?condor=1): the Camino de las Altas Cumbres above Cordoba, driven uphill to the plateau's edge,
// grey granite boulders on the slopes and crowds on knolls of rock. The road is OSM way 128163649
// (Ruta Provincial 14, ASSUMED to be the stage's road), traced by tools/wrcstagetrace.mjs with its
// SRTM heights (venues/condor.ts), half scale, laid by wrcstage.ts. No jump: the heights show no
// crest sharp enough to be the real one. WHAT IT IS MEANT TO FAIL YOU AT: a long steady climb of
// loose gravel through hairpins with solid boulders beside the line, where a slide that runs wide
// meets a rock.
import { SURFACES } from '../surfaces.ts';
import { CONDOR_ROAD, CONDOR_RISE } from './venues/condor.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { mountainOf } from './condordress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a provincial gravel road, ASSUMED); the hour (afternoon)
const CONDOR_ROAD_M = 6.5, CONDOR_HOUR = 15;
// the share of the trees that are firs (the plateau grows scrub only); the stage dressing's seed
const CONDOR_PINE_SHARE = 0.05, CONDOR_SEED = 3318;
/** The stage's name (a parody; the owner's register decides). */
export const CONDOR_NAME = 'El Condor-Blimey';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const CONDOR_KM_M = 2600;

/**
 * Builds EL CONDOR (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildCondor(): Level {
  return buildWrcStage({
    id: 'condor', name: CONDOR_NAME, road: CONDOR_ROAD, rises: CONDOR_RISE,
    widthM: CONDOR_ROAD_M, surface: SURFACES.gravel, base: SURFACES.dirt, seed: CONDOR_SEED,
    theme: 'forest', hour: CONDOR_HOUR, firShare: CONDOR_PINE_SHARE, bushes: RALLY_BUSHES,
    jumps: [], scenery: mountainOf, crowdsClear: true,
  });
}
