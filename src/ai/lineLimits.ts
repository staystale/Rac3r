// ai/lineLimits.ts - how far across the road the racing line may go at each point: the kerbs,
// a hairpin's inside, objects on the road, barriers by the edge and the loose-ground margin
// (split from ai/line.ts, which builds the line inside these limits).
import { debugValue } from '../core/debug.ts';
import { centreStep } from "./centreStep.ts";
import { querySubtrack } from "../world/tyrewall.ts";
import { BARRIER_HALF } from "../world/barriers.ts";
import type { Level } from "../world/types.ts";
import { FLAT_RADIUS_M, STACK_RADIUS_M } from "../core/tyresize.ts";

// THE KERBS - beside a kerb the line may come to KERB_LINE_M m of the road's edge (the
// car's middle: ~0.3 m of wheel on the kerb), not LINE_MARGIN (the kerbs lie outside the edge, so
// the line never touched one)
const KERB_LINE_M = 0.6;

// m from an object on the road to the racing line (car half width 0.9 + tracking error)
const OBST_LINE = 1.6;

/** What racingLine reads about the level's road, made once and passed to its steps. */
export interface LineCtx {
  level: Level;
  sub: NonNullable<Level["subtrack"]>;
  centre: NonNullable<Level["subtrack"]>["pts"];
  count: number;
  halfWidth: number;
  reach: number;
  // m: the reach the barriers' room is taken from (the plain margin: ?wideline's smaller edge
  // margin does not bring the line closer to a wall)
  wallReach: number;
  // m kept from the edge on loose ground (the band's), 0 for none
  looseMargin: number;
}

/** The INSIDE of a hairpin: how far across the road the line may go on each side. */
export function hairpinLimits(ctx: LineCtx) {
  const { sub, centre, count, reach } = ctx;
  // the INSIDE of a hairpin: an offset toward the centre of a tight centreline turn past ~0.6 R
  // folds the line back on itself (MEASURED: Slidden's start hairpin, offsets flipping +3.8 / -3.3
  // m every 5 m, line R 4 m, the AI crawling at 5 m/s)
  const low = new Float64Array(count).fill(-reach), high = new Float64Array(count).fill(reach);
  kerbReach(ctx, low, high);
  const span = Math.max(1, Math.round(4 / centreStep(sub, count)));
  for (let i = 0; i < count; i++) {
    const before = centre[(i - span + count) % count],
      after = centre[(i + span) % count],
      headBefore = Math.atan2(centre[i].y - before.y, centre[i].x - before.x),
      headAfter = Math.atan2(after.y - centre[i].y, after.x - centre[i].x);
    let turn = headAfter - headBefore;
    turn = Math.atan2(Math.sin(turn), Math.cos(turn));
    const centreRadius = (2 * span * centreStep(sub, count)) / Math.max(1e-4, Math.abs(turn)),
      lim = Math.max(0.5, 0.6 * centreRadius);
    // turning left (turn > 0) the centre is on the left; the normal (nx, ny) = left of travel
    // when cross(t, n) > 0
    const tanX = after.x - before.x,
      tanY = after.y - before.y,
      nLeft = tanX * centre[i].ny - tanY * centre[i].nx > 0;
    if ((turn > 0) === nLeft) high[i] = Math.min(high[i], lim);
    else low[i] = Math.max(low[i], -lim);
  }
  return { low, high };
}

