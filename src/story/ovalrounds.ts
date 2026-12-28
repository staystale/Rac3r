// story/ovalrounds.ts - THE TWO LOOSE OVALS AS ROUNDS OF EXISTING EVENTS (?grassovals with
// ?mixrounds): TURNIP HOLLOW (the grass meeting's kidney, 559 m) as the final of the grass
// championships, SHALE NIGHT (the speedway on shale at night, 447 m) as a round of the stock car
// championships, the way ?mixrounds already varies their rounds. No new event, fee, prize, rep or
// round count: a round's track changes, and its laps go by the track's length (short laps = more
// laps). Pure lookups and data.
import type { StoryEvent } from './events.ts';

/** the new tracks' level ids */
export const TURNIP_HOLLOW = 'grassoval-meet', SHALE_NIGHT = 'grassoval-speedway';
// m: each new track's lap, and the lap the short-lap kinds' laps (events.ts SHORT_LAPS) are
// counted for: the grass track's 443 m, the stock car oval's 551
const LAP_M: Record<string, number> = { [TURNIP_HOLLOW]: 559, [SHALE_NIGHT]: 447 };
const REFERENCE_M: Record<string, number> = { grass: 443, stock: 551 };

/**
 * Whether a track is one of the two new ones.
 * @param venueId the level id
 * @returns true for Turnip Hollow and Shale Night
 */
export const isNewOval = (venueId: string): boolean => venueId in LAP_M;

/**
 * A short-lap round's laps at one of the new tracks: the usual laps counted for the kind's own
 * track, scaled to this lap's length (a shorter lap, more of them), at least 3.
 * @param kind the event's kind (grass or stock)
 * @param venueId the round's level id
 * @param laps the kind's usual laps
 * @returns laps
 */
export function ovalLaps(kind: string, venueId: string, laps: number): number {
  const reference = REFERENCE_M[kind];
  if (!reference || !isNewOval(venueId)) return laps;
  return Math.max(3, Math.round(laps * reference / LAP_M[venueId]));
}

// a stable 0 or 1 for an event id, so half of the two-round events take the new track
const parityOf = (eventId: string): number =>
  [...eventId].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % 2;

/**
 * An event with a round on a new track: a grass championship's last round (its final) on Turnip
 * Hollow - every three-round one, and half the two-round ones - and a stock car championship's
 * first later round on the stock car oval (else its second round) on Shale Night, the same way.
 * Other events are left as they are.
 * @param event the event (its rounds already mixed)
 * @returns the event, one round's track changed where it applies
 */
export function withOvalRounds(event: StoryEvent): StoryEvent {
  const rounds = event.venues.length;
  const takes = rounds >= 3 || (rounds === 2 && parityOf(event.id) === 1);
  if (!takes) return event;
  if (event.kind === 'grass' && event.venues.every((venue) => venue === 'grass-track'))
    return { ...event, venues: event.venues.map((venue, i) => (i === rounds - 1
      ? TURNIP_HOLLOW : venue)) };
  if (event.kind === 'stock') {
    // a round on the stock car oval after the first, else the second round
    const found = event.venues.findIndex((venue, i) => i >= 1 && venue === 'stock-car');
    const round = found < 0 ? 1 : found;
    return { ...event,
      venues: event.venues.map((venue, i) => (i === round ? SHALE_NIGHT : venue)) };
  }
  return event;
}
