// ai/stagetiming.ts - WHAT A STAGE'S AI DRIVES AGAINST ITS PLAN, BY CONDITION (?stagetiming):
// a car home before your green is not driven, so its time is its plan x a driven / plan ratio. That
// ratio was one number (1.05, measured on dry tarmac); here it is MEASURED for each class of
// conditions by driving full fields through representative stages (tools/scratch/ga-fair.mjs) and
// taking the median driven / plan time of the cars that drove from the line. It is the home cars'
// ratio and the field ratio before any driven car has finished; raceflow.ts fieldRatio blends it
// toward the live field's own as the driven cars finish.
import { SURF_GROUP } from '../cars.ts';
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { WEATHER } from '../world/weather.ts';
import { tyreConditions } from './tyrechoice.ts';
import type { TyreConditions } from './tyrechoice.ts';

/** The classes of conditions, as the ground and the weather class them. */
export type TimingClass = 'dry' | 'wet' | 'mud' | 'snow' | 'ice';
/** What the class measured: the driven / plan ratio of the cars that finished from the line. */
export interface StageTiming { cls: TimingClass; ratio: number }

// the share of the road a loose cover must lie on to class the stage by it, and the wetness (0..1)
// from which a stage is wet
const COVER_SHARE = 0.25, WET_FROM = 0.3;

// MEASURED (tools/scratch/ga-fair.mjs: Ikeaflatpack, the Pugoat 206 class field, REALISH, 20 AI, 11
// cars from the line): the median driven / plan of those that finished. Snow on stock tyres:
// 1 of 16 finished, so the figure is the 3.0 cap (a car over 2 x the winner is a DNF anyway); snow
// with ?aityres fitted tyres: 6 of 11 finished (ratios 1.90-2.64); heavy rain (wetness 0.88): 4 of
// 11 (1.22-2.04); dry: 10 of 11 (1.08-1.11). Ice is read as snow; mud has no row (not measured:
// the one ratio of raceflow.ts); wet is measured on stock tyres only
const TABLE: Partial<Record<TimingClass, { stock: number; fitted: number }>> = {
  dry: { stock: 1.09, fitted: 1.09 },
  wet: { stock: 1.83, fitted: 1.83 },
  snow: { stock: 3, fitted: 2.1 },
  ice: { stock: 3, fitted: 2.1 },
};

/**
 * The class of the conditions: the loose cover on the most of the road (mud and sand are the deep
 * loose class), else wet, else dry.
 * @param conditions the ground along the road and the track's temperature
 * @returns the class
 */
export function timingClassOf(conditions: TyreConditions): TimingClass {
  const shares: Record<string, number> = {};
  for (const surface of conditions.surfaces) {
    const group = SURF_GROUP[(surface.under || surface.id) as keyof typeof SURF_GROUP];
    shares[group] = (shares[group] || 0) + 1 / conditions.surfaces.length;
  }
  if ((shares.ice || 0) >= COVER_SHARE) return 'ice';
  if ((shares.snow || 0) >= COVER_SHARE) return 'snow';
  if ((shares.mud || 0) + (shares.sand || 0) >= COVER_SHARE) return 'mud';
  return WEATHER.wetness >= WET_FROM ? 'wet' : 'dry';
}

// the timing of the stage being set up (null: off, or no road to read)
let current: StageTiming | null = null;

/**
 * Reads the conditions of the stage about to start and keeps their class's timing (null without
 * ?stagetiming).
 * @returns the timing
 */
export function armStageTiming(): StageTiming | null {
  const conditions = FIX.stagetiming && LEVEL.stage && !LEVEL.dakar ? tyreConditions() : null;
  if (!conditions) return current = null;
  const cls = timingClassOf(conditions), row = TABLE[cls];
  if (!row) return current = null;
  return current = { cls, ratio: FIX.aityres ? row.fitted : row.stock };
}

/** @returns the timing of the stage being driven (null: the one ratio of raceflow.ts) */
export const stageTimingNow = (): StageTiming | null => current;
