// world/levels/turinirework.ts - COL DE TURNIP 1 AND 2 (?turinirework): Col de Turini in two stages
// on the reworked road (venues/turini-rework.ts, made by tools/turinireshape.mjs: the corkscrew
// and the curls re-laid, the close legs pushed apart, nothing crossing). Stage 1 is the village
// start to the cut, stage 2 the cut to the col; the cut sits on a straight with no other leg
// near, so the stop zone after stage 1 and the run-up before stage 2 stay on clear ground. The
// climb is baked at TURINI_GRADE (0.35 of the real rise; ?turinigrade is a test override) and
// the dressing is kept off every leg by its whole footprint (turinifoot.ts).
import { FIX } from '../../core/fixes.ts';
import { fitClimbRoad } from './climbcurves.ts';
import { flattenHairpinRise } from './hairpinrise.ts';
import { straightOn } from './spikes.ts';
import { buildTuriniFrom, TURINI_RUNUP_M } from './turini.ts';
import {
  TURINI_REWORK_CUT_M, TURINI_REWORK_LENGTH_M, TURINI_REWORK_RISE, TURINI_REWORK_ROAD,
} from './venues/turini-rework.ts';
import type { Level, Point } from '../types.ts';

// the share of the real climb the two stages keep (owner 12-13: "try 0.35")
const TURINI_GRADE = 0.35;
/** One stage: its id and name, the road metres it covers and the seed of its dressing. */
export interface TuriniStage { id: string; name: string; fromM: number; toM: number; seed: number }
/** The two stages (names: the owner's register). */
export const TURINI_STAGES: TuriniStage[] = [
  { id: 'turini-1', name: 'Col de Turnip 1: Moo-linet', fromM: 0, toM: TURINI_REWORK_CUT_M,
    seed: 1047 },
  { id: 'turini-2', name: 'Col de Turnip 2: Hairpin Hullabaloo', fromM: TURINI_REWORK_CUT_M,
    toM: TURINI_REWORK_LENGTH_M, seed: 2093 },
];

/**
 * The first point of the road at or past a distance.
 * @param dists each point's road distance, m
 * @param metres the distance, m
 * @returns the point's index
 */
function indexAt(dists: number[], metres: number): number {
  const found = dists.findIndex((value) => value >= metres);
  return found < 0 ? dists.length - 1 : found;
}

/**
 * Builds one stage of COL DE TURNIP (on first use: world/load.ts buildLevel).
 * @param stage the stage
 * @returns the level
 */
export function buildTuriniStage(stage: TuriniStage): Level {
  const fitted = fitClimbRoad(TURINI_REWORK_ROAD, TURINI_REWORK_RISE);
  const flat = flattenHairpinRise(fitted.road, fitted.rises);
  const grade = FIX.turinigrade > 0 ? FIX.turinigrade : TURINI_GRADE;
  const dists: number[] = [0];
  for (let i = 1; i < fitted.road.length; i++) {
    dists.push(dists[i - 1] + Math.hypot(fitted.road[i][0] - fitted.road[i - 1][0],
      fitted.road[i][1] - fitted.road[i - 1][1]));
  }
  const first = stage.fromM > 0 ? indexAt(dists, stage.fromM) : 0;
  const last = stage.toM >= TURINI_REWORK_LENGTH_M ? fitted.road.length - 1
    : indexAt(dists, stage.toM);
  const road = fitted.road.slice(first, last + 1);
  // (the whole climb scaled about the road's start, then taken from this stage's own start)
  const rises = flat.slice(first, last + 1).map((value) => (value - flat[first]) * grade);
  // (stage 1: a straight run-up as the one stage had; stage 2: the real road behind its start)
  const runUp: Point[] = first === 0
    ? straightOn(road[0], road[1], TURINI_RUNUP_M).reverse()
    : fitted.road.slice(indexAt(dists, stage.fromM - TURINI_RUNUP_M), first);
  return buildTuriniFrom({ id: stage.id, name: stage.name, road, rises, runUp,
    village: first === 0, seed: stage.seed, byFootprint: true });
}

/**
 * The two stages' menu entries (built on first use), for world/levels/index.ts.
 * @returns level stubs with their lap lengths
 */
export function turiniStageLevels(): Level[] {
  return TURINI_STAGES.map((stage) => ({ id: stage.id, name: stage.name,
    _lap: () => stage.toM - stage.fromM, _build: () => buildTuriniStage(stage) } as Level));
}
