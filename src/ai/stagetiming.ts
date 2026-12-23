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
export interface StageTiming { cls: TimingClass; ratio: number; grows: boolean }

// the share of the road a loose cover must lie on to class the stage by it, and the wetness (0..1)
// from which a stage is wet
const COVER_SHARE = 0.25, WET_FROM = 0.3;

// MEASURED (tools/scratch/ga-fair.mjs: Ikeaflatpack, the Pugoat 206 class field, REALISH, 20 AI, 11
// cars from the line): the median driven / plan of those that finished. Snow on stock tyres: 1 of
// 16 finished, so the figure is the 3.0 cap (a car over 2 x the winner is a DNF anyway); snow with
// ?aityres fitted tyres: 6 of 11 finished (ratios 1.90-2.64); heavy rain (wetness 0.88): 4 of 11
// (1.22-2.04); dry gravel: Ikeaflatpack 1.10, Sahara Sandpants 1.12 (11 of 11 finished). Ice is
// read as snow. Mud has no row: no rally stage starts on mud or sand (heavy rain on 7 stages still
// classes wet), so a mud stage falls back to the one ratio of raceflow.ts. Wet is measured on
// stock tyres only
const TABLE: Partial<Record<TimingClass, { stock: number; fitted: number }>> = {
  dry: { stock: 1.1, fitted: 1.1 },
  wet: { stock: 1.83, fitted: 1.83 },
  snow: { stock: 3, fitted: 2.1 },
  ice: { stock: 3, fitted: 2.1 },
};

// SNOW'S ICE BUILDING (measured, Ikeaflatpack snow with ?aityres: the cars that started first ran
// 1.8-2.1 x plan, those that started later 2.1-2.6): the snow ratio is the table's x SNOW_FIRST for
// the first car away, rising to x SNOW_LATE from the SNOW_FULL_AT-th car on
const SNOW_FIRST = 0.9, SNOW_LATE = 1.14, SNOW_FULL_AT = 10;

// MEASURED per stage where one is far off its class (the same field and method): Col de Fromage's
// dry tarmac (13-31 percent hairpin hills: 3 cars of 11 wrecked, 12-32 s off the road each,
// 1.29-1.48, median 1.39)
const STAGE_TABLE: Record<string, Partial<Record<TimingClass, number>>> = {
  'stage-col-de-fromage': { dry: 1.39 },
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
  const cls = timingClassOf(conditions), row = TABLE[cls], own = STAGE_TABLE[LEVEL.id]?.[cls];
  if (!row) return current = null;
  const snowy = cls === 'snow' || cls === 'ice';
  return current = { cls, ratio: own ?? (FIX.aityres ? row.fitted : row.stock),
    grows: snowy && FIX.aityres && own === undefined };
}

/**
 * The ratio for the car that starts in a place: the measured ratio, in snow growing with the cars
 * that went before it (the ice they made).
 * @param timing the stage's timing
 * @param order how many cars start before it (0 = the first car away)
 * @returns the ratio
 */
export function ratioAtStart(timing: StageTiming, order: number): number {
  if (!timing.grows) return timing.ratio;
  const share = Math.max(0, Math.min(1, order / SNOW_FULL_AT));
  return timing.ratio * (SNOW_FIRST + (SNOW_LATE - SNOW_FIRST) * share);
}

/** @returns the timing of the stage being driven (null: the one ratio of raceflow.ts) */
export const stageTimingNow = (): StageTiming | null => current;
