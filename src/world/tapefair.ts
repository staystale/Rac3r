// world/tapefair.ts - THE FAIR TAPE RULE (?stoneclear, and always on the new WRC stages): the rally
// tape of world/load.ts (a run of light posts, 2.5 m past the edge on a corner's inside and 5.5 m
// on its outside, with a chance to STICK to a car) is left out of a bend too tight to take at
// speed: a car that takes a 7 m-radius kink wide at 50 km/h drives through both runs and stops
// dead in the tape (the demo driver stalled in it at Col de Turini's m 1040, and the AI with it).
import { FIX } from '../core/fixes.ts';
import type { Level, Subtrack } from './types.ts';

// the stages that always have the fair rule (the existing levels only with ?stoneclear)
const FAIR_STAGES = new Set(['turini', 'ouninpohja', 'sardinia']);
// m: a bend whose least radius is under this carries no tape (half the road + the inside run's
// 2.5 m + the room a car needs to swing through the corner)
const TAPE_MIN_R_M = 12;
// m: the stretch a bend's radius is measured over (the road's own noise is shorter)
const RADIUS_SPAN_M = 12;

/**
 * Whether a level takes the fair tape rule.
 * @param level the level
 * @returns true for the new stages and for every level with ?stoneclear
 */
export function fairTapeOn(level: Level): boolean {
  return FIX.stoneclear || FAIR_STAGES.has(level.id);
}

/**
 * The least radius of the road between two road distances (the turn over RADIUS_SPAN_M).
 * @param sub the road
 * @param from road distance, m
 * @param until road distance, m
 * @returns m (Infinity when straight)
 */
function leastRadius(sub: Subtrack, from: number, until: number): number {
  const pts = sub.pts, near = (dist: number) => {
    let low = 0, high = pts.length - 1;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (pts[mid].dist < dist) low = mid + 1; else high = mid;
    }
    return pts[low];
  };
  let least = Infinity;
  for (let dist = from; dist <= until; dist += 3) {
    const before = near(dist - RADIUS_SPAN_M / 2), after = near(dist + RADIUS_SPAN_M / 2);
    const turn = Math.abs(Math.atan2(Math.sin(after.heading - before.heading),
      Math.cos(after.heading - before.heading)));
    if (turn > 1e-3) least = Math.min(least, (after.dist - before.dist) / turn);
  }
  return least;
}

/**
 * Whether a corner is too tight for tape.
 * @param sub the road
 * @param startDist the corner's start, road m
 * @param endDist the corner's end, road m
 * @returns true when its least radius is under TAPE_MIN_R_M
 */
export function tooTightForTape(sub: Subtrack, startDist: number, endDist: number): boolean {
  return leastRadius(sub, startDist, endDist) < TAPE_MIN_R_M;
}
