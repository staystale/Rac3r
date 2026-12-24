// ai/trafficLife.ts - THE TRAFFIC'S LIFE (?trafficlife; owner 12-22): the traffic shifts with the
// game clock's hour and the season - drunk (drifting) drivers from 2 pm on, they and the wobbling
// ones climbing to a peak from 10 pm to 3 am, more lorries by day, more vans on the commute, slower
// and more hesitant in winter. It is a shift of the run's own style (ai/trafficStyle.ts); the
// lorries average about x0.95 and the vans x1 over a day. The hour table is the owner's (NOTES:
// OWNER 12-22 TRAFFIC LIFE). Off, or with no clock, the style is used as it is.
import { FIX } from '../core/fixes.ts';
import { CLOCK, calendarAt } from '../world/clock.ts';
import type { TrafficCtx } from './trafficCtx.ts';
import type { TrafficStyle } from './trafficStyle.ts';

/** What an hour of the day shifts: from that hour on, until the next row. */
interface HourRow {
  from: number;   // the hour (0-24) it begins at
  drift: number; wobble: number;   // the share of new cars that are drifting / wobbling drivers
  rig: number; van: number;   // multipliers on the lorries' share and the vans' weight
  rush?: boolean;   // a commute: the autumn's hesitant drivers
  // how drunk the drunk drivers are this hour: the shares slight, very, asleep (none: the style's)
  mix?: [number, number, number];
}

// the drunk levels' shares late in the evening (the very drunk up) and in the small hours (the
// asleep up)
const LATE_MIX: [number, number, number] = FIX.drunk2 ? [0.4, 0.5, 0.1] : [0.45, 0.45, 0.1];
const SMALL_HOURS_MIX: [number, number, number] = FIX.drunk2 ? [0.35, 0.53, 0.12]
  : [0.4, 0.3, 0.3];

// the hours of the day, in order
export const HOURS: HourRow[] = [
  { from: 0, drift: 0.06, wobble: 0.06, rig: 1, van: 0.8, mix: LATE_MIX },
  { from: 2, drift: 0.06, wobble: 0.06, rig: 1, van: 0.8, mix: SMALL_HOURS_MIX },
  { from: 3, drift: 0.03, wobble: 0.02, rig: 1, van: 0.8, mix: SMALL_HOURS_MIX },
  { from: 5, drift: 0.015, wobble: 0.01, rig: 0.9, van: 1 },
  { from: 6, drift: 0, wobble: 0.01, rig: 0.9, van: 1.3, rush: true },
  { from: 9, drift: 0, wobble: 0.015, rig: 1.2, van: 1 },
  { from: 14, drift: 0.005, wobble: 0.015, rig: 1.2, van: 1 },
  { from: 16, drift: 0.01, wobble: 0.025, rig: 0.7, van: 1.2, rush: true },
  { from: 19, drift: 0.03, wobble: 0.04, rig: 0.7, van: 0.9 },
  { from: 22, drift: 0.05, wobble: 0.06, rig: 0.7, van: 0.8, mix: LATE_MIX },
];

/** What a season shifts (0 winter, 1 spring, 2 summer, 3 autumn). */
interface SeasonRow {
  wobble: number;   // x the wobbling share
  rushWobble: number;   // x the wobbling share again on a commute
  drift: number;   // x the drifting share
  cruiseKmh: number; headway: number;   // km/h added to the cruise; x the following gap
}

export const SEASONS: SeasonRow[] = [
  { wobble: 1.5, rushWobble: 1, drift: 1, cruiseKmh: -4, headway: 1.15 },
  { wobble: 1, rushWobble: 1, drift: 1, cruiseKmh: 0, headway: 1 },
  { wobble: 1, rushWobble: 1, drift: 1.3, cruiseKmh: 2, headway: 1 },
  { wobble: 1, rushWobble: 1.2, drift: 1, cruiseKmh: 0, headway: 1 },
];

const rowAt = (hour: number): HourRow =>
  [...HOURS].reverse().find((each) => hour >= each.from) ?? HOURS[0];

/**
 * Whether drunk drivers are about at this hour (the hour table has some).
 * @param hour the game clock's hour, 0-24
 * @returns true when there are
 */
export const areDrunksOut = (hour: number): boolean => rowAt(hour).drift > 0;

/**
 * A style shifted by the hour and the season.
 * @param base the run's style
 * @param hour the game clock's hour, 0-24
 * @param season 0 winter .. 3 autumn
 * @returns the style
 */
export function lifeStyle(base: TrafficStyle, hour: number, season: number): TrafficStyle {
  const row = rowAt(hour);
  const time = SEASONS[season] ?? SEASONS[1];
  const { mix, driving } = base;
  return {
    mix: { ...mix, rig: mix.rig * row.rig, van: mix.van * row.van },
    driving: { ...driving,
      driftShare: driving.driftShare + row.drift * time.drift,
      wobbleShare: driving.wobbleShare + row.wobble * time.wobble
        * (row.rush ? time.rushWobble : 1),
      drunkMix: row.mix ?? driving.drunkMix,
      cruiseKmh: driving.cruiseKmh + time.cruiseKmh,
      headway: driving.headway * time.headway },
  };
}

/**
 * Keeps the traffic's style up to the clock: once a game minute, the run's style shifted by the
 * hour and the season (nothing when ?trafficlife is off or the clock is).
 * @param ctx the traffic
 */
export function stepLife(ctx: TrafficCtx): void {
  if (!FIX.trafficlife || !CLOCK.isOn) return;
  const minute = Math.floor(CLOCK.eventS / 60);
  if (minute === ctx.lifeMinute) return;
  ctx.lifeMinute = minute;
  const when = calendarAt(CLOCK.eventS);
  ctx.style = lifeStyle(ctx.baseStyle, when.hour, when.season);
}
