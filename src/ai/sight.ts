// ai/sight.ts - THE AI REWORK, F (passed 12-01; owner 11-23: "AI shouldn't see round blind corners
// and crashes should still be possible"). A driver reacts only to the cars it can SEE: the straight
// line between them clear of walls, buildings and rock faces (an Armco rail, a tyre wall, a
// jersey barrier, a catch fence is seen over or through) and of big solid props (a building, a
// stand - not a post or a cone, nor a tunnel's cover overhead); and only once it has had a car
// in view for its reaction time (REACT_TOP s at skill 1 .. REACT_WEAK s at skill 0). A car
// within NEAR_M is always known (beside, in the mirror). Not modelled: crests. Before: every car
// within the reading range was known at once, through walls (ai/driverTraffic.ts carsStep), and
// the first driver round a stopped car told the field which side to take (ai/hazards.ts) - now
// neither.
import { LEVEL } from '../world/state.ts';
import { barrierCellOf, barriersNear, segsNear } from '../world/barriergrid.ts';
import type { AiCar } from './types.ts';
import { careReact } from './firstcorner.ts';
import type { Solid } from '../world/types.ts';

// barrier kinds a driver cannot see through or over
const BLINDS = new Set(['wall', 'pitwall', 'building', 'rock', 'woodfence']);
// s: the reaction time - a top driver's, a weak one's
const REACT_TOP = 0.25, REACT_WEAK = 0.6;
// ?firstcorner: the share of the reaction time an aware driver saves at the first corner
const AWARE_REACT = 0.35;
// m: always known within this (beside, in the mirror)
const NEAR_M = 10;
// s: a pair's sight line is tested again after this (its answer kept between)
const RECHECK_S = 0.1;
// m: the step the sight line's barrier cells are walked in (half the grid's 16 m cell)
const WALK_M = 8;
// m: a solid prop blocks the view from this size across (a building, a stand; not a post)
const SOLID_BLIND_M = 2.5;

/** One other car as a driver sees it: when its sight was last tested, the answer, since when. */
interface SightOf { at: number; clear: boolean; since: number }

/** A barrier segment, a + t (dx, dy). */
interface Seg { ax: number; ay: number; dx: number; dy: number }

/**
 * Whether segment p-q crosses a barrier segment.
 * @param fromX from x, m
 * @param fromY from y, m
 * @param toX to x, m
 * @param toY to y, m
 * @param seg the barrier segment
 * @returns they cross
 */
function crosses(fromX: number, fromY: number, toX: number, toY: number, seg: Seg): boolean {
  const runX = toX - fromX, runY = toY - fromY, cross = runX * seg.dy - runY * seg.dx;
  if (Math.abs(cross) < 1e-9) return false;
  const offX = seg.ax - fromX, offY = seg.ay - fromY;
  const along = (offX * seg.dy - offY * seg.dx) / cross;
  const onSeg = (offX * runY - offY * runX) / cross;
  return along > 0 && along < 1 && onSeg >= 0 && onSeg <= 1;
}

/**
 * Whether segment p-q passes through a solid's rotated box (the slab test in its frame).
 * @param fromX from x, m
 * @param fromY from y, m
 * @param toX to x, m
 * @param toY to y, m
 * @param solid the box
 * @returns it does
 */
function throughBox(fromX: number, fromY: number, toX: number, toY: number, solid: Solid): boolean {
  const cos = Math.cos(solid.rot), sin = Math.sin(solid.rot);
  const toLocal = (x: number, y: number) => [(x - solid.x) * cos + (y - solid.y) * sin,
    -(x - solid.x) * sin + (y - solid.y) * cos];
  const [startX, startY] = toLocal(fromX, fromY), [endX, endY] = toLocal(toX, toY);
  let enterMax = 0, leaveMin = 1;
  const axes = [[startX, endX - startX, solid.w / 2], [startY, endY - startY, solid.h / 2]];
  for (const [from, delta, half] of axes) {
    if (Math.abs(delta) < 1e-9) {
      if (Math.abs(from) > half) return false;
      continue;
    }
    const enter = (-half - from) / delta, leave = (half - from) / delta;
    enterMax = Math.max(enterMax, Math.min(enter, leave));
    leaveMin = Math.min(leaveMin, Math.max(enter, leave));
    if (enterMax > leaveMin) return false;
  }
  return true;
}

