// ai/tyrechoice.ts - THE AI FITS TYRES FOR THE CONDITIONS (?aityres): from the SAME tyre list and
// fit rules the player's shop uses (cars.ts TYRES, tyreFits), a driver picks the tyre that grips
// best on what the road is like now - the surfaces along it (snow, ice, mud, damp, tarmac, gravel)
// and the track temperature - within what it can spend, as well as its skill lets it judge.
//   score   the mean of tyreGripOn over the road's sampled surfaces (physics/tyres.ts: the wet
//           number as the ground is damp) x a cold factor (a tyre under its working window grips
//           less by its own `cold`, a hot one 0.9)
//   budget  CHOICE_BASE_PRICE + CHOICE_SKILL_PRICE x skill, x a seeded 0.75..1.25; the tyre it
//           already wears is always allowed
//   skill   each tyre's score is judged with a seeded error of up to +- CHOICE_ERROR x (1 - skill):
//           a weak driver sometimes picks wrong or stays on cheap rubber
import { ROSTER, TYRES, applyTyre, tyreFits } from '../cars.ts';
import type { Tyre } from '../cars.ts';
import { lcg } from '../core/random.ts';
import { FIX } from '../core/fixes.ts';
import { tyreGripOn } from '../physics/tyres.ts';
import { planGripOf } from '../racegrip.ts';
import { groundAt } from '../world/wear.ts';
import { WEATHER } from '../world/weather.ts';
import { LEVEL } from '../world/state.ts';
import type { Spec } from '../cars.ts';

// the price a driver of skill 0 can spend, and what each point of skill adds (the shop's prices run
// 30-1250)
const CHOICE_BASE_PRICE = 150, CHOICE_SKILL_PRICE = 1100;
// the spread of a driver's budget round that, and the share of a tyre's score a skill-0 driver may
// misjudge by
const CHOICE_BUDGET_SPREAD = 0.25, CHOICE_ERROR = 0.3;
// m between the road points whose ground is read; the grip a tyre over its window's top gives
const SAMPLE_STEP_M = 40, HOT_GRIP = 0.9;
// degrees C under the window at which a tyre's whole cold loss applies
const COLD_SPAN_C = 60;

/** The ground a tyre is judged on: the surfaces along the road and the track's temperature. */
export interface TyreConditions { surfaces: NonNullable<ReturnType<typeof groundAt>['surface']>[];
  trackC: number }

/**
 * The conditions of the event as they stand: the ground at the road's points and the track's
 * temperature (read once per field).
 * @returns the conditions, or null where the level has no road to read
 */
export function tyreConditions(): TyreConditions | null {
  const sub = LEVEL.subtrack;
  if (!sub || LEVEL.endless) return null;
  const surfaces: TyreConditions['surfaces'] = [];
  let lastDist = -Infinity;
  for (const point of sub.pts) {
    if (point.dist - lastDist < SAMPLE_STEP_M) continue;
    lastDist = point.dist;
    const surface = groundAt(point.x, point.y).surface;
    if (surface) surfaces.push(surface);
  }
  return surfaces.length ? { surfaces, trackC: WEATHER.trackC } : null;
}

/**
 * How well a tyre grips on the conditions (1 = Pre-Spun on every surface).
 * @param tyre the tyre
 * @param conditions the ground and the temperature
 * @returns the score
 */
export function tyreScore(tyre: Tyre, conditions: TyreConditions): number {
  let sum = 0;
  for (const surface of conditions.surfaces) sum += tyreGripOn(tyre, surface);
  const mean = sum / conditions.surfaces.length, window = tyre.opt;
  if (!window) return mean;
  const { trackC } = conditions;
  if (trackC < window[0]) {
    const loss = 1 - (tyre.cold ?? HOT_GRIP);
    return mean * (1 - loss * Math.min(1, (window[0] - trackC) / COLD_SPAN_C));
  }
  return trackC > window[1] ? mean * HOT_GRIP : mean;
}

/**
 * The tyre a driver fits: the best judged score of the tyres that fit its car and its budget.
 * @param carId its roster id
 * @param wearing the tyre it wears now (always allowed)
 * @param skill its skill, 0..1
 * @param seed its own seed
 * @param conditions the ground and the temperature
 * @returns the tyre id (the one it wears when nothing judges better)
 */
export function chooseTyre(carId: string, wearing: string, skill: number, seed: number,
  conditions: TyreConditions): string {
  const row = ROSTER.find((each) => each.id === carId);
  if (!row) return wearing;
  const rand = lcg((seed * 2654435761) >>> 0);
  const budget = (CHOICE_BASE_PRICE + CHOICE_SKILL_PRICE * skill)
    * (1 - CHOICE_BUDGET_SPREAD + 2 * CHOICE_BUDGET_SPREAD * rand());
  let best = wearing, bestScore = -Infinity;
  for (const tyre of TYRES) {
    if (tyre.id !== wearing && (!tyreFits(tyre, row) || tyre.price > budget)) continue;
    const error = (rand() * 2 - 1) * CHOICE_ERROR * (1 - skill);
    const judged = tyreScore(tyre, conditions) * (1 + error);
    if (judged > bestScore) {
      bestScore = judged;
      best = tyre.id;
    }
  }
  return best;
}

/**
 * Fits an AI car the tyre its driver chooses for the conditions (a race build's plan grip follows
 * its tyre).
 * @param spec the car's spec
 * @param gripLat its suspension grip mod (the race build's plan grip)
 * @param skill the driver's skill
 * @param seed the driver's own seed
 * @param conditions the ground and the temperature
 */
export function fitConditionTyre(spec: Spec, gripLat: number, skill: number, seed: number,
  conditions: TyreConditions): void {
  const carId = String(spec.id).split('#')[0], wearing = spec.tyre ? spec.tyre.id : 'pre-spun';
  const chosen = chooseTyre(carId, wearing, skill, seed, conditions);
  if (chosen === wearing) return;
  applyTyre(spec, chosen);
  if (spec.planGrip && spec.tyre) spec.planGrip = planGripOf(gripLat, spec.tyre);
}

/**
 * The field's tyre fitter: fits each AI car its driver's choice for the conditions as they stand
 * now, or does nothing without ?aityres.
 * @returns a function for each car (its spec, mods, driver skill and seed)
 */
export function conditionTyreFitter(): (spec: Spec, mods: { gripLat?: number }, skill: number,
  seed: number) => void {
  const conditions = FIX.aityres ? tyreConditions() : null;
  return (spec, mods, skill, seed) => {
    if (conditions) fitConditionTyre(spec, mods.gripLat || 1, skill, seed, conditions);
  };
}