/**
 * Beside a kerb the line's limit on that side out to KERB_LINE_M from the road's edge.
 * @param ctx the line context
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
function kerbReach(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  if (debugValue('NOKERB')) return;
  const { sub, centre, count, halfWidth, reach } = ctx, wide = Math.max(reach,
    halfWidth - KERB_LINE_M);
  for (const kerb of sub.curvedKerbs || []) {
    const wraps = kerb.endDist < kerb.startDist;
    for (let i = 0; i < count; i++) {
      const dist = centre[i].dist;
      const beside = wraps ? dist >= kerb.startDist || dist <= kerb.endDist
        : dist >= kerb.startDist && dist <= kerb.endDist;
      if (!beside) continue;
      if (kerb.side === 'left') high[i] = wide;
      else low[i] = -wide;
    }
  }
}

/** OBJECTS ON THE ROAD narrow the limits for the line. */
export function coneLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { level, sub, centre, count, halfWidth } = ctx;
  // OBJECTS ON THE ROAD narrow it for the line (requirement: try and avoid tyres and cones): a
  // resting cone / tyre / bale inside the road pushes that side's limit in to r + OBST_CLEAR from
  // it, over
  // its length; skipped if it would leave under 3 m (then it is a chicane of cones the line runs
  // through anyway). MEASURED before: Sweaty Lamb's apex tyres (0-2 m inside the edge) — 54 knocked
  // in 2 laps.
  for (const obj of level.cones || []) {
    if (obj.kind === 'banger' || obj.kind === 'caravan') continue;
    const hit = querySubtrack(sub, obj.x, obj.y);
    if (!(hit.dist < halfWidth + 0.5) || hit.seg == null) continue;
    const radius = obj.kind === 'bale' ? 0.8
        : obj.kind === 'tyrestack' ? STACK_RADIUS_M : obj.kind === 'tyre' ? FLAT_RADIUS_M : 0.3,
      segIdx = hit.seg,
      stepM = centreStep(sub, count);
    for (let shift = -Math.ceil((radius + 2) / stepM);
      shift <= Math.ceil((radius + 2) / stepM); shift++) {
      const i = (segIdx + shift + count) % count,
        point = centre[i],
        across = (obj.x - point.x) * point.nx + (obj.y - point.y) * point.ny;
      if (across > 0) {
        const edge = across - radius - OBST_LINE;
        if (edge - low[i] >= 3) high[i] = Math.min(high[i], edge);
      } else {
        const edge = across + radius + OBST_LINE;
        if (high[i] - edge >= 3) low[i] = Math.max(low[i], edge);
      }
    }
  }
}

// WALLS BY THE EDGE (owner 11-08: "the fix should come from adjusting the racing line there"): an
// edge with a barrier within WALL_NEAR m of it - no run-off, as a pit wall - is given WALL_ROOM m
// more by the line than an edge with grass beyond (a driver leaves a wall more than a verge).
// MEASURED: Castle Kum's line ran 1.6 m off the edge along the pit wall through the grid, and a
// field funnelled onto it was squeezed into the wall (tools/scratch/_startcrash.mjs: every wall
// hit the pit wall). 20-car starts, 3 seeds, venue: wall hits 23 / 17 / 10 / 9, hard car hits
// 31 / 27 / 8 / 20 with no room / 1.5 / 2.5 / 3 m; the old level 2.5 m: 31 -> 7, 38 -> 11
const WALL_NEAR = 3.5, WALL_ROOM = 2.5;
// m between the points sampled along a barrier
const WALL_SAMPLE = 2;

/**
 * THE LOOSE-GROUND MARGIN: on the loose sectors (not tarmac, not broken tarmac) the
 * line keeps the band's margin from either edge - where the AI slides wider than the line's margin
 * allows for (MEASURED: tools/scratch/_pbzoff.mjs, every loose level).
 * @param ctx the line context (looseMargin: 0 for none)
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
export function looseLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { sub, centre, count, halfWidth, looseMargin } = ctx;
  if (!looseMargin) return;
  const limit = Math.max(0.5, halfWidth - looseMargin);
  const sweeping = sweepingOf(centre, centreStep(sub, count));
  for (let i = 0; i < count; i++) {
    const dist = centre[i].dist, sector = sub.sectors.find((each) => dist >= each.startDist
      && dist < each.endDist);
    if (!sector || !isLoose(sector.surface?.id)) continue;
    // (none on a long sweeping bend - its radius LOOSE_SWEEP_R from either way along it for
    // LOOSE_SWEEP_M: the margin made the line turn tighter through it - MEASURED seeded, the grass
    // oval's dirt bends: off the inside 6 -> 26 times at the middle difficulty)
    if (sweeping[i]) continue;
    low[i] = Math.max(low[i], -limit);
    high[i] = Math.min(high[i], limit);
  }
}

// m: a bend's radius range that counts as sweeping, and how far along both ways it must hold;
// points either side a radius is read across
const LOOSE_SWEEP_R = [30, 150], LOOSE_SWEEP_M = 30, BEND_SPAN = 6;

/**
 * Whether each point lies on a long sweeping bend (radius in LOOSE_SWEEP_R for LOOSE_SWEEP_M
 * either way along the lap).
 * @param centre the road's points
 * @param stepM m between the points
 * @returns per point
 */
