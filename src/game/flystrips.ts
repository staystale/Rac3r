// game/flystrips.ts - HOW MANY STRIPS OF FIELDS A FLY KEEPS IN HAND (game/flyfields.ts), and with
// how few it goes on when the device paints them slower than it flies over them.
import { FIX } from '../core/fixes.ts';
import { coveredFrom } from './flyjoin.ts';
import { shared } from './state.ts';
import type { Trip } from './flytrip.ts';

// strips past the one on the screen before the level is changed: at least so many, and so many s of
// flight (a turned phone's strips are short); and those kept while the level is readied
const STRIPS_AHEAD = 4, STRIPS_AHEAD_S = 4;
export const STRIPS_KEPT = 2;
// ?flyworld: strips past the one on the screen when the fields cover it (the others are painted
// under them, where no live frame waits)
const STRIPS_FIRST = 2;
// ?flyworld: ms of cruise after which it goes on with fewer: one past the screen's (the fields slow
// and stand when they run out, and go on as soon as there are more)
const LATE_MS = 5000;

/** @returns how many strips are kept in hand past the one on the screen */
export const stripsAhead = ({ speed, plan, size }: Trip): number =>
  Math.max(STRIPS_AHEAD, Math.ceil(STRIPS_AHEAD_S * speed * plan.slow / size.stepM));

/** @returns how many strips are painted past the one at a place */
const inHand = (one: Trip, metres: number): number =>
  one.nextStrip - Math.floor(metres / one.size.stepM + 0.5);

/** @returns true when the cruise has gone on for longer than any but a slow device needs */
const isLateCruise = (one: Trip): boolean =>
  FIX.flyworld && one.lastMs - one.cruiseAt > LATE_MS * one.plan.slow;

/** @returns true when the fields may cover the screen at a place of the live cruise */
export function mayCover(one: Trip, metres: number): boolean {
  const first = isLateCruise(one) ? 1 : STRIPS_FIRST;
  return metres >= coveredFrom(one, one.firstStrip)
    && inHand(one, metres) > (FIX.flyworld ? first : stripsAhead(one));
}

/** @returns true when there are strips enough at a place to change the level under them */
export const mayLeave = (one: Trip, metres: number): boolean =>
  inHand(one, metres) > (isLateCruise(one) ? 1 : stripsAhead(one));

/**
 * ?flyworld: a slow device's live camera has flown past the strip painted next: that one would
 * never be seen, and its ground would be painted a second time. The fields start with one ahead.
 * @param one the trip, before the fields cover the screen
 */
export function skipPassed(one: Trip): void {
  const here = Math.floor(one.metres / one.size.stepM + 0.5);
  if (!FIX.flyworld || shared.flyCovers || one.nextStrip >= here) return;
  one.firstStrip = one.nextStrip = here + 1;
}

/** @returns true when the cruise under the fields wants another strip painted */
export const isCruiseShort = (one: Trip): boolean =>
  inHand(one, one.layer.placeNow()) <= stripsAhead(one) + 1;

/**
 * Past the join: is a strip painted next, or what the take-over and the landing need? Once the
 * place of the take-over is passed the rest goes first and the fields slow to a stand (a device
 * that paints strips as slowly as it flies over them would never come to the rest).
 * @param one the trip
 * @param needed the metres the strips must reach
 * @param here the strip on the screen
 * @returns true when a strip is
 */
export function isStripNext(one: Trip, needed: number, here: number): boolean {
  if (one.nextStrip * one.size.stepM >= needed) return false;
  return !isLateJoin(one) && one.nextStrip - Math.max(here, one.firstStrip) <= stripsAhead(one);
}

/** @returns true when the place of the take-over is passed under the fields */
const isLateJoin = (one: Trip): boolean => FIX.flyworld && one.layer.placeNow() > one.takeOver;

/** @returns true when a late take-over, all else being ready, wants a strip more to go on with */
export const isLateShort = (one: Trip): boolean =>
  isLateJoin(one) && inHand(one, one.layer.placeNow()) <= 1;
