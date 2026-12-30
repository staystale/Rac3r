// game/flysky.ts - THE SKY OF THE STORY FLY (?flysharp; game/flyfields.ts): the weather the trip
// leaves and the weather it comes to, and the move between them by the trip's own progress, so the
// rain, the snow, the wet ground and the water and snow lying in the fields change evenly over the
// cruise and are already the new level's when it is changed. Only the way to the home is known
// beforehand (the home's weather is the world's, a function of the game clock). On the way back the
// home's weather goes with the trip and (?flyworld) moves to the menu race's over its last part:
// the same weather already at a track in the home's climate, another only abroad.
import { FIX } from '../core/fixes.ts';
import { CLOCK, refreshSky } from '../world/clock.ts';
import { evenLevels, FIELD } from '../world/coverfield.ts';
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
  return { ...sky, levels: evenLevels(sky) };
}

/**
 * Puts a sky on the weather and the field.
 * @param sky the sky
 * @param isHomeToo true to set the field's levels and the sky's darkness too (else the clock
 *   moves the light 4 a second, and the field's levels wait for the home's)
 */
export function applySky(sky: Sky, isHomeToo: boolean): void {
  setRain(sky.rain);
  setWetness(sky.wetness);
  WEATHER.snow = sky.snow;
  WEATHER.tempC = sky.tempC;
  WEATHER.trackC = sky.trackC;
  // (the field's levels are drawn only once the live tiles are: set with the light at the home's;
  // measured, moving them on the way costs the cruise 17 ms a frame)
  if (!isHomeToo) return;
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

/**
 * The sky on a trip: the sky left, the one come to (the home's, or the menu race's on the way
 * back), when it was last set, and whether it is all the way there.
 */
export interface SkyTrip { from: Sky; to: Sky; setAt: number; isHome: boolean }

/**
 * ?flyworld, the way back: the menu race is up in its own weather, and the sky the trip has goes
 * on over it (its lying water and snow are the race's own: nothing draws them before the landing).
 * @param left the sky the trip has
 * @returns the sky trip from it to the race's
 */
export function carrySky(left: Sky): SkyTrip {
  const sky: SkyTrip = { from: left, to: readSky(), setAt: 0, isHome: false };
  applySky(left, false);
  refreshSky(left.rain);
  return sky;
}

// ms between two settings of the sky on the way (the clock moves the sky four times a second:
// its light and the wet bands are not remade every frame)
const SKY_STEP_MS = 250;

/**
 * Moves the sky a share of the way to the home's, at the clock's own pace; the home's once only.
 * @param trip the sky of the trip
 * @param share how far, 0..1
 * @param now the time, ms
 * @param isLit true to set the sky's darkness at each step too (no clock is running)
 */
export function moveSky(trip: SkyTrip, share: number, now: number, isLit = false): void {
  if (trip.isHome || (share < 1 && now - trip.setAt < SKY_STEP_MS)) return;
  trip.setAt = now;
  trip.isHome = share >= 1;
  applySky(blendSky(trip.from, trip.to, share), trip.isHome);
  if (isLit) refreshSky(WEATHER.rain);
}
