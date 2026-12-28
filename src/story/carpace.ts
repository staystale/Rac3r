// story/carpace.ts - HOW QUICK A CAR IS IN A BUILD (?allblend): one figure to compare rivals' cars
// by. Kilowatts per tonne alone miss the grip, the driven wheels and the gearing: at the same
// figure one model laps 10 % quicker than another. So a car's figure is its power to weight by what
// that is worth on the ground raced on, times the car's own factor (carpace-data.ts: measured, one
// driver alone in every car; a car quick on tarmac is as quick off it, so one factor does). Only
// for comparing: 1.5 times the figure is the same gain in lap time on every ground.
import { CAR_PACE, POWER_WORTH } from './carpace-data.ts';
import { levelMods, stockLevels } from '../carlevels.ts';
import type { CarLevels } from '../carlevels.ts';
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

// WHAT THE OTHER PARTS ARE WORTH, measured as the figure is (tools/scratch/n31-partpace.mjs, the
// middle car): the grip SUSPENSION gives to this power, and each DRIVETRAIN level over stock
const GRIP_WORTH: Record<Ground, number> = { tarmac: 2.9, mixed: 3.1, loose: 3.8 };
const GEARS_WORTH: Record<Ground, number> = { tarmac: 1.01, mixed: 1.015, loose: 1.005 };
// the answers, kept (a build's figures cost a few ms on a phone)
const WORTHS = new Map<string, number>();

/**
 * What a build's SUSPENSION and DRIVETRAIN multiply its car's figure by.
 * @param carId the roster id
 * @param levels its levels
 * @param ground the ground
 * @returns the multiplier (1 at stock)
 */
export function partsWorth(carId: string, levels: CarLevels, ground: Ground): number {
  const { suspension, drivetrain } = levels, stock = stockLevels(carId);
  const key = carId + '/' + suspension + '/' + drivetrain + '/' + ground;
  const known = WORTHS.get(key);
  if (known !== undefined || !stock) return known ?? 1;
  const grip = levelMods(carId, { ...stock, suspension }).gripLat;
  const worth = grip ** GRIP_WORTH[ground]
    * GEARS_WORTH[ground] ** (drivetrain - stock.drivetrain);
  WORTHS.set(key, worth);
  return worth;
}

/**
 * The power to weight at which a car has a figure.
 * @param carId the roster id
 * @param figure the figure
 * @param ground the ground
 * @returns kW per tonne
 */
export const kwAtFigure = (carId: string, figure: number, ground: Ground): number =>
  (figure / (CAR_PACE[carId] ?? 1)) ** (1 / POWER_WORTH[ground]);
