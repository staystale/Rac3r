// ai/linkedLine.ts - ?linkedbends (owner 12-29): the line through linked bends is the QUICKEST
// through the whole group, not the smoothest. The line's own descent (ai/line.ts smoothLine) keeps
// the squared curvature small everywhere; that spares the long straights and leaves a chicane's
// bends a radius of 34-41 m where the road allows 70+. Here the offsets are moved, in bumps from 16
// points down to 1, to cut the time a flat plan spends along the line: each point costs its metres
// over the speed its radius allows (the plan's own sqrt(grip x R), capped by the straight's top
// speed). The refined line is blended with the plain one by the rank's share.
import { centreStep } from "./centreStep.ts";
import type { LineCtx } from "./lineLimits.ts";

// m/s^2: the sideways grip the cost counts (the plan's K_CORNER x about 1.25 g), and m/s: the top
// speed a straight is worth (a straight's cost is its length)
const GRIP_ACCEL = 11, TOP_SPEED = 55;
// m/s^2 the speed may rise and fall by along the line, and the m either side of a stretch counted
const PULL = 5, BRAKE = 7, EDGE_M = 40;
// a point's radius under this share of the plain line's costs KINK_COST times the shortfall extra
const KINK_KEEP = 0.7, KINK_COST = 1.5;
// m between the three points a radius is read over (about the plan's own 8 m window)
const RADIUS_SPAN_M = 4.5;
// bump widths (points either side) tried from the widest down, and the bump heights (m) tried
const BUMP_HALF = [16, 8, 4, 2, 1], BUMP_HEIGHT = [1.2, 0.6, 0.3, 0.15];
// sweeps over the lap per bump width and height
const SWEEPS = 2;

/** The offsets and the geometry the cost reads. */
interface Work {
  count: number;
  span: number;
  posX: Float64Array;
  posY: Float64Array;
  off: Float64Array;
  edge: number;
  pace: Float64Array;
  plainRadius: Float64Array;
  radii: Float64Array;
  metres: Float64Array;
  speed: Float64Array;
  ctx: LineCtx;
}

/**
 * A point's metres and the speed its radius allows.
 * @param work the offsets and positions
 * @param at the point
 * @param out receives the metres [0] and the radius's speed, m/s [1]
 */
function pointPace(work: Work, place: number, out: Float64Array) {
  const { count, span, posX, posY } = work;
  const back = (place - span + count) % count, ahead = (place + span) % count;
  const abX = posX[place] - posX[back], abY = posY[place] - posY[back];
  const bcX = posX[ahead] - posX[place], bcY = posY[ahead] - posY[place];
  const acX = posX[ahead] - posX[back], acY = posY[ahead] - posY[back];
  const lenAb = Math.hypot(abX, abY), lenBc = Math.hypot(bcX, bcY), lenAc = Math.hypot(acX, acY);
  const cross = Math.abs(abX * bcY - abY * bcX);
  const radius = cross < 1e-9 ? Infinity : lenAb * lenBc * lenAc / (2 * cross);
  out[0] = (lenAb + lenBc) / (2 * span);
  out[1] = Math.min(TOP_SPEED, Math.sqrt(GRIP_ACCEL * radius));
  out[2] = radius;
}

/**
 * The time over a stretch of points: each point's radius speed, with the braking into it and the
 * pull out of it counted over EDGE_M each side (a kink costs the slowing it makes).
 * @param work the offsets and positions
 * @param first the first point
 * @param last the last point (may pass the lap's end)
 * @returns seconds (about)
 */
