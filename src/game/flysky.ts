// game/flysky.ts - THE SKY OF THE STORY FLY (?flysharp; game/flyfields.ts): the weather the trip
// leaves and the weather it comes to, and the move between them by the trip's own progress, so the
// rain, the snow, the wet ground and the water and snow lying in the fields change evenly over the
// cruise and are already the new level's when it is changed. Only the way to the home is known
// beforehand (the home's weather is the world's, a function of the game clock); the way back
// carries the home's weather over to the menu race as it is.
import { FIX } from '../core/fixes.ts';
import { CLOCK, refreshSky } from '../world/clock.ts';
import { FIELD, startLevels } from '../world/coverfield.ts';
import { WEATHER, setRain, setWetness } from '../world/weather.ts';
import { weatherAt } from '../world/worldweather.ts';
import type { Levels } from '../world/coverfield.ts';

/** The sky as the ground shows it: the weather's values and the field's levels. */
export interface Sky {
  rain: number;
  snow: number;
  wetness: number;
  tempC: number;
  trackC: number;
  levels: Levels;
}

/** @returns the sky now */
export function readSky(): Sky {
  return { rain: WEATHER.rain, snow: WEATHER.snow, wetness: WEATHER.wetness,
    tempC: WEATHER.tempC, trackC: WEATHER.trackC, levels: { ...FIELD } };
}

/**
 * The home's sky: the world's weather at the game clock now, and the field's levels as an event
 * would start in it with the dice at the middle of each range.
 * @returns the sky, or null when the home does not start in the world's weather
 */
export function homeSky(): Sky | null {
  if (!FIX.flysharp || !FIX.worldweather || !CLOCK.isOn) return null;
  const world = weatherAt(CLOCK.globalS);
  const sky = { rain: world.rain, snow: world.snow, wetness: world.wetness, tempC: world.tempC,
    trackC: world.trackC };
  const middle = (range: number[]): number => (range[0] + range[1]) / 2;
  return { ...sky, levels: startLevels(sky, false, middle, () => false) };
}

/** Puts a sky on the weather and the field. */
export function applySky(sky: Sky): void {
  setRain(sky.rain);
  setWetness(sky.wetness);
  WEATHER.snow = sky.snow;
  WEATHER.tempC = sky.tempC;
  WEATHER.trackC = sky.trackC;
  Object.assign(FIELD, sky.levels);
  // (the sky's darkness follows the cloud: the level change had set it for no cloud, and the
  // clock would only catch up when the race runs again, at the landing)
  refreshSky(sky.rain);
}

/**
 * A sky a share of the way from one to another.
 * @param from the sky it leaves
 * @param target the sky it comes to
 * @param share 0..1
 * @returns the sky
 */
export function blendSky(from: Sky, target: Sky, share: number): Sky {
  const mix = (one: number, two: number): number => one + (two - one) * share;
  return { rain: mix(from.rain, target.rain), snow: mix(from.snow, target.snow),
    wetness: mix(from.wetness, target.wetness), tempC: mix(from.tempC, target.tempC),
    trackC: mix(from.trackC, target.trackC),
    levels: { water: mix(from.levels.water, target.levels.water),
      snow: mix(from.levels.snow, target.levels.snow), ice: mix(from.levels.ice, target.levels.ice),
      packed: mix(from.levels.packed, target.levels.packed) } };
}
