// story/carpace.ts - HOW QUICK A CAR IS IN A BUILD (?allblend): one figure to compare rivals' cars
// by. Kilowatts per tonne alone miss the grip, the driven wheels and the gearing: at the same
// figure one model laps 10 % quicker than another. So a car's figure is its power to weight by what
// that is worth on the ground raced on, times the car's own factor (carpace-data.ts: measured, one
// driver alone in every car; a car quick on tarmac is as quick off it, so one factor does). Only
// for comparing: 1.5 times the figure is the same gain in lap time on every ground.
import { CAR_PACE, POWER_WORTH } from './carpace-data.ts';
import type { StoryEvent } from './events.ts';

/** The ground a field races on: tarmac, rallycross's half and half, or grass and gravel. */
export type Ground = 'tarmac' | 'mixed' | 'loose';

// the venues whose ground is not their event kind's usual one
const GROUND_OF_VENUE: Record<string, Ground> = { 'grass-track': 'loose',
  'stage-col-de-fromage': 'tarmac', 'stage-mont-brakefade': 'tarmac' };

/**
 * The ground of an event: its first round's.
 * @param event the event
 * @returns the ground
 */
export const groundOf = (event: StoryEvent): Ground => GROUND_OF_VENUE[event.venues[0]]
  ?? (event.kind === 'rally' ? 'loose' : event.kind === 'rx' || event.kind === 'folk' ? 'mixed'
  : 'tarmac');

/**
 * A car's figure in a build.
 * @param carId the roster id
 * @param kwPerTonne the build's power to weight
 * @param ground the ground
 * @returns the figure
 */
export const paceFigure = (carId: string, kwPerTonne: number, ground: Ground): number =>
  kwPerTonne ** POWER_WORTH[ground] * (CAR_PACE[carId] ?? 1);

/**
 * The power to weight at which a car has a figure.
 * @param carId the roster id
 * @param figure the figure
 * @param ground the ground
 * @returns kW per tonne
 */
export const kwAtFigure = (carId: string, figure: number, ground: Ground): number =>
  (figure / (CAR_PACE[carId] ?? 1)) ** (1 / POWER_WORTH[ground]);
