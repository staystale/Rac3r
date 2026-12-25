// story/hwclock.ts - THE GAME CLOCK AS THE HIGHWAY RUN OFFER READS IT (?storymoney; owner 12-22:
// day or night is the game's time of day): the hour now and whether it is dark - before sunrise or
// after sunset. Midday when the clock is off.
import { CLOCK, DAY_S, calendarAt, sunTimes } from '../world/clock.ts';
import { MIDDAY } from './highwayrun.ts';
import type { ClockNow } from './highwayrun.ts';

/** @returns the game clock now */
export function clockNow(): ClockNow {
  if (!CLOCK.isOn) return MIDDAY;
  const when = calendarAt(CLOCK.globalS), sun = sunTimes(when.yearFraction);
  return { hour: when.hour, isNight: when.hour < sun.sunrise || when.hour >= sun.sunset,
    day: Math.floor(CLOCK.globalS / DAY_S) };
}
