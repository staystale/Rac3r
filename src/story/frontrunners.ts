// story/frontrunners.ts - THE FRONT RUNNERS OF AN EVENT (?frontrunners; owner 12-26: "at the start
// of story you should struggle to win ... there's still people in your races who are fast and in
// upgraded cars; take some money now and come back later for the trophy"). About 1 in 5 of a
// field are front runners from rep 0: the quicker models of the event's pool, at the event's LIMIT
// for ENGINE and BODY (specOf top, as the player may have), driven at the chosen difficulty at full
// strength to rep 600, then on towards the next difficulty (AiTune.kinds ceiling; no extra grip).
// The rest ride the climb (story/careerramp.ts CLIMB), in cars drawn up to the usual rivals' top.
// The same drivers for the whole season: places and models are drawn from the event and season.
import { FIX } from '../core/fixes.ts';
import type { AiFront } from '../game/aiupgrades.ts';
import { bandClassesOf, carLimitOf, classTops, poolOf, kwPerTonneOf, specOf } from './events.ts';
import { roadIdOf } from '../raceversions.ts';
import { bandOfClass } from '../carclass.ts';
import { frontStepsAt } from './rivalmix2.ts';
import type { StoryEvent } from './events.ts';
import { dealSeedOf } from './eventrun.ts';
import { climbShare } from './careerramp.ts';

/**
 * How far a front runner is on its way to the next difficulty at this rep (0 until rep 600).
 * @param rep the rep the event was dealt at
 * @returns 0..1
 */
export const frontClimbAt = (rep: number): number => Math.max(0, climbShare(rep) - 1);


// you start "near the front" in the first third of the grid
const NEAR_FRONT = 3;

/**
 * The rivals' places round your slot: the first one slot ahead of you, then the one beside you
 * (same row) and those just behind. Rival places count the grid without your slot.
 * @param player your slot
 * @param many how many front runners
 * @param rivals the cars against you
 * @returns the rival places
 */
function aroundSlots(player: number, many: number, rivals: number): number[] {
  const wanted = [player - 1, player ^ 1];
  for (let slot = player + 1; slot <= rivals; slot++) wanted.push(slot);
  const grid = wanted.filter((slot, index) => slot >= 0 && slot <= rivals && slot !== player
    && wanted.indexOf(slot) === index);
  return grid.slice(0, many).map((slot) => (slot < player ? slot : slot - 1));
}

/**
 * How many front runners a field has: 2 in 5 to 9, 3 in 10 to 14, 4 above, 1 below 5.
 * @param count the field's size
 * @returns the count
 */
export const frontCountOf = (count: number): number => (count < 5 ? 1 : count < 10 ? 2
  : count < 15 ? 3 : 4);

/**
 * The levels an event's rivals may race at (events.ts specOf).
 * @param event the event
 * @returns the front runners' and the rest's tops (none: the event has no level rule)
 */
function levelTops(event: StoryEvent): Partial<AiFront> {
  const spec = specOf(event);
  if (!spec) return {};
  const { engine, body, suspension, drivetrain } = spec;
  return { engine: engine.top, body: body.top, restEngine: engine.aiTop, restBody: body.aiTop,
    ...(suspension && drivetrain ? { suspension: suspension.top, drivetrain: drivetrain.top }
      : {}) };
}

/**
 * Each car's own limits for the cars of an event's field (?ownlimits).
 * @param event the event
 * @returns the limits by roster id (none: the switch is off or the event has no level rule)
 */
function ownTops(event: StoryEvent): Partial<AiFront> {
  if (!FIX.ownlimits || !specOf(event)) return {};
  const own: NonNullable<AiFront['own']> = {};
  for (const entry of poolOf(event)) {
    const carId = roadIdOf(entry), limit = carLimitOf(event, carId);
    if (limit && !own[carId]) {
      own[carId] = { engine: limit.engine, body: limit.body, suspension: limit.suspension ?? 0,
        drivetrain: limit.drivetrain ?? 0 };
    }
  }
  return { own };
}

/**
 * How far a folk race's rivals take the parts it does not limit (?statlimits).
 * @param event the event
 * @returns their top SUSPENSION and DRIVETRAIN (the switch is off: none)
 */
function folkParts(event: StoryEvent): Partial<AiFront> {
  if (!FIX.statlimits) return {};
  const { suspension, drivetrain } = classTops(poolOf(event), event.rep);
  return { suspension, drivetrain };
}

/**
 * The front runners of an event's season.
 * @param event the event
 * @param season the season
 * @param playerSlot your start slot when the grid is dealt by rep (0 = pole): when you start in the
 * front third the front runners take the slots round you; further back they stay where dealt
 * @param moreAtRep the rep (?rivalmix2): a folk race's front runners are upgraded road cars, and
 * every front runner has the extra SUSPENSION and DRIVETRAIN levels of that rep
 * @returns the places, models and levels, or null for an event with no field
 */
export function frontOf(event: StoryEvent, season: number, playerSlot?: number,
  moreAtRep?: number): AiFront | null {
  if (!event.rivals) return null;
  const seed = dealSeedOf(event.id, season, 0);
  let state = (seed * 48271 + 11) % 2147483647 || 1;
  const rnd = () => { state = (state * 16807) % 2147483647; return state / 2147483647; };
  const places = Array.from({ length: event.rivals }, (unused, i) => i);
  for (let i = places.length - 1; i > 0; i--) {
    const swap = Math.floor(rnd() * (i + 1));
    [places[i], places[swap]] = [places[swap], places[i]];
  }
  const many = frontCountOf(event.rivals);
  const slots = playerSlot !== undefined && playerSlot <= event.rivals / NEAR_FRONT
    ? aroundSlots(playerSlot, many, event.rivals) : places.slice(0, many);
  const ranked = poolOf(event).slice().sort((one, two) => (kwPerTonneOf(two) ?? 0)
    - (kwPerTonneOf(one) ?? 0));
  const quick = ranked.slice(0, Math.max(1, Math.ceil(ranked.length / 3)));
  const more = moreAtRep !== undefined;
  const folk = more && event.roadCars ? bandClassesOf(event)[0] : undefined;
  return { slots, quick, pick: slots.map(() => Math.floor(rnd() * 1000)),
    ...(more ? { steps: frontStepsAt(moreAtRep) } : {}),
    // (a road-car series is held to its own power to weight already: bandHigh)
    ...(FIX.inclass && event.bands.length && !event.roadCars ? { bands: event.bands } : {}),
    ...(folk ? { bandHigh: bandOfClass(folk).high, ...folkParts(event) } : {}),
    ...levelTops(event), ...ownTops(event) };
}
