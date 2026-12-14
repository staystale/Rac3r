// world/levels/panzer.ts - PANZERPLATTE (the Rallye Deutschland's concrete-slab range road,
// behind ?panzer=1): fast, narrow, no lines, hinkelstein stones along the edge. The road is the
// Ringstrasse of the Baumholder training area (OSM ways 91686060, 299496879, 91682487, concrete,
// ASSUMED to be part of the stage's roads), traced by tools/wrcstagetrace.mjs with its EU-DEM
// heights (venues/panzer.ts), half scale, laid by wrcstage.ts. WHAT IT IS MEANT TO FAIL YOU AT:
// a hard fast slab road with solid stones close to its edge: a slide that goes wide hits one.
import { SURFACES } from '../surfaces.ts';
import { PANZER_ROAD, PANZER_RISE } from './venues/panzer.ts';
import { buildWrcStage } from './wrcstage.ts';
import { rangeOf } from './panzerdress.ts';
import type { Level } from '../types.ts';

// m: the road's width (a single concrete-slab road, ASSUMED); the hour (day)
const PANZER_ROAD_M = 6, PANZER_HOUR = 14;
// the share of the trees that are firs (the range is open: oaks); the stage dressing's seed
const PANZER_FIR_SHARE = 0.15, PANZER_SEED = 9137;
/** The stage's name (a parody; the owner's register decides). */
export const PANZER_NAME = 'Panzer Pancake';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const PANZER_KM_M = 2570;

/**
 * Builds PANZERPLATTE (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildPanzer(): Level {
  return buildWrcStage({
    id: 'panzer', name: PANZER_NAME, road: PANZER_ROAD, rises: PANZER_RISE,
    widthM: PANZER_ROAD_M, surface: SURFACES.concrete, base: SURFACES.grass, seed: PANZER_SEED,
    theme: 'forest', hour: PANZER_HOUR, firShare: PANZER_FIR_SHARE, jumps: [],
    scenery: rangeOf,
  });
}