/**
 * Whether a wall, a building or a rock face stands between two points.
 * @param fromX from x, m
 * @param fromY from y, m
 * @param toX to x, m
 * @param toY to y, m
 * @returns the view is blocked
 */
export function blinded(fromX: number, fromY: number, toX: number, toY: number): boolean {
  const list = LEVEL.barriers || [];
  const steps = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / WALK_M));
  let lastCell = NaN;
  for (let step = 0; step <= steps; step++) {
    const share = step / steps;
    const cell = barrierCellOf(fromX + (toX - fromX) * share, fromY + (toY - fromY) * share);
    if (cell === lastCell) continue;
    lastCell = cell;
    for (const index of barriersNear(list, cell)) {
      const barrier = list[index];
      if (!BLINDS.has(barrier.kind) || !barrier._segs) continue;
      for (const segIndex of segsNear(barrier, cell)) {
        const seg = barrier._segs[segIndex];
        if (!seg.torn && crosses(fromX, fromY, toX, toY, seg)) return true;
      }
    }
  }
  return blindSolid(fromX, fromY, toX, toY);
}

/**
 * Whether a big solid prop stands between two points (props are few on a circuit: walked).
 * @param fromX from x, m
 * @param fromY from y, m
 * @param toX to x, m
 * @param toY to y, m
 * @returns the view is blocked
 */
function blindSolid(fromX: number, fromY: number, toX: number, toY: number): boolean {
  const minX = Math.min(fromX, toX), maxX = Math.max(fromX, toX), minY = Math.min(fromY, toY),
    maxY = Math.max(fromY, toY);
  for (const solid of LEVEL.solids || []) {
    if (solid.w < SOLID_BLIND_M || solid.h < SOLID_BLIND_M) continue;
    // (a tunnel's cover is overhead, not between two cars on the road under it - MEASURED,
    // Moanaco: with it, a car 30 m on was unseen from 730-930 m, 13 % of the lap)
    if (solid.kind === 'slat') continue;
    const reach = solid.r || Math.hypot(solid.w, solid.h) / 2;
    if (solid.x + reach < minX || solid.x - reach > maxX || solid.y + reach < minY
      || solid.y - reach > maxY) continue;
    if (throughBox(fromX, fromY, toX, toY, solid)) return true;
  }
  return false;
}

/**
 * The cars a driver reads this think: only those it knows of (knownCars).
 * @param state the driver's state
 * @param skill the driver's skill, 0..1
 * @param car its car
 * @param others the other cars
 * @returns the cars it reads
 */
export function carsInView(state: { t: number; sights?: WeakMap<object, SightOf> }, skill: number,
  car: AiCar, others: AiCar[]): AiCar[] {
  return knownCars(state, skill, car, others);
}

/**
 * The cars a driver knows of this think: knowsOf each.
 * @param state the driver's state
 * @param skill the driver's skill, 0..1
 * @param car its car
 * @param others the other cars
 * @returns those it knows of
 */
export function knownCars(state: { t: number; sights?: WeakMap<object, SightOf> }, skill: number,
  car: AiCar, others: AiCar[]): AiCar[] {
  return others.filter((other) => knowsOf(state, skill, car, other));
}

/**
 * Whether a driver knows of another car this think: near it, or seen for its
 * reaction time on an open sight line.
 * @param state the driver's state (its clock t, its sights)
 * @param skill the driver's skill, 0..1
 * @param car its car
 * @param other the other car
 * @returns it knows of it
 */
export function knowsOf(state: { t: number; fcAware?: number; sights?: WeakMap<object, SightOf> },
  skill: number,
  car: AiCar, other: AiCar): boolean {
  if (Math.hypot(other.x - car.x, other.y - car.y) < NEAR_M) return true;
  const sights = (state.sights ??= new WeakMap());
  let sight = sights.get(other);
  if (!sight) {
    sight = { at: -Infinity, clear: false, since: Infinity };
    sights.set(other, sight);
  }
  if (state.t - sight.at >= RECHECK_S) {
    sight.at = state.t;
    sight.clear = !blinded(car.x, car.y, other.x, other.y);
    if (!sight.clear) sight.since = Infinity;
    else if (sight.since === Infinity) sight.since = state.t;
  }
  const react = REACT_WEAK + (REACT_TOP - REACT_WEAK) * Math.max(0, Math.min(1, skill));
  return sight.clear && state.t - sight.since >= react * (1 - careReact(state, AWARE_REACT));
}
