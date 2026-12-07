// world/levels/turinidress.ts - COL DE TURINI'S DRESSING (world/levels/turini.ts): the firs of the
// mountain forest, the rock cut beside the road, the village at the start and the spectators at
// the hairpins - seeded, the same every build, never on any part of the road. (The stones, the
// posts on the drops and the movable stones are spikesdress.ts's.)
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Prop, Subtrack } from '../types.ts';

// m along the road between two tries at a fir on each side; the chance a try plants one; the band
// past the road's edge they stand in (the first metres bare: the verge); a fir's size (s, m)
const FIR_EVERY_M = 9, FIR_CHANCE = 0.62, FIR_FROM_M = 7, FIR_BAND_M = 34, FIR_MIN_S = 4,
  FIR_MORE_S = 3.2;
// firs and rocks keep this share of their two sizes apart (no prop inside another)
const FIR_APART = 0.5;
// the rock cut: m along between two tries, the chance on a side, the band past the edge, the size
const CUT_EVERY_M = 14, CUT_CHANCE = 0.16, CUT_FROM_M = 2.4, CUT_BAND_M = 5, CUT_MIN_S = 3.5,
  CUT_MORE_S = 5;
// the village at the start: houses either side of the road from the start line back and on, m
const HOUSES = 7, HOUSE_FROM_M = 9, HOUSE_BAND_M = 16, HOUSE_RUN_M = 150;
// spectators: at the tightest corners (a turn past CROWD_TURN_RAD within CROWD_SPAN_M), at most
// CROWDS_MAX of them, CROWD_OFF_M past the edge on the inside
const CROWD_TURN_RAD = 2.2, CROWD_SPAN_M = 24, CROWDS_MAX = 6, CROWD_OFF_M = 5.5;
// m: no two crowds nearer than this along the road
const CROWD_APART_M = 120;

/**
 * The road's point (and its normal) at a road distance.
 * @param sub the road
 * @param dist m
 * @returns the nearest laid point
 */
function pointAt(sub: Subtrack, dist: number) {
  const pts = sub.pts;
  let low = 0, high = pts.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (pts[mid].dist < dist) low = mid + 1; else high = mid;
  }
  return pts[low];
}

/**
 * Whether a spot is clear of the road by `gap` m past its edge.
 * @param sub the road
 * @param x world x, m
 * @param y world y, m
 * @param gap m
 * @returns clear
 */
const offRoad = (sub: Subtrack, x: number, y: number, gap: number) =>
  querySubtrack(sub, x, y).dist > sub.width / 2 + gap;

/**
 * The mountain forest: firs on both sides of the course, thinning out toward nothing at the
 * stop zone's end.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props they keep clear of (the rock cut)
 * @returns the props
 */
export function turiniFirs(sub: Subtrack, endDist: number, avoid: Prop[]): Prop[] {
  const rand = lcg(0x7f12), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += FIR_EVERY_M) {
    const spot = pointAt(sub, dist);
    for (const side of [-1, 1]) {
      if (rand() >= FIR_CHANCE) continue;
      const off = side * (half + FIR_FROM_M + rand() * FIR_BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (!offRoad(sub, x, y, FIR_FROM_M - 0.4)) continue;
      const size = FIR_MIN_S + rand() * FIR_MORE_S;
      const crowded = (other: Prop) => Math.hypot(other.x - x, other.y - y)
        < (size + (other.s || other.w || 0)) * FIR_APART;
      if (avoid.some(crowded) || out.some(crowded)) continue;
      out.push({ kind: 'tree', x, y, s: size, seed: 1 + Math.floor(rand() * 99999) });
    }
  }
  return out;
}

/**
 * The rock cut: big rocks (solid) close beside the road now and then - the mountain the road
 * was blasted out of.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the props
 */
export function turiniCut(sub: Subtrack, endDist: number): Prop[] {
  const rand = lcg(0x40c7), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 20; dist < endDist; dist += CUT_EVERY_M) {
    const spot = pointAt(sub, dist);
    for (const side of [-1, 1]) {
      if (rand() >= CUT_CHANCE) continue;
      const size = CUT_MIN_S + rand() * CUT_MORE_S;
      const off = side * (half + CUT_FROM_M + size * 0.5 + rand() * CUT_BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (!offRoad(sub, x, y, CUT_FROM_M + size * 0.5 - 0.4)) continue;
      out.push({ kind: 'rock', x, y, s: size,
        seed: 1 + Math.floor(rand() * 99999), pal: 'grey' } as Prop);
    }
  }
  return out;
}

/**
 * The village at the start: stone houses along the first stretch, set back from the road.
 * @param sub the road
 * @returns the props
 */
export function turiniVillage(sub: Subtrack): Prop[] {
  const rand = lcg(0x1a77), out: Prop[] = [], half = sub.width / 2;
  for (let house = 0; house < HOUSES; house++) {
    const spot = pointAt(sub, 12 + (house / HOUSES) * HOUSE_RUN_M + rand() * 14);
    const side = house % 2 ? 1 : -1, width = 7 + rand() * 6, depth = 6 + rand() * 4;
    const off = side * (half + HOUSE_FROM_M + rand() * HOUSE_BAND_M);
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    if (!offRoad(sub, x, y, HOUSE_FROM_M - 3)) continue;
    out.push({ kind: 'block', x, y, rot: Math.atan2(spot.dirY, spot.dirX), w: width, h: depth,
      col: rand() < 0.5 ? '#b9a98c' : '#a8987c' } as Prop);
  }
  return out;
}

/**
 * Spectators on the inside of the tightest hairpins.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the props
 */
export function turiniCrowds(sub: Subtrack, endDist: number): Prop[] {
  const found: { dist: number; turn: number }[] = [];
  for (let dist = CROWD_SPAN_M; dist < endDist - CROWD_SPAN_M; dist += 4) {
    const before = pointAt(sub, dist - CROWD_SPAN_M / 2), after = pointAt(sub, dist
      + CROWD_SPAN_M / 2);
    const turn = Math.atan2(Math.sin(after.heading - before.heading),
      Math.cos(after.heading - before.heading));
    if (Math.abs(turn) > CROWD_TURN_RAD) found.push({ dist, turn });
  }
  const out: Prop[] = [], taken: number[] = [], half = sub.width / 2;
  for (const hit of found.sort((one, two) => Math.abs(two.turn) - Math.abs(one.turn))) {
    if (out.length >= CROWDS_MAX) break;
    if (taken.some((dist) => Math.abs(dist - hit.dist) < CROWD_APART_M)) continue;
    const spot = pointAt(sub, hit.dist), off = (hit.turn > 0 ? 1 : -1) * (half + CROWD_OFF_M);
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    if (!offRoad(sub, x, y, CROWD_OFF_M - 2)) continue;
    out.push({ kind: 'crowd', x, y, rot: spot.heading, w: 14, h: 4 } as Prop);
    taken.push(hit.dist);
  }
  return out;
}
