// story/frontrunners.ts - THE FRONT RUNNERS OF AN EVENT (?frontrunners; owner 12-26: "at the start
// of story you should struggle to win ... there's still people in your races who are fast and in
// upgraded cars; take some money now and come back later for the trophy"). About 1 in 5 of a
// field are front runners from rep 0: the quicker models of the event's pool, at the event's LIMIT
// for ENGINE and BODY (specOf top, as the player may have), driven at the chosen difficulty at full
// strength to rep 600, then on towards the next difficulty (AiTune.kinds ceiling; no extra grip).
// The rest ride the climb (story/careerramp.ts CLIMB), in cars drawn up to the usual rivals' top. The same drivers for the
// whole season: places and models are drawn from the event's id and season.
import type { AiFront } from '../game/aiupgrades.ts';
import { poolOf, kwPerTonneOf, specOf } from './events.ts';
import type { StoryEvent } from './events.ts';
import { dealSeedOf } from './eventrun.ts';
import { climbShare } from './careerramp.ts';

/**
 * How far a front runner is on its way to the next difficulty at this rep (0 until rep 600).
 * @param rep the rep the event was dealt at
 * @returns 0..1
 */
export const frontClimbAt = (rep: number): number => Math.max(0, climbShare(rep) - 1);


/**
 * How many front runners a field has: 2 in 5 to 9, 3 in 10 to 14, 4 above, 1 below 5.
 * @param count the field's size
 * @returns the count
 */
export const frontCountOf = (count: number): number => (count < 5 ? 1 : count < 10 ? 2
  : count < 15 ? 3 : 4);

/**
 * The front runners of an event's season.
 * @param event the event
 * @param season the season
 * @returns the places, models and levels, or null for an event with no field
 */
export function frontOf(event: StoryEvent, season: number): AiFront | null {
  if (!event.rivals) return null;
  const seed = dealSeedOf(event.id, season, 0);
  let state = (seed * 48271 + 11) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const places = Array.from({ length: event.rivals }, (unused, i) => i);
  for (let i = places.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [places[i], places[swap]] = [places[swap], places[i]];
  }
  const slots = places.slice(0, frontCountOf(event.rivals));
  const ranked = poolOf(event).slice().sort((one, two) => (kwPerTonneOf(two) ?? 0)
    - (kwPerTonneOf(one) ?? 0));
  const quick = ranked.slice(0, Math.max(1, Math.ceil(ranked.length / 3)));
  const spec = specOf(event);
  return { slots, quick, pick: slots.map(() => Math.floor(rnd() * 1000)),
    ...(spec ? { engine: spec.engine.top, body: spec.body.top, restEngine: spec.engine.aiTop,
      restBody: spec.body.aiTop } : {}) };
}
