// story/diamond.ts - THE DIAMOND TROPHY (?trophyset; owner 12-25): one per EVENT, kept for ever in
// the save (StorySave.diamonds, a list of keys). The key is a plain string, today the event's id;
// it can become a car class with no save change.
// To earn it, EVERY ROUND of one season of a championship must be a diamond round:
//   a race (grass, rallycross, folk, circuit): you START THE ROUND LAST on the grid (the slot you
//     were dealt, never chosen) and WIN it, the order with penalties, the result accepted;
//   a timed event (hill climb, rally stage): your time with penalties is within DIAMOND_PACE of
//     the best rival's time, every round.
// Pure functions; no DOM. node tests it (tools/diamondcheck.mjs).
import type { StoryEvent } from './events.ts';
import type { EventRecord } from './eventsave.ts';

// a timed round counts when your time / the best rival's time is at most this (PROPOSAL, the
// owner's "10 % faster than the pack", the pack taken as the best rival: to be confirmed)
export const DIAMOND_PACE = 0.9;

/** What a finished round tells about the diamond. */
export interface RoundFacts {
  wasLast: boolean;   // you started the round last on the grid, however the slot came about
  rivalBestS: number;   // the best rival's time with penalties, s (0 = none finished)
}

/** @returns facts for a round that gives nothing */
export const noFacts = (): RoundFacts => ({ wasLast: false, rivalBestS: 0 });

/** @returns the event's kind is a timed one (a hill climb or a stage) */
export const isTimedEvent = (event: StoryEvent): boolean =>
  event.kind === 'hill' || event.kind === 'rally';

/**
 * The key a diamond is kept under.
 * @param event the event
 * @returns the key (the event's id)
 */
export const diamondKeyOf = (event: StoryEvent): string => event.id;

/**
 * Whether one finished round is a diamond round.
 * @param event the event
 * @param place your place, 1-based (0 = did not finish)
 * @param raceS your time with penalties, s
 * @param facts the round's facts
 * @returns true when the round counts towards the diamond
 */
export function isDiamondRound(event: StoryEvent, place: number, raceS: number,
  facts: RoundFacts): boolean {
  if (place < 1) return false;
  if (isTimedEvent(event)) {
    return raceS > 0 && facts.rivalBestS > 0 && raceS / facts.rivalBestS <= DIAMOND_PACE;
  }
  return facts.wasLast && place === 1;
}

/**
 * Whether a season's record earns the diamond: every round of it a diamond round.
 * @param record the season's record, the last round just written
 * @param event the event
 * @returns true when all the rounds are diamond rounds
 */
export const earnsDiamond = (record: EventRecord, event: StoryEvent): boolean =>
  record.places.length >= event.venues.length && event.venues.length > 0
  && event.venues.every((unused, round) => record.dia?.[round] === true);
