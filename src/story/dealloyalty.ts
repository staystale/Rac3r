// story/dealloyalty.ts - HOW MUCH A SPONSOR TRUSTS THE PLAYER (?deals; owner 12-28: keep wearing
// its stickers, driving its cars, winning its events and it offers better deals). Points a
// sponsor, kept in the deals state: they set the best grade it offers, how often it offers, and
// from TRUSTED whether it offers past its rep window. THE OWNER'S TO CHANGE: every number here.
// No DOM.
import type { DealsState } from './dealoffers.ts';

/** One step of trust: its word, the points it starts at, and what it gives. */
export interface LoyaltyStep {
  word: string;
  from: number;
  gradeCut: number;   // grades taken off the best grade the sponsor can offer
  offerFactor: number;   // times as often it offers
  pastWindow: boolean;   // it keeps offering after its rep window closes
}

/** The steps, lowest first. */
export const LOYALTY_STEPS: LoyaltyStep[] = [
  { word: 'NEW', from: 0, gradeCut: 3, offerFactor: 1, pastWindow: false },
  { word: 'REGULAR', from: 15, gradeCut: 2, offerFactor: 1.5, pastWindow: false },
  { word: 'TRUSTED', from: 40, gradeCut: 1, offerFactor: 2, pastWindow: true },
  { word: 'FAVOURITE', from: 80, gradeCut: 0, offerFactor: 3, pastWindow: true },
];

// points for an event finished under a deal, for 2nd or 3rd on top, for a win on top, the
// multiple in an event the sponsor sponsors, a deal completed, a deal broken
const FINISH_POINTS = 1, PODIUM_POINTS = 1, WIN_POINTS = 2, OWN_EVENT_TIMES = 2;
const COMPLETED_POINTS = 5, BROKEN_POINTS = -10;
// the most points kept (the top step is 80: more changes nothing, and the save stays small)
const MAX_POINTS = 1000;

/** @returns the points a sponsor has given the player (0 for none) */
export const pointsOf = (state: DealsState, brand: string): number =>
  state.loyalty.find((each) => each.brand === brand)?.points ?? 0;

/**
 * The step of trust a sponsor is at.
 * @param state the deals state
 * @param brand the sponsor
 * @returns the step
 */
export function stepOf(state: DealsState, brand: string): LoyaltyStep {
  const points = pointsOf(state, brand);
  return [...LOYALTY_STEPS].reverse().find((each) => points >= each.from) ?? LOYALTY_STEPS[0];
}

/**
 * Adds points to a sponsor (never below 0).
 * @param state the deals state, changed in place
 * @param brand the sponsor
 * @param points the change, negative to take away
 */
export function addLoyalty(state: DealsState, brand: string, points: number): void {
  const entry = state.loyalty.find((each) => each.brand === brand);
  if (entry) entry.points = Math.min(MAX_POINTS, Math.max(0, entry.points + points));
  else state.loyalty.push({ brand, points: Math.min(MAX_POINTS, Math.max(0, points)) });
}

/**
 * The points one finished run earns under a deal.
 * @param place 1-based place (0 when the run has none)
 * @param isOwnEvent the event is this sponsor's own
 * @returns the points
 */
export function runPoints(place: number, isOwnEvent: boolean): number {
  const base = FINISH_POINTS + (place >= 1 && place <= 3 ? PODIUM_POINTS : 0)
    + (place === 1 ? WIN_POINTS : 0);
  return base * (isOwnEvent ? OWN_EVENT_TIMES : 1);
}

/** Gives the sponsors with a live deal their points for a finished run. */
export function creditRun(state: DealsState, place: number, eventBrand: string): void {
  for (const brand of new Set(state.live.map((each) => each.brand))) {
    addLoyalty(state, brand, runPoints(place, brand === eventBrand));
  }
}

/** A deal ran its whole length. */
export const creditCompleted = (state: DealsState, brand: string): void =>
  addLoyalty(state, brand, COMPLETED_POINTS);

/** The player broke a deal. */
export const creditBroken = (state: DealsState, brand: string): void =>
  addLoyalty(state, brand, BROKEN_POINTS);

/**
 * The best grade a sponsor offers the player: its size plus one or the player's level, the
 * smaller, less the step's cut.
 * @param state the deals state
 * @param brand the sponsor
 * @param rank the sponsor's size, 1 to 10
 * @param level the player's place on the rank line, 1 to 10
 * @returns 1 to 10
 */
export function bestGrade(state: DealsState, brand: string, rank: number, level: number): number {
  const cut = stepOf(state, brand).gradeCut;
  return Math.min(10, Math.max(1, Math.floor(Math.min(rank + 1, level)) - cut));
}
