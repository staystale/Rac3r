// game/warmgrid.ts - THE GRID'S WARM TYRES (?tyrewarmer): as a race is laid out, the tyres of
// the cars that have a tyre warmer start at its heat instead of the air's (the physics then cools
// them on the grid as it does any tyre: physics/tyreheat.ts). Yours: the warmer you bought, at the
// heat it is set to. A rival's: by its rank and the round's seed (story/warmer.ts), at the heat
// that suits its own tyres. An event that opens at the PRO rank's rep or more gives every car one,
// yours too. Test mode: the setup's TYRE WARMER row gives every car one, yours at the heat chosen,
// a rival's at the heat that suits its tyres. Nothing else is touched.
import { FIX } from '../core/fixes.ts';
import { hash2d } from '../core/random.ts';
import { EVENTS } from '../story/events.ts';
import { isEvent } from '../story/eventrun.ts';
import { storyRunNow } from '../story/storyrun.ts';
import { storyStore } from '../story/store.ts';
import { eventGivesWarmers, rivalHasWarmer, rivalsMayWarm, suitingHeat } from '../story/warmer.ts';
import { rivalTypeOf } from './grid.ts';
import { game, shared } from './state.ts';
import type { GameCar } from './state.ts';
import type { Rank } from '../story/ranks.ts';
import type { StoryEvent } from '../story/events.ts';

// Test mode's TYRE WARMER row: the page's LAUNCH arms it (shared.warmArm), the launch keeps it for
// its race (shared.warmRace); a later launch from elsewhere does not have it
let rowHeat: number | undefined;

/**
 * Sets Test mode's TYRE WARMER row.
 * @param celsius the heat your tyres start at, C (none: no warmers in the race)
 */
export const setTestWarmer = (celsius: number | undefined): void => {
  rowHeat = celsius;
};

/** @returns the heat Test mode's TYRE WARMER row is set to, or undefined (OFF) */
export const testWarmerHeat = (): number | undefined => rowHeat;

/** The LAUNCH of the Test setup was pressed: its race has the row's choice. */
export const armTestWarmers = (): void => {
  shared.warmArm = rowHeat;
};

// the words the ranks have without ?ranklooks (rivallooks.ts RivalType)
const RANK_OF_TYPE: Record<string, Rank> = { rookie: 'ROOKIE', amateur: 'AMATEUR', pro: 'PRO' };

/**
 * Starts a car's four tyres at a heat.
 * @param car the car
 * @param celsius the heat, C
 */
function heatTyres(car: GameCar, celsius: number): void {
  car.tyreT = [celsius, celsius, celsius, celsius];
}

/**
 * The Story event the race is a round of, if any.
 * @returns the event, or undefined
 */
function eventNow(): StoryEvent | undefined {
  const version = storyRunNow()?.version;
  return version && isEvent(version) ? EVENTS.find((each) => each.id === version.eventId)
    : undefined;
}

/**
 * Whether the event provides every car a warmer, by the rep its field is dealt at.
 * @param event the event
 * @returns true when it does
 */
function providedFor(event: StoryEvent): boolean {
  const version = storyRunNow()?.version;
  const dealt = version && isEvent(version) ? version.dealt || event.rep : event.rep;
  return eventGivesWarmers(event.kind, dealt);
}

/**
 * The rank of the rival dealt at a place.
 * @param place its place in the dealt field
 * @returns the rank
 */
function rankOfRival(place: number): Rank {
  const look = rivalTypeOf(place, shared.aiCount, shared.dealSeed ?? 1);
  return RANK_OF_TYPE[look] ?? look as Rank;
}

/**
 * Whether the rival dealt at a place has a warmer in this event.
 * @param event the event
 * @param place its place in the dealt field
 * @returns true when it has one
 */
function rivalWarm(event: StoryEvent, place: number): boolean {
  if (providedFor(event)) return true;
  if (!rivalsMayWarm(event.kind, event.rep)) return false;
  return rivalHasWarmer(rankOfRival(place), hash2d(shared.dealSeed ?? 1)(place, 7));
}

/**
 * The heat your own car starts at: the warmer you bought, or the one an event provides.
 * @param event the event the race is a round of, if any
 * @returns degrees C, or undefined (no warmer)
 */
function yourHeat(event: StoryEvent | undefined): number | undefined {
  const own = storyStore().save?.warmer;
  if (own !== undefined) return own;
  return event && providedFor(event) ? suitingHeat(game.car.spec) : undefined;
}

/**
 * Puts the grid's warm tyres on, as a race is laid out (after the cars are reset on their
 * places).
 */
export function warmTheGrid(): void {
  if (!FIX.tyrewarmer || game.openTrack) return;
  const testHeat = shared.warmRace, testGrid = testHeat !== undefined;
  shared.warmArm = undefined;
  const run = storyRunNow(), hasGrid = game.ai.length > 0 || !!game.aiDone?.length;
  if (run ? !hasGrid : !testGrid) return;
  const event = eventNow(), you = run ? yourHeat(event) : testHeat;
  if (you !== undefined) heatTyres(game.car, you);
  for (const { car } of game.ai) {
    const isWarm = run ? !!event && rivalWarm(event, car._dealIx ?? 0) : testGrid;
    if (isWarm) heatTyres(car, suitingHeat(car.spec));
  }
}
