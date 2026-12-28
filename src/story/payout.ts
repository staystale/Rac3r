// story/payout.ts - THE PAY OF A PLACED STORY EVENT (?careerramp; owner 12-23/24): one rule for
// every Story event with places. The winner's base grows steeply with rep (500 at rep 0, 5,000 at
// 500, 50,000 at 1000); early in the career nearly everyone is paid a flat-ish share, later fewer
// places are paid and the top is richer; the podium gets a bonus on top. Highway runs keep their
// solo pay. Pure: no save, no clock.

import { careerPoint } from './repscale.ts';
import { FIX } from '../core/fixes.ts';
import { prizeAt } from './streetclimb.ts';

/** How far along the career a rep puts the player. */
export type Stage = 'early' | 'mid' | 'late';

/** What an event pays: the places paid and the pounds by place. */
export interface Payout { stage: Stage; winBase: number; paid: number; ladder: number[] }

// the rep where the career's pay tops out, and the winner's base at rep 0 and at that rep
const REP_END = 1000, WIN_START = 500, WIN_END = 50000;
// the share of the career each stage ends at
const EARLY_UNTIL = 0.34, MID_UNTIL = 0.67;
// the winner's base grows this share per car over the smallest field (4), by stage
const FIELD_SHARE: Record<Stage, number> = { early: 0.03, mid: 0.06, late: 0.08 };
const SMALLEST_FIELD = 4;
// the last paid place's weight of the win (the places between fall steadily to it), by stage
const WEIGHT_LAST: Record<Stage, number> = { early: 0.4, mid: 0.2, late: 0.2 };
// the podium bonus: 1st, 2nd, 3rd, as a share of the win base
const PODIUM = [0.25, 0.1, 0.05];
// pounds are rounded to this step below 1,000, below 10,000, and above
const ROUND_STEPS: [number, number][] = [[1000, 5], [10000, 25], [Infinity, 100]];

/**
 * The winner's base pay at a rep.
 * @param rep the player's rep
 * @returns pounds
 */
export function winBaseToday(rep: number): number {
  const share = Math.min(1, Math.max(0, careerPoint(rep)) / REP_END);
  return WIN_START * (WIN_END / WIN_START) ** share;
}

/**
 * The stage of the career a rep is in.
 * @param rep the player's rep
 * @returns the stage
 */
export function stageOf(rep: number): Stage {
  const share = Math.min(1, Math.max(0, careerPoint(rep)) / REP_END);
  return share < EARLY_UNTIL ? 'early' : share < MID_UNTIL ? 'mid' : 'late';
}

/**
 * The places paid in a field at a stage: all but the last early, the top half mid, the top third
 * late.
 * @param stage the stage
 * @param cars cars in the race, you included
 * @returns places
 */
export function paidPlacesOf(stage: Stage, cars: number): number {
  return stage === 'early' ? Math.max(1, cars - 1) : stage === 'mid' ? Math.ceil(cars / 2)
    : Math.max(2, Math.ceil(cars / 3));
}

/**
 * The sponsors' bonus for a place (the deals system fills this in; none yet).
 * @param place 1-based
 * @param winBase the winner's base pay, pounds
 * @returns extra pounds
 */
export function sponsorBonus(place: number, winBase: number): number {
  return place > 0 && winBase > 0 ? 0 : 0;
}

/** @returns pounds rounded to the step of its size */
function roundPounds(pounds: number): number {
  const step = (ROUND_STEPS.find(([under]) => pounds < under) ?? ROUND_STEPS[2])[1];
  return Math.round(pounds / step) * step;
}

/** The factor of a ten-car race's first prize on the winner's base (the field and the podium). */
const firstOverBase = (stage: Stage): number => (1 + FIELD_SHARE[stage] * (TEN_CARS
  - SMALLEST_FIELD)) * (1 + PODIUM[0]);
const TEN_CARS = 10;

/**
 * The winner's base at a rep: with ?streetclimb the one prize climb (story/streetclimb.ts), else
 * the career's own steep line.
 * @param rep the player's rep
 * @returns pounds
 */
export function winBaseOf(rep: number): number {
  return FIX.streetclimb ? prizeAt(rep) / firstOverBase(stageOf(rep)) : winBaseToday(rep);
}

/** The ladder for a base: the winner's base grown by the field, by place, podium added. */
function ladderFor(base: number, stage: Stage, cars: number): Payout {
  const paid = paidPlacesOf(stage, cars);
  const winBase = base * (1 + FIELD_SHARE[stage] * Math.max(0, cars - SMALLEST_FIELD));
  const ladder = Array.from({ length: paid }, (unused, index) => {
    const weight = index === 0 ? 1 : WEIGHT_LAST[stage] ** (index / Math.max(1, paid - 1));
    return roundPounds(winBase * (weight + (PODIUM[index] ?? 0)) + sponsorBonus(index + 1,
      winBase));
  });
  return { stage, winBase: roundPounds(winBase), paid, ladder };
}

/** What an event paid before ?streetclimb: the career's own line (the floor of a challenge's pay). */
export const payoutToday = (rep: number, cars: number): Payout => ladderFor(winBaseToday(rep),
  stageOf(rep), cars);

/**
 * What a placed event pays by place.
 * @param rep the player's rep when the race was set up
 * @param cars cars in the race, you included
 * @param notBelowToday ?streetclimb: no place pays less than the career's own line did (a challenge)
 * @returns the stage, the winner's base, the paid places and the pounds by place (podium and
 * sponsor bonuses included)
 */
export function payoutOf(rep: number, cars: number, notBelowToday = false): Payout {
  const stage = stageOf(rep), now = ladderFor(winBaseOf(rep), stage, cars);
  if (!notBelowToday || !FIX.streetclimb) return now;
  const was = payoutToday(rep, cars);
  return { ...now, ladder: now.ladder.map((pounds, i) => Math.max(pounds, was.ladder[i])) };
}
