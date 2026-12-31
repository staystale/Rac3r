// game/menuworld.ts - THE WORLD THE MENU RACE AND THE HOME ARE IN (?worldweather, ?flyworld): the
// weather plan of a Story place at home, and one world for the race behind the menu, the flight and
// the home of a player with a Story: the world's time of day, season and light everywhere, and its
// weather at a track in the home's climate. A track abroad keeps the weather of its own climate.
import { FIX } from '../core/fixes.ts';
import { storyStore } from '../story/store.ts';
import { CLOCK, calendarAt, climateOf } from '../world/clock.ts';
import { LEVELS } from '../world/levels/index.ts';
import { shared } from './state.ts';
import type { Climate } from '../world/clock.ts';
import type { WeatherPlan } from '../world/weather.ts';

/** The climate of every Story home. */
const HOME_CLIMATE: Climate = 'north';

/**
 * ?worldweather: a Story place's weather plan at home (UK climate): the world's at the game clock,
 * which the event or the hub starts in and follows. Abroad, Test mode or no clock: none.
 * @param levelId the level
 * @param isStory true for a Story event or the Story hub
 * @returns the plan, or null
 */
export function worldPlan(levelId: string, isStory: boolean): WeatherPlan | null {
  const level = LEVELS.find((item) => item.id === levelId);
  if (!FIX.worldweather || !isStory || !CLOCK.isOn || !level || climateOf(level) !== HOME_CLIMATE)
    return null;
  return { mode: 'season', season: calendarAt(CLOCK.globalS).season, followWorld: true,
    seed: Math.floor(Math.random() * 2147483646) + 1 };
}

/** @returns true when the menu race is in the Story's world (a Story save, its clock on) */
export const isOneWorld = (): boolean => FIX.flyworld && CLOCK.isOn && !!storyStore().save;

/**
 * The menu race's or the home's weather in the one world: the world's plan, starting as the fly
 * brings it (the water and snow lying at the middle of their ranges, not dealt anew each time).
 * @param levelId the level
 */
export function joinWorld(levelId: string): void {
  if (!isOneWorld()) return;
  const plan = worldPlan(levelId, true);
  if (plan) shared.weatherPlan = { ...plan, isEven: true };
}

/** @returns the climate whose sun is up in the menu's race and at home, or null: the level's */
export const menuSun = (): Climate | null =>
  (shared.mode === 'menu' && isOneWorld() ? HOME_CLIMATE : null);
