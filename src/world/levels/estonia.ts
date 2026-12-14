// world/levels/estonia.ts - ESTONIA (Rally Estonia's fast gravel, behind ?estonia=1): the Veski -
// Prangli county road and the start of the Kogemae road in south Estonia, east of Elva, a wide fast
// gravel road over low crests between pine and birch forest and open fields. The road is OSM ways
// 41809880, 1294723531, 1294723532 and 1187910747 (ASSUMED to be a stage's road), traced by
// tools/wrcstagetrace.mjs with its EU-DEM heights (venues/estonia.ts), half scale, laid by
// wrcstage.ts. The jumps are AUTHORED crests (the Fafe and Ouninpohja mechanism) at the places
// where the heights show a crest. WHAT IT IS MEANT TO FAIL YOU AT: flat out over a crest, then
// landing late for the bend after it.
import { SURFACES } from '../surfaces.ts';
import { ESTONIA_ROAD, ESTONIA_RISE } from './venues/estonia.ts';
import { RALLY_BUSHES } from './bushes.ts';
import { buildWrcStage } from './wrcstage.ts';
import { balesOf, forestAndFieldsOf } from './estoniadress.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Level } from '../types.ts';

// m: the road's width (an Estonian gravel county road, ASSUMED); the hour (day)
const ESTONIA_ROAD_M = 6.5, ESTONIA_HOUR = 14;
// the share of the trees that are pines (the rest birch and other broadleaf); the dressing's seed
const ESTONIA_PINE_SHARE = 0.55, ESTONIA_SEED = 9547;
// the jumps wanted: LIPS (Jump.drop: a face of `half` m climbing to a sharp lip, the road falling
// away over `drop` m, then flat: the way Rally Estonia's crests tip over a ridge). Road m of the
// lip, its height, face length, drop run (m). Hand-picked on the road's straightest runs (it bends
// at radius 50-200 m nearly all the way): 45 to 80 m straight before the big ones, 65 to 175 m
// after, so a flight lands on the road. The least radius rule is off (30), 200 m between lips
const ESTONIA_STRAIGHT_R = 30, ESTONIA_APART_M = 200;
const ESTONIA_JUMPS: Jump[] = [
  { at: 360, height: 1.2, half: 24, drop: 18 },
  { at: 640, height: 3, half: 28, drop: 32 },
  { at: 1000, height: 2.6, half: 26, drop: 30 },
  { at: 1530, height: 1.8, half: 24, drop: 22 },
  { at: 2250, height: 2.2, half: 26, drop: 26 }].map((jump) => ({ ...jump,
  straightR: ESTONIA_STRAIGHT_R, apartM: ESTONIA_APART_M }));
/** The stage's name (a parody; the owner's register decides). */
export const ESTONIA_NAME = 'Estonian Lift-Off';
/** The stage's length at half scale, m (the menu shows it before the stage is built). */
export const ESTONIA_KM_M = 2650;

/**
 * Builds ESTONIA (on first use: world/load.ts buildLevel).
 * @returns the level
 */
export function buildEstonia(): Level {
  return buildWrcStage({
    id: 'estonia', name: ESTONIA_NAME, road: ESTONIA_ROAD, rises: ESTONIA_RISE,
    widthM: ESTONIA_ROAD_M, surface: SURFACES.gravel, base: SURFACES.grass, seed: ESTONIA_SEED,
    theme: 'forest', hour: ESTONIA_HOUR, firShare: ESTONIA_PINE_SHARE, bushes: RALLY_BUSHES,
    jumps: ESTONIA_JUMPS, scenery: forestAndFieldsOf, loose: balesOf, crowdsClear: true,
    boardsClear: true, dressClear: true,
  });
}
