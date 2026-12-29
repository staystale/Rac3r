// game/homesounds.ts - THE HOME SOUNDS' FRAME (?homesounds): the game's word to the sound engine of
// where you are: at a Story home, and whether the home can be heard now - it can be seen (no
// loading screen, no pause, no menu race behind, the fly-in and fly-out over), the hour of the
// game's clock, the rain, and whether a garage or tyre-rack screen is up (the sound ducks). Read
// only: nothing here changes the game.
import { FIX } from '../core/fixes.ts';
import { FLY_VIEW_STATS } from '../render/flyview.ts';
import { isHomeLevel } from '../story/homes.ts';
import { CLOCK, calendarAt } from '../world/clock.ts';
import { LEVEL } from '../world/state.ts';
import { WEATHER } from '../world/weather.ts';
import type { HomeSoundFrame } from '../audiohomes.ts';
import { isGarageHeld } from './hubscene.ts';
import { isSirenQuiet } from './sirens.ts';
import { shared } from './state.ts';

// (reused: no allocation per frame)
const FRAME: HomeSoundFrame = { home: null, isOn: false, hour: 12, rain: 0, isDucked: false };

/**
 * A level id's home: the caravan park is 'storyhub', the others 'storyhub-<id>'.
 * @param levelId the level
 * @returns the home's id, or null
 */
export function homeIdOf(levelId: string | undefined): string | null {
  if (!levelId || !isHomeLevel(levelId)) return null;
  return levelId === 'storyhub' ? 'caravan' : levelId.slice('storyhub-'.length);
}

/** One frame: where you are, and whether it can be heard. */
export function stepHomeSounds(): void {
  if (!FIX.homesounds) return;
  FRAME.home = homeIdOf(LEVEL?.id);
  // (the fly over the fields: 'landing' is the last of it, '' no fly)
  const flying = FLY_VIEW_STATS.phase !== '' && FLY_VIEW_STATS.phase !== 'landing';
  FRAME.isOn = !!FRAME.home && !isSirenQuiet() && !flying;
  FRAME.hour = CLOCK.isOn ? calendarAt(CLOCK.globalS).hour : 12;
  FRAME.rain = WEATHER.rain;
  FRAME.isDucked = isGarageHeld();
  shared.audio.homeSounds(FRAME);
}
