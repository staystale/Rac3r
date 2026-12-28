// story/mixrounds.ts - NO CHAMPIONSHIP RUNS ONE RACE OVER AND OVER (?mixrounds): the tracks of the
// events that used one track for every round, and the heats and the longer final of the events
// that have only one track to use (grass). An event named after its track keeps that track. A
// final may go back to a heat's track. Data and two pure lookups.
import { isNewOval } from './ovalrounds.ts';
import type { StoryEvent } from './events.ts';

// the new tracks by event, near the old one's length, and the line that spoke of one circuit
const CHANGES: Record<string, { venues: string[]; mood?: string }> = {
  'bumper-to-bumper': { venues: ['stock-car', 'oldwobbly', 'stock-car'] },
  'crumple-zone-cup': { venues: ['stock-car', 'malarkey-oval'] },
  'cheap-hatch-cup': { venues: ['croughed-club', 'malarkey', 'knobhill-circuit', 'croughed-club'],
    mood: 'FOUR ROUNDS, NO EXCUSES' },
  'beige-box-championship': { venues: ['brands-snatch-indy', 'blighty', 'cadwallop-club',
    'knobhill-circuit', 'pembreezy'], mood: 'THE MOST ORDINARY CARS IN BRITAIN, FIVE ROUNDS' } };

/**
 * An event with its rounds on different tracks.
 * @param event the event
 * @returns the event, its tracks changed when it has a row above
 */
export const withMixedRounds = (event: StoryEvent): StoryEvent => (CHANGES[event.id]
  ? { ...event, ...CHANGES[event.id] } : event);

/**
 * Whether an event runs heats and a final: grass, every round on the one track.
 * @param event the event
 * @returns true when it does
 */
export const hasHeats = (event: StoryEvent): boolean => event.kind === 'grass'
  && event.venues.length > 1 && new Set(event.venues.map((venue) => (isNewOval(venue)
    ? 'grass-track' : venue))).size === 1;

/**
 * The laps of a heat or the final: each heat gives a lap to the final, so the whole event is as
 * long as before.
 * @param event the event (hasHeats)
 * @param round the round, 0 first
 * @param laps the event's usual laps a round
 * @returns laps
 */
export function heatLaps(event: StoryEvent, round: number, laps: number): number {
  const heats = event.venues.length - 1;
  return round < heats ? laps - 1 : laps + heats;
}
