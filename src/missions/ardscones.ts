// missions/ardscones.ts - THE CONES OF THE ARDS TEST (owner 12-25): pairs of cones either side of
// the racing line through every corner, some of them part of the way onto the track, so the corner
// must be driven accurately. A cone YOU knock counts (one another car knocks does not, nor one a
// cone rolls into); over the number the difficulty allows in one lap, the test fails. A fallen
// cone is stood up again once you are away from it. The live cones are the game's own loose
// objects (cones.ts), taken out and laid again at every start.
import { branchesOf, racingLine } from '../ai/line.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import { LEVEL } from '../world/state.ts';
import { game } from '../game/state.ts';
import { STORY_DIFFS } from '../story/save.ts';
import { registerConeRule } from './goalfails.ts';
import { storyStore } from '../story/store.ts';
import type { RacingLine } from '../ai/types.ts';
import type { Level } from '../world/types.ts';
import type { Loose } from '../cones/coneTypes.ts';

/** A cone's place, m. */
export interface ConeSpot { x: number; y: number }

// cones you may knock in one lap, by the Story difficulty, easiest first (the owner's numbers:
// easy 15, the middle 10, hard 5, the hardest none; the second is between its neighbours)
const ALLOWED = [15, 12, 10, 5, 0];
// m from the racing line to a cone: a car's width of room either side of a car on the line
const HALF_GAP_M = 3.2;
// a cone may stand this far outside the track's edge, and never nearer the line than this, m
const OVER_EDGE_M = 0.4, LEAST_GAP_M = 2.2;
// m along the line between two pairs; m of pairs before a corner and after it; m between a cone
// and the way in or out of the pits
const PAIR_APART_M = 14, LEAD_IN_M = 15, LEAD_OUT_M = 10, PIT_CLEAR_M = 6;
// tracks of mostly fast bends, which the line's own corner list leaves out: every bend tighter
// than this gets cones too, m of radius
const FAST_BENDS_M: Record<string, number> = { thruston: 120 };
// m of line each way a bend's radius is read over
const BEND_READ_M = 6;
// m of line either side of the start line kept clear
const START_CLEAR_M = 30;
// m: a cone shoved this far, or down this much, is knocked (as the driving test's cones)
const MOVED_M = 1, DOWN_SHARE = 0.5;
// s between looks at the cones; m you must be from a fallen one before it is stood up
const LOOK_S = 0.1, STAND_UP_M = 90;

/** The run's cones: the live objects, which of them you knocked, and the count this lap. */
const RUN = { cones: [] as Loose[], counted: new Set<Loose>(), hits: 0, lap: 0, waitS: 0,
  lapBefore: 0 };

/**
 * Whether the line bends tighter than a radius at a point.
 * @param line the racing line
 * @param index the point
 * @param radiusM m (0: never)
 * @returns true in such a bend
 */
function isBend(line: RacingLine, index: number, radiusM: number): boolean {
  if (!radiusM) return false;
  const reach = Math.round(BEND_READ_M / line.sp);
  const from = line.pts[(index - reach + line.n) % line.n].h;
  const turn = line.pts[(index + reach) % line.n].h - from;
  const angle = Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn)));
  return angle * radiusM > 2 * reach * line.sp;
}

/**
 * The line points that get a pair: one every PAIR_APART_M from a little before each corner to a
 * little after it.
 * @param line the racing line
 * @param fastBendM bends tighter than this count as corners too, m of radius (0: none)
 * @returns the point indices, in lap order
 */
function pairPoints(line: RacingLine, fastBendM: number): number[] {
  const before = LEAD_IN_M / line.sp, after = LEAD_OUT_M / line.sp;
  const isIn = new Uint8Array(line.n);
  for (let i = 0; i < line.n; i++) {
    if (line.cid[i] < 0 && !isBend(line, i, fastBendM)) continue;
    for (let shift = -Math.round(before); shift <= after; shift++) {
      isIn[(i + shift + line.n) % line.n] = 1;
    }
  }
  const apart = PAIR_APART_M / line.sp, clear = START_CLEAR_M / line.sp, out: number[] = [];
  for (let index = Math.ceil(clear); index < line.n - clear; index++) {
    if (isIn[index] && (!out.length || index - out[out.length - 1] >= apart)) out.push(index);
  }
  return out;
}

/**
 * Where the cones of a level stand.
 * @param level the level
 * @returns the places
 */
