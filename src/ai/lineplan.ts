// ai/lineplan.ts - A DRIVER'S PLAN AS A TABLE (?projtime): the s at which a car on the racing line
// reaches each point from the start line, from the same walk as lineRun, so a stage car's planned
// time to any distance is a lookup (raceflow.ts compares its run with it).
import type { Level } from '../world/types.ts';
import { lineRun } from './line.ts';

/** A plan: the distance (m) and the time (s) at each point from the start line. */
export interface LinePlan { dist: Float64Array; time: Float64Array }

/**
 * A driver's planned run from the start line.
 * @param level the level
 * @param spec the car
 * @param pace its driver's pace
 * @param toDist m, where the plan ends
 * @returns the plan
 */
export function lineTimes(level: Level, spec: Parameters<typeof lineRun>[1], pace: number,
  toDist: number): LinePlan {
  const dists: number[] = [0], times: number[] = [0];
  lineRun(level, spec, pace, Infinity, toDist, (pos, elapsed) => {
    dists.push(pos); times.push(elapsed);
  });
  return { dist: Float64Array.from(dists), time: Float64Array.from(times) };
}

/**
 * The planned time at a distance (linear between the plan's points).
 * @param plan the plan
 * @param dist m from the start line
 * @returns s (the plan's last time past its end)
 */
export function planTimeAt(plan: LinePlan, dist: number): number {
  const { dist: dists, time: times } = plan, last = dists.length - 1;
  if (!(dist > 0)) return 0;
  if (dist >= dists[last]) return times[last];
  let low = 0, high = last;
  while (high - low > 1) {
    const mid = (low + high) >> 1;
    if (dists[mid] <= dist) low = mid; else high = mid;
  }
  const span = dists[high] - dists[low];
  return span > 0 ? times[low] + (times[high] - times[low]) * (dist - dists[low]) / span
    : times[low];
}
