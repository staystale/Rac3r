// story/warmer.ts - THE TYRE WARMER (?tyrewarmer; owner 12-26): bought for the tyre rack, it puts
// every race's tyres on the grid at the heat it is set to: COOL, WARM or HOT. The one table of its
// numbers (price, unlock, the heats, which rivals have one) and the pure rules on a save: the
// state, the buy, the heat set, which heat suits a tyre. No DOM, no game state: node tests it
// (tools/storysavecheck.mjs). The prices, the rep and the shares are PROPOSALS for the owner.
import { tyreGrip } from '../vehicle.ts';
import { moveMoney } from './bank.ts';
import { repOfKind } from './repbykind.ts';
import './represults.ts';
import { WARMER_HEATS } from './save.ts';
import type { Spec } from '../cars.ts';
import type { EventKind } from './events.ts';
import type { Rank } from './ranks.ts';
import type { StorySave } from './save.ts';

/** One heat the warmer can be set to. */
export interface Heat { name: string; celsius: number }

/** The three heats (owner 12-26): cool for wets and road tyres, warm between, hot for slicks. */
export const HEATS: readonly Heat[] = [{ name: 'COOL', celsius: WARMER_HEATS[0] },
  { name: 'WARM', celsius: WARMER_HEATS[1] }, { name: 'HOT', celsius: WARMER_HEATS[2] }];

/**
 * THE WARMER'S NUMBERS. price: pounds. rep: the rep that unlocks it; lowRep and circuitRep: the
 * lower rep that unlocks it with this much rep earned from circuit events. eventRep: an event that
 * opens at this rep or more gives the whole grid warmers (the PRO rank). rivalFromRep: below the
 * event rep a player could have no warmer yet (the lowest unlock), no rival has one.
 */
export const WARMER = { price: 1200, rep: 200, lowRep: 100, circuitRep: 30, eventRep: 900,
  rivalFromRep: 100 };

/** The heat a new warmer is set to when none suits: the middle one. */
export const FIRST_HEAT = HEATS[1].celsius;

/** The event kinds whose rep counts as circuit rep (story/repbykind.ts). */
export const CIRCUIT_KINDS: readonly string[] = ['circuit'];

/** The event kinds whose rivals may have warmers: tarmac circuits and rallycross. */
export const WARMED_KINDS: readonly EventKind[] = ['circuit', 'rx', 'folk'];

/** The share of the rivals of each rank that have a warmer (a proposal). */
export const RIVAL_SHARE: Record<Rank, number> = { ROOKIE: 0, AMATEUR: 0, 'SEMI-PRO': 0.5,
  PRO: 0.8, VETERAN: 1, EXPERT: 1 };

/** Where a warmer stands for a save. */
export type WarmerState = 'locked' | 'sale' | 'owned';

/**
 * The rep earned from circuit events.
 * @param save the save
 * @returns rep
 */
export const circuitRepOf = (save: StorySave): number =>
  CIRCUIT_KINDS.reduce((sum, kind) => sum + repOfKind(save, kind), 0);

/**
 * Whether the warmer's lock is open: its rep, or the lower rep with enough circuit rep.
 * @param save the save
 * @returns true when it can be bought
 */
export const isWarmerOpen = (save: StorySave): boolean => save.rep >= WARMER.rep
  || (save.rep >= WARMER.lowRep && circuitRepOf(save) >= WARMER.circuitRep);

/**
 * @param save the save
 * @returns locked, for sale, or owned
 */
export const warmerStateOf = (save: StorySave): WarmerState => save.warmer !== undefined
  ? 'owned' : isWarmerOpen(save) ? 'sale' : 'locked';

/**
 * What the lock needs, in few words.
 * @returns the words
 */
export const lockWords = (): string => `NEEDS REP ${WARMER.rep}, OR ${WARMER.lowRep} `
  + `AND ${WARMER.circuitRep} FROM CIRCUITS`;

/**
 * Buys the warmer: the price leaves the money through the bank, the warmer is set to a heat.
 * @param save the save, changed in place
 * @param heat the heat it starts at (the one that suits the tyres on the car; none: WARM)
 * @returns bought (false: not for sale, or too dear)
 */
export function buyWarmer(save: StorySave, heat = FIRST_HEAT): boolean {
  if (warmerStateOf(save) !== 'sale' || save.money < WARMER.price) return false;
  moveMoney(save, 'Tyre warmer', -WARMER.price);
  save.warmer = WARMER_HEATS.includes(heat) ? heat : FIRST_HEAT;
  return true;
}

/**
 * Sets the warmer's heat.
 * @param save the save, changed in place
 * @param celsius one of the three heats
 * @returns set (false: none owned, or not one of the heats)
 */
export function setWarmerHeat(save: StorySave, celsius: number): boolean {
  if (save.warmer === undefined || !WARMER_HEATS.includes(celsius)) return false;
  save.warmer = celsius;
  return true;
}

/**
 * The heat that suits a tyre: the one of the three where its grip is best (the cooler on a tie),
 * read from the grip curve (vehicle.ts tyreGrip) of the car's own tyre window.
 * @param spec the car's spec, with its tyre's window fitted
 * @returns degrees C
 */
export function suitingHeat(spec: Pick<Spec, 'tyreOpt' | 'tyrePeak' | 'tyreColdGrip'>): number {
  let best = HEATS[0].celsius, bestGrip = -1;
  for (const heat of HEATS) {
    const grip = tyreGrip(heat.celsius, spec as Spec);
    if (grip > bestGrip + 1e-9) {
      best = heat.celsius;
      bestGrip = grip;
    }
  }
  return best;
}

/**
 * Whether an event gives the whole grid warmers: a circuit, rallycross or folk event whose field
 * is dealt at the PRO rank's rep or more (a pro field, wherever it runs). Stages and hill climbs
 * do not: a later starter's tyres cool while it waits.
 * @param kind the event's kind
 * @param dealtRep the rep the event's field is dealt at (a running series keeps its own)
 * @returns true when every car starts on a warmer
 */
export const eventGivesWarmers = (kind: EventKind, dealtRep: number): boolean =>
  WARMED_KINDS.includes(kind) && dealtRep >= WARMER.eventRep;

/**
 * Whether the rivals of an event may have warmers: a tarmac circuit or rallycross field of an
 * event a player could enter only once the warmer can be unlocked.
 * @param kind the event's kind
 * @param eventRep the rep the event opens at
 * @returns true when its rivals are dealt warmers by rank
 */
export const rivalsMayWarm = (kind: EventKind, eventRep: number): boolean =>
  WARMED_KINDS.includes(kind) && eventRep >= WARMER.rivalFromRep;

/**
 * Whether a rival has a warmer: its rank's share, drawn by the round's seed and its place, so a
 * retry meets the same grid.
 * @param rank the rival's rank
 * @param draw its draw, 0..1 (hash of the round's seed and its place)
 * @returns true when it has one
 */
export const rivalHasWarmer = (rank: Rank, draw: number): boolean => draw < RIVAL_SHARE[rank];