export function ardsConeSpots(level: Level): ConeSpot[] {
  const line = racingLine(level), pit = branchesOf(level, line).pit, sub = level.subtrack!;
  const out: ConeSpot[] = [];
  for (const index of pairPoints(line, FAST_BENDS_M[level.id] ?? 0)) {
    const point = line.pts[index];
    for (const side of [-1, 1]) {
      for (let gap = HALF_GAP_M; gap >= LEAST_GAP_M; gap -= 0.2) {
        const x = point.x - Math.sin(point.h) * gap * side,
          y = point.y + Math.cos(point.h) * gap * side;
        if (querySubtrack(sub, x, y).dist > sub.width / 2 + OVER_EDGE_M) continue;
        if (!pit?.pts.some((way) => Math.hypot(way.x - x, way.y - y) < PIT_CLEAR_M)) {
          out.push({ x, y });
        }
        break;
      }
    }
  }
  return out;
}

/** @returns the cones you may knock in a lap at the Story save's difficulty */
export function conesAllowed(): number {
  const diff = storyStore().save?.diff;
  return ALLOWED[Math.max(0, diff ? STORY_DIFFS.indexOf(diff) : 1)];
}
registerConeRule(conesAllowed);

/**
 * Puts cones out and keeps hold of the live objects.
 * @param spots where
 * @returns the live cones
 */
export function putOut(spots: ConeSpot[]): Loose[] {
  game.cones.spawn(spots.map((spot) => ({ kind: 'cone', x: spot.x, y: spot.y })));
  return spots.length ? game.cones.list.slice(-spots.length) : [];
}

/** A run begins: the last run's cones go, fresh ones stand, the count is nothing. */
export function layArdsCones(): void {
  clearArdsCones();
  RUN.cones = putOut(ardsConeSpots(LEVEL));
  RUN.lap = 0;
}

/** Takes the test's cones off the track (a run begins again, or another mission does). */
export function clearArdsCones(): void {
  const old = new Set(RUN.cones);
  if (old.size) game.cones.cull((obj: Loose) => !old.has(obj));
  RUN.cones = [];
  RUN.counted.clear();
  RUN.hits = RUN.lapBefore = 0;
}

/** @returns the cone lies down or was shoved off its place */
export const isKnocked = (cone: Loose): boolean => cone.down > DOWN_SHARE
  || Math.hypot(cone.x - cone.hx!, cone.y - cone.hy!) > MOVED_M;

/** Stands fallen cones up again once you are well away from both ends of their trip. */
function standUp(): void {
  const { car } = game;
  const isAway = (x: number, y: number): boolean => Math.hypot(x - car.x, y - car.y) > STAND_UP_M;
  const fallen = new Set(RUN.cones.filter((cone) => isKnocked(cone) && isAway(cone.x, cone.y)
    && isAway(cone.hx!, cone.hy!)));
  if (!fallen.size) return;
  game.cones.cull((obj: Loose) => !fallen.has(obj));
  RUN.cones = RUN.cones.filter((cone) => !fallen.has(cone));
  RUN.cones.push(...putOut([...fallen].map((cone) => ({ x: cone.hx!, y: cone.hy! }))));
}

/**
 * One step: counts the cones you knocked (a new lap counts from nothing).
 * @param lap the lap you are on
 * @param dt the step, s
 * @returns the cones knocked this lap
 */
export function stepArdsCones(lap: number, dt: number): number {
  if (lap !== RUN.lap) {
    RUN.lap = lap;
    RUN.lapBefore = RUN.hits;
    RUN.hits = 0;
  }
  RUN.waitS -= dt;
  if (RUN.waitS > 0) return RUN.hits;
  RUN.waitS = LOOK_S;
  for (const cone of RUN.cones) {
    if (RUN.counted.has(cone) || !isKnocked(cone)) continue;
    // (settled once, by who knocked it: one another car put down is never yours, even when you
    // drive over it afterwards)
    RUN.counted.add(cone);
    if (cone.hitBy === game.car) RUN.hits++;
  }
  standUp();
  return RUN.hits;
}

/** @returns more cones were knocked this lap than the difficulty allows */
export const isOverCones = (): boolean => RUN.hits > conesAllowed();

/**
 * The cones knocked on the lap a result is about.
 * @param isLapOver it is about the lap just finished (the count has begun again since)
 * @returns the cones
 */
export const ardsConeHits = (isLapOver: boolean): number => (isLapOver ? RUN.lapBefore : RUN.hits);