function sweepingOf(centre: LineCtx["centre"], stepM: number): boolean[] {
  const count = centre.length, span = Math.ceil(LOOSE_SWEEP_M / stepM);
  const sweep = centre.map((point, i) => {
    const radius = radiusAt(centre, i);
    return radius >= LOOSE_SWEEP_R[0] && radius <= LOOSE_SWEEP_R[1];
  });
  return sweep.map((isSweep, i) => {
    for (let off = -span; off <= span; off++) if (!sweep[(i + off + count) % count]) return false;
    return true;
  });
}

/**
 * The road's radius at a point (three points BEND_SPAN apart), m.
 * @param centre the road's points
 * @param i the point
 * @returns m (Infinity straight)
 */
function radiusAt(centre: LineCtx["centre"], i: number): number {
  const count = centre.length, here = centre[i];
  const back = centre[(i - BEND_SPAN + count) % count], ahead = centre[(i + BEND_SPAN) % count];
  const inX = here.x - back.x, inY = here.y - back.y, outX = ahead.x - here.x,
    outY = ahead.y - here.y;
  const cross = Math.abs(inX * outY - inY * outX);
  return cross < 1e-9 ? Infinity : Math.hypot(inX, inY) * Math.hypot(outX, outY)
    * Math.hypot(ahead.x - back.x, ahead.y - back.y) / (2 * cross);
}


/**
 * BARRIERS CLOSE BY THE EDGE narrow the limits for the line on their side.
 * @param ctx the line context
 * @param low the lower limits, per point (changed)
 * @param high the upper limits, per point (changed)
 */
export function wallLimits(ctx: LineCtx, low: Float64Array, high: Float64Array) {
  const { level, sub, centre, count, halfWidth, wallReach } = ctx, stepM = centreStep(sub, count),
    span = Math.ceil(WALL_SAMPLE / stepM), limit = Math.max(0.5, wallReach - WALL_ROOM);
  for (const barrier of level.barriers || []) {
    if (!BARRIER_HALF[barrier.kind]) continue;
    for (let seg = 0; seg < barrier.pts.length - 1; seg++) {
      const [fromX, fromY] = barrier.pts[seg], [toX, toY] = barrier.pts[seg + 1],
        samples = Math.max(1, Math.ceil(Math.hypot(toX - fromX, toY - fromY) / WALL_SAMPLE));
      for (let sample = 0; sample <= samples; sample++) {
        const share = sample / samples, x = fromX + (toX - fromX) * share,
          y = fromY + (toY - fromY) * share,
          hit = querySubtrack(sub, x, y), gap = hit.dist - halfWidth;
        if (hit.seg == null || !(gap >= 0 && gap <= WALL_NEAR)) continue;
        const point = centre[hit.seg], side = (x - point.x) * point.nx + (y - point.y) * point.ny;
        for (let shift = -span; shift <= span; shift++) {
          const i = (hit.seg + shift + count) % count;
          if (side > 0) high[i] = Math.min(high[i], limit);
          else low[i] = Math.max(low[i], -limit);
        }
      }
    }
  }
}

/**
 * Whether a surface is loose ground for the line (not tarmac, broken tarmac or grass - MEASURED
 * seeded: the grass oval's AI off the road 6 -> 30 times at the middle difficulty with a margin).
 * @param surfaceId the surface's id
 * @returns true when loose
 */
export const isLoose = (surfaceId?: string) => (
  !!surfaceId && !/tarmac|broken|grass/.test(surfaceId));
