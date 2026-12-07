// world/tapefair.ts - THE FAIR TAPE RULE (?stoneclear, and always on the new WRC stages): the rally
// tape of world/load.ts (a run of light posts, 2.5 m past the edge on a corner's inside and 5.5 m
// on its outside, with a chance to STICK to a car) is left out of a bend too tight to take at
// speed: a car that takes a 7 m-radius kink wide at 50 km/h drives through both runs and stops
// dead in the tape (the demo driver stalled in it at Col de Turini's m 1040, and the AI with it).
import { FIX } from '../core/fixes.ts';
import type { Cone, Level, Solid, Subtrack } from './types.ts';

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

// m: the tape keeps this far from a solid prop (it is routed round it: the run is cut there)
const TAPE_PROP_GAP_M = 0.4;

/**
 * Whether the segment between two tape posts passes through (or within TAPE_PROP_GAP_M of) a solid
 * box: the segment taken into the box's own frame and clipped to the box grown by the gap.
 * @param solid the solid box
 * @param startX post a, world x
 * @param startY post a, world y
 * @param endX post b, world x
 * @param endY post b, world y
 * @returns true when the tape would cross it
 */
export function segmentHitsSolid(solid: Solid, startX: number, startY: number, endX: number,
  endY: number): boolean {
  const cosRot = Math.cos(-solid.rot), sinRot = Math.sin(-solid.rot);
  const toLocal = (x: number, y: number): [number, number] => [
    (x - solid.x) * cosRot - (y - solid.y) * sinRot,
    (x - solid.x) * sinRot + (y - solid.y) * cosRot];
  const [fromX, fromY] = toLocal(startX, startY), [toX, toY] = toLocal(endX, endY);
  const halfW = solid.w / 2 + TAPE_PROP_GAP_M, halfH = solid.h / 2 + TAPE_PROP_GAP_M;
  let enter = 0, leave = 1;
  for (const [from, delta, half] of [[fromX, toX - fromX, halfW], [fromY, toY - fromY, halfH]]) {
    if (Math.abs(delta) < 1e-9) {
      if (Math.abs(from) > half) return false;
      continue;
    }
    const near = (-half - from) / delta, far = (half - from) / delta;
    enter = Math.max(enter, Math.min(near, far));
    leave = Math.min(leave, Math.max(near, far));
    if (enter > leave) return false;
  }
  return true;
}

/**
 * One tape run's posts under the fair rule: a post inside a solid prop is left out, and where a
 * stretch of tape would cross a solid prop the run is cut (the posts' idx gap leaves that section
 * open: cones.ts strings only consecutive idx).
 * @param posts the run's posts in order, each with its idx
 * @param solids the solid boxes
 * @returns the posts, the later ones re-indexed past each cut
 */
export function cutTapeAtSolids(posts: Cone[], solids: Solid[]): Cone[] {
  const out: Cone[] = [];
  let shift = 0;
  for (const post of posts) {
    if (solids.some((solid) => segmentHitsSolid(solid, post.x, post.y, post.x, post.y))) {
      shift++;
      continue;
    }
    const prev = out[out.length - 1];
    if (prev && post.idx === prev.idx! - shift + 1 && solids.some((solid) =>
      solid.kind !== 'tapepost' && segmentHitsSolid(solid, prev.x, prev.y, post.x, post.y))) {
      shift++;
    }
    out.push({ ...post, idx: post.idx! + shift });
  }
  return out;
}