function stretchTime(work: Work, first: number, last: number): number {
  const reach = work.edge, size = last - first + 1 + 2 * reach, pace = work.pace;
  const metres = work.metres, speed = work.speed;
  for (let slot = 0; slot < size; slot++) {
    pointPace(work, (first - reach + slot + 2 * work.count) % work.count, pace);
    metres[slot] = pace[0];
    speed[slot] = pace[1];
    work.radii[slot] = pace[2];
  }
  for (let slot = 1; slot < size; slot++)
    speed[slot] = Math.min(speed[slot], Math.sqrt(speed[slot - 1] ** 2 + 2 * PULL * metres[slot]));
  for (let slot = size - 2; slot >= 0; slot--)
    speed[slot] = Math.min(speed[slot], Math.sqrt(speed[slot + 1] ** 2 + 2 * BRAKE * metres[slot]));
  let sum = 0;
  for (let slot = reach; slot < size - reach; slot++) {
    // (a point tighter than the plain line's costs extra: no kinks where the plain line is open)
    const plain = work.plainRadius[(first - reach + slot + 2 * work.count) % work.count];
    const shortfall = Math.max(0, 1 - work.radii[slot] / (KINK_KEEP * plain));
    sum += metres[slot] / speed[slot] * (1 + KINK_COST * shortfall);
  }
  return sum;
}

/**
 * Sets a bump on the offsets (clamped to the limits) and the positions that follow.
 * @param work the offsets and positions
 * @param low the lower limits
 * @param high the upper limits
 * @param from the offsets before
 * @param centreAt the bump's middle point
 * @param half the bump's half width, points
 * @param height m at its middle (signed)
 */
function setBump(work: Work, low: Float64Array, high: Float64Array, from: Float64Array,
  centreAt: number, half: number, height: number) {
  const { count, off, posX, posY, ctx } = work;
  for (let shift = -half; shift <= half; shift++) {
    const place = (centreAt + shift + count) % count, point = ctx.centre[place];
    const lift = 0.5 * (1 + Math.cos(Math.PI * shift / (half + 1)));
    off[place] = Math.max(low[place], Math.min(high[place], from[place] + height * lift));
    posX[place] = point.x + point.nx * off[place];
    posY[place] = point.y + point.ny * off[place];
  }
}

// points tried between two breaks of the work
const PIECE_POINTS = 32;

/**
 * The quickest line through the linked bends: the plain offsets with bumps added where they save
 * time, then blended with the plain ones.
 * @param ctx the line context
 * @param low the lower limits, per point
 * @param high the upper limits, per point
 * @param plain the plain line's offsets
 * @param share 0 (the plain line) .. 1 (the refined one)
 * @yields every few points tried
 * @returns the offsets
 */
export function* linkedOffsets(ctx: LineCtx, low: Float64Array, high: Float64Array,
  plain: Float64Array, share: number): Generator<undefined, Float64Array> {
  const { sub, centre, count } = ctx;
  const span = Math.max(1, Math.round(RADIUS_SPAN_M / centreStep(sub, count)));
  const edge = Math.round(EDGE_M / centreStep(sub, count)), room = 2 * count;
  const work: Work = { count, span, ctx, off: Float64Array.from(plain), edge,
    posX: new Float64Array(count), posY: new Float64Array(count), pace: new Float64Array(3),
    plainRadius: new Float64Array(count), radii: new Float64Array(2 * count),
    metres: new Float64Array(room), speed: new Float64Array(room) };
  for (let place = 0; place < count; place++) {
    work.posX[place] = centre[place].x + centre[place].nx * plain[place];
    work.posY[place] = centre[place].y + centre[place].ny * plain[place];
  }
  for (let place = 0; place < count; place++) {
    pointPace(work, place, work.pace);
    work.plainRadius[place] = work.pace[2];
  }
  const before = new Float64Array(count);
  for (const half of BUMP_HALF) {
    for (let sweep = 0; sweep < SWEEPS; sweep++) {
      for (const height of BUMP_HEIGHT) {
        for (let place = 0; place < count; place += Math.max(1, half >> 1)) {
          if (place % PIECE_POINTS === 0) yield;
          for (const sign of [1, -1]) {
            before.set(work.off);
            const first = place - half - span, last = place + half + span;
            const base = stretchTime(work, first, last);
            setBump(work, low, high, before, place, half, sign * height);
            if (stretchTime(work, first, last) < base - 1e-9) continue;
            setBump(work, low, high, before, place, half, 0);
            work.off.set(before);
          }
        }
      }
    }
  }
  const out = new Float64Array(count);
  for (let place = 0; place < count; place++) {
    out[place] = plain[place] + share * (work.off[place] - plain[place]);
  }
  return out;
}
