// story/careerlean.ts - WHAT THE USED PLACES LEAN TO AT EACH STEP OF YOUR CAREER (?buycars;
// story/sitedata.ts LEAN): the step from the ladder, the budget from the difficulty's start money,
// and the lists of cars an advert slot may draw from - the ones you could nearly afford, the ones
// that also fit an event open at that step, the ones the step leans to. No DOM, no clock; node
// tests it (tools/buycarscheck.mjs). The ladder's rungs are read, never copied.
import { CAREER_RUNGS } from './eventladder.ts';
import { EVENTS, fitsEvent } from './events.ts';
import { START_MONEY } from './save.ts';
import { carValueOf } from '../upgradeprice.ts';
import { engineLitresOf, stockLevels } from '../carlevels.ts';
import { LEAN, TYRE_RESERVE } from './sitedata.ts';
import type { Lean } from './sitedata.ts';
import type { StorySave } from './save.ts';

/** What a used place needs to know of the player: the ladder step and the budget. */
export interface Career { step: number; budget: number }

/** How a slot is drawn: affordable and fitting an open event, only affordable, or any. */
export type SlotRole = 'fits' | 'afford' | 'plain';

/**
 * The ladder step of a rep: how many rungs it has reached, less one (0 at the start, and until
 * the second rung: the first highway run is no step of its own).
 * @param rep the player's rep
 * @returns the step, 0 up
 */
export function stepOf(rep: number): number {
  let step = 0;
  CAREER_RUNGS.forEach((rung, index) => {
    if (rep >= rung.rep) step = index;
  });
  return step;
}

/**
 * The career of a save.
 * @param save the Story save
 * @returns the step of its rep and the start money of its difficulty less the tyre reserve
 */
export const careerOf = (save: StorySave): Career => ({ step: stepOf(save.rep),
  budget: START_MONEY[save.diff] - TYRE_RESERVE });

/** The lean of a step (the last row serves every step after it). */
export const leanOf = (step: number): Lean => LEAN[Math.min(LEAN.length - 1, step)];

/**
 * How a slot of a place is drawn at a step: the first slots always fit an open event, the next
 * ones are always affordable, the rest are the step's lean.
 * @param count the place's adverts at a time
 * @param slot the slot
 * @param step the ladder step
 * @returns the role
 */
export function roleOf(count: number, slot: number, step: number): SlotRole {
  const lean = leanOf(step);
  if (slot < Math.ceil(count * lean.fits)) return 'fits';
  return slot < Math.ceil(count * lean.afford) ? 'afford' : 'plain';
}

// the answers already worked out, by step, car and levels: a place's adverts are dealt again from
// their first day, so the same few cars are asked about thousands of times
const FITS = new Map<string, boolean>();

/**
 * Whether a car at its levels fits a row open at a step: a driving-licence event, not "coming",
 * whose rep the step's rung has reached.
 * @param step the ladder step
 * @param carId the car
 * @param levels its levels
 * @returns true when one open event takes it
 */
export function fitsOpenAtStep(step: number, carId: string, levels:
  NonNullable<ReturnType<typeof stockLevels>>): boolean {
  const key = step + '|' + carId + '|' + Object.values(levels).join(',');
  const known = FITS.get(key);
  if (known !== undefined) return known;
  const rung = CAREER_RUNGS[Math.min(CAREER_RUNGS.length - 1, step)].rep;
  const fits = EVENTS.some((event) => !event.coming && event.licence === 'driving'
    && event.rep <= rung
    && fitsEvent(event, carId, levels));
  FITS.set(key, fits);
  return fits;
}

// the lists, kept: one for each place, step, role and budget
const LISTS = new Map<string, string[]>();

/**
 * The cars a slot of a place may draw from at a step.
 * @param siteId the place
 * @param base the cars the place sells at all
 * @param career the player's career
 * @param role the slot's role
 * @param floor the share of a car's USED price its cheapest advert (tired) asks
 * @returns the cars (never empty for a 'plain' slot: the place's own list when none is left)
 */
export function leanCars(siteId: string, base: string[], career: Career, role: SlotRole,
  floor: number): string[] {
  const key = siteId + '|' + career.step + '|' + role + '|' + career.budget;
  const kept = LISTS.get(key);
  if (kept) return kept;
  const lean = leanOf(career.step);
  const small = (carId: string): boolean => !lean.litres || !engineLitresOf(carId)
    || engineLitresOf(carId) <= lean.litres;
  let list = base.filter((carId) => small(carId) && (carValueOf(carId)?.used ?? Infinity)
    <= (role === 'plain' ? lean.ceiling : career.budget / floor));
  if (role === 'fits') {
    list = list.filter((carId) => fitsOpenAtStep(career.step, carId, stockLevels(carId)!));
  }
  if (!list.length) list = role === 'plain' ? base : [];
  LISTS.set(key, list);
  return list;
}
