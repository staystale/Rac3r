// game/warmgrid.ts - THE GRID'S WARM TYRES (?tyrewarmer): as a race is laid out, the tyres of
// the cars that have a tyre warmer start at its heat instead of the air's (the physics then cools
// them on the grid as it does any tyre: physics/tyreheat.ts). Yours: the warmer you bought, at the
// heat it is set to. A rival's: by its rank and the round's seed (story/warmer.ts), at the heat
// that suits its own tyres. An event that opens at the PRO rank's rep or more gives every car one,
// yours too. Test mode: the setup's WARMERS row gives every car one. Nothing else is touched.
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

// Test mode's WARMERS row: every car of the grid has a warmer (the setup's choice, kept there)
let testGrid = false;

/**
 * Sets Test mode's WARMERS row.
 * @param isOn true: every car of the grid starts on a warmer
 */
export const setTestWarmers = (isOn: boolean): void => {
  testGrid = isOn;
};

/** @returns Test mode's WARMERS row is ON */
export const testWarmersOn = (): boolean => testGrid;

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
  const run = storyRunNow();
  return run && isEvent(run.version)
    ? EVENTS.find((each) => each.id === (run.version as { eventId: string }).eventId) : undefined;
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
  if (eventGivesWarmers(event.rep)) return true;
  if (!rivalsMayWarm(event.kind, event.rep)) return false;
  return rivalHasWarmer(rankOfRival(place), hash2d(shared.dealSeed ?? 1)(place, 7));
}

/**
 * Puts the grid's warm tyres on, as a race is laid out (after the cars are reset on their
 * places).
 */
export function warmTheGrid(): void {
  if (!FIX.tyrewarmer || game.openTrack) return;
  const run = storyRunNow(), hasGrid = game.ai.length > 0 || !!game.aiDone?.length;
  if (run ? !hasGrid : !testGrid) return;
  const event = eventNow(), save = run ? storyStore().save : null;
  if (run && save) {
    const own = save.warmer ?? (event && eventGivesWarmers(event.rep)
      ? suitingHeat(game.car.spec) : undefined);
    if (own !== undefined) heatTyres(game.car, own);
  } else if (testGrid) {
    heatTyres(game.car, suitingHeat(game.car.spec));
  }
  for (const { car } of game.ai) {
    if (run ? event && rivalWarm(event, car._dealIx ?? 0) : testGrid) {
      heatTyres(car, suitingHeat(car.spec));
    }
  }
}
