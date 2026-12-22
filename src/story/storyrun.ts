// story/storyrun.ts - THE STORY EVENT BEING RUN (?storymoney): which owned car is out, which
// highway run version it is, how many resets were used. The game's session reads it for the car's
// tyre set (its wear comes from the owned car and goes back onto it: wear carries over between
// events, fuel does not), and the results settle the pay. Nothing here for an event that is not a
// Story one. No DOM: node tests it (tools/storysavecheck.mjs).
import { autoSave, storyStore } from './store.ts';
import { payRun } from './highwayrun.ts';
import { setOnCar } from './tyrebuy.ts';
import type { HighwayVersion, RunPay } from './highwayrun.ts';
import type { OwnedCar } from './save.ts';

/** A Story event under way: the owned car, the version, and the resets used so far. */
export interface StoryRun {
  carUid: string; version: HighwayVersion; resets: number;
  paid: RunPay | null;   // what this run paid, once it was finished
}

/** What a launch says about the Story event it starts (game/state.ts LaunchOpts.story). */
export interface StoryLaunch { carUid: string; version: HighwayVersion }

let current: StoryRun | null = null;

/**
 * A launch starts a Story event, or (null) a plain one.
 * @param launch the event, or null
 */
export function beginStoryRun(launch: StoryLaunch | null): void {
  current = launch ? { ...launch, resets: 0, paid: null } : null;
}

/** The event is over (the player left it): nothing is out any more. */
export function endStoryRun(): void {
  current = null;
}

/** @returns the Story event under way, or null */
export const storyRunNow = (): StoryRun | null => current;

/** RESET was used in the event. */
export function noteStoryReset(): void {
  if (current) current.resets++;
}

/** The event starts over (RESTART): it is a fresh run, so its resets start again. */
export function noteStoryRestart(): void {
  if (!current) return;
  current.resets = 0;
  current.paid = null;
}

/** @returns the owned car out in the event, or undefined */
function carOut(): OwnedCar | undefined {
  const save = storyStore().save;
  return current && save ? save.owned.find((car) => car.id === current!.carUid) : undefined;
}

/**
 * The wear of the set on the owned car (its factory set, unworn, when none was bought).
 * @returns the wear of the four tyres, or null (no Story event, or the car is gone)
 */
export function storyTyreWear(): number[] | null {
  const car = carOut();
  return car ? setOnCar(car).wear : null;
}

/**
 * Puts the event's tyre wear back onto the owned car's set (a factory set becomes a kept set).
 * @param wear the wear of the four tyres, 0-1
 * @returns the wear was kept
 */
export function keepStoryTyreWear(wear: number[]): boolean {
  const car = carOut();
  if (!car) return false;
  car.set = { tyre: setOnCar(car).tyre, wear: [...wear] };
  autoSave();
  return true;
}

/**
 * The event was finished: a highway run pays, once for this finish (asked again, it answers
 * with what it paid).
 * @returns what was paid, or null (no Story highway run under way)
 */
export function settleStoryRun(): RunPay | null {
  const save = storyStore().save;
  if (!current || !save) return null;
  if (current.paid) return current.paid;
  current.paid = payRun(save, current.version, current.resets);
  autoSave();
  return current.paid;
}
