// story/eventbail.ts - A CHAMPIONSHIP DONE IN ONE RUN (?onerun; owner 12-25): which series is under
// way, what bailing out costs, and the bail out itself. A series is UNDER WAY from its first
// accepted round until its last (or until it is bailed out). Bailing out ends the season with no
// bonus, no trophy and no finish written down; the money already paid out stays, the rep earned
// stays (the record's best places are kept), and the event's next entry is the NEXT season: a new
// fee, at the re-run share. Nothing new is stored in the save: the record is just replaced by the
// next season's fresh one. Pure functions on the save; node tests it (tools/storysavecheck.mjs).
import { EVENTS, eventMoney } from './events.ts';
import { freshRecord } from './eventsave.ts';
import { RERUN_SHARE, isSeasonDone, recordOf, seasonFeeOf } from './eventrun.ts';
import { payoutOf } from './payout.ts';
import type { StoryEvent } from './events.ts';
import type { EventRecord } from './eventsave.ts';
import type { StorySave } from './save.ts';

// pounds: money rounds to this step (as eventrun.ts)
const MONEY_STEP = 5;
const roundMoney = (pounds: number): number => Math.round(pounds / MONEY_STEP) * MONEY_STEP;

/** A series under way: its event and this season's record. */
export interface ActiveSeries { event: StoryEvent; record: EventRecord }

/**
 * The championship under way: fee paid, a round accepted, not finished. A save from before the
 * switch with a half-done series has one too. With several (old saves only) the first in the
 * events table comes first.
 * @param save the save
 * @returns the series, or null when none is under way
 */
export function activeSeries(save: StorySave): ActiveSeries | null {
  for (const event of EVENTS) {
    const record = recordOf(save, event.id);
    if (record && record.paid && record.places.length > 0 && !isSeasonDone(record, event)) {
      return { event, record };
    }
  }
  return null;
}

/**
 * The championships under way in a car: the car a season is locked to is its owner's uid on the
 * season's record (?onecard), set once a round has counted.
 * @param save the save
 * @param carUid the owned car's id
 * @returns the series (none: the car is in no season)
 */
export function seasonsHoldingCar(save: StorySave, carUid: string): ActiveSeries[] {
  return EVENTS.flatMap((event) => {
    const record = recordOf(save, event.id);
    return record && record.carUid === carUid && record.paid && record.places.length > 0
      && !isSeasonDone(record, event) ? [{ event, record }] : [];
  });
}

/** What BAIL OUT costs and leaves, in pounds. */
export interface BailFigures { fee: number; bonus: number; kept: number }

/**
 * The prize money a season has paid so far (the ladder at the rep the field was dealt at, at the
 * season's share).
 * @param record the season's record
 * @param event the event
 * @returns pounds
 */
export function prizesWon(record: EventRecord, event: StoryEvent): number {
  const ladder = payoutOf(record.dealt, event.rivals + 1).ladder;
  const share = record.season > 1 ? RERUN_SHARE : 1;
  return record.places.reduce((sum, place) =>
    sum + (place >= 1 ? roundMoney((ladder[place - 1] ?? 0) * share) : 0), 0);
}

/**
 * The figures BAIL OUT's question names.
 * @param series the series under way
 * @returns the entry fee paid, the bonus that will not come, the prizes kept
 */
export function bailFigures(series: ActiveSeries): BailFigures {
  const { event, record } = series, share = record.season > 1 ? RERUN_SHARE : 1;
  return { fee: seasonFeeOf(event, record.dealt, record.season),
    bonus: roundMoney(eventMoney(event, record.dealt).bonus * share),
    kept: prizesWon(record, event) };
}

/**
 * Bails out: the season ends where it stands. The next entry is the next season (fee unpaid,
 * best places, finishes and times kept; no finish is written for this one).
 * @param save the save, changed in place
 * @param event the event
 * @returns the series was under way and is ended
 */
export function bailOut(save: StorySave, event: StoryEvent): boolean {
  const record = recordOf(save, event.id);
  if (!record || !record.paid || record.places.length === 0 || isSeasonDone(record, event)) {
    return false;
  }
  save.events = { ...save.events, [event.id]: freshRecord(record.season + 1, record) };
  return true;
}
