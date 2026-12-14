// world/levels/ouninpohjadress.ts - OUNINPOHJA'S JUMPS AND DRESSING (world/levels/ouninpohja.ts):
// the authored JUMP CRESTS (a cosine hump added to the road's rise: the same ground height the
// physics drives on and the hill-shading draws), the Finnish forest beside the road, spectators
// at the crests and the yellow house by the big landing. Seeded, the same every build, never on
// the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Prop, Subtrack } from '../types.ts';

/**
 * One jump crest: where its top is (road m), its height and half length (m). `straightR` and
 * `apartM` loosen placeJumps' rules for a road that never runs straight (the least radius over the
 * crest's run, and the least m to the nearest crest), none for Ouninpohja's own. `drop` makes the
 * crest a LIP (Estonia): the face climbs `half` m to the top at its steepest, the road then falls
 * away over `drop` m (steepest at the lip) and runs out flat: a sharp take-off, a fair landing.
 */
export interface Jump { at: number; height: number; half: number; straightR?: number;
  apartM?: number; drop?: number }

// the jumps wanted: a gentle one first (it teaches the next), then bigger; the road distance each
// is looked for near (m), its height and half length (m). The crest's radius is 2 L^2 / (H pi^2)
const WANTED: Jump[] = [
  { at: 640, height: 1.5, half: 28 }, { at: 2110, height: 2.6, half: 24 },
  { at: 3200, height: 3.2, half: 22 }];
// m: the road must stay straighter than this for BEFORE_M before a crest and AFTER_M past it
// m: the span a radius is measured over (shorter reads the smoothing's noise)
const RADIUS_SPAN_M = 40;
const STRAIGHT_R = 220, BEFORE_M = 80, AFTER_M = 50, SEARCH_M = 600;
// m: the least distance between two crests
const APART_M = 400;
// a lip jump's face: the rise grows as the distance to the lip to this power (the steepest at the
// lip: H pow / half)
const LIP_FACE_POW = 1.6;
// forest: m along between two tries each side, the chance a try plants one, the band past the
// road's edge (the first FOREST_FROM_M bare), a tree's size (s, m)
const TREE_EVERY_M = 12, TREE_CHANCE = 0.68, FOREST_FROM_M = 6, FOREST_BAND_M = 30,
  TREE_MIN_S = 3.4, TREE_MORE_S = 3;
// the crest's clear zone: no tree within CLEAR_ROAD_M of the road from CLEAR_BEFORE_M before to
// CLEAR_AFTER_M past it (the landing included)
const CLEAR_ROAD_M = 28, CLEAR_BEFORE_M = 60, CLEAR_AFTER_M = 110;

/**
 * The ground's lift of the jumps at a road distance.
 * @param jumps the crests
 * @param dist road distance, m
 * @returns the rise they add, m
 */
export function jumpRise(jumps: Jump[], dist: number): number {
  let sum = 0;
  for (const jump of jumps) {
    const off = Math.abs(dist - jump.at);
    if (jump.drop !== undefined) {
      const along = dist - jump.at;
      if (along > -jump.half && along <= 0) sum += jump.height * Math.pow(1 + along / jump.half,
        LIP_FACE_POW);
      else if (along > 0 && along < jump.drop) sum += jump.height
        * (1 - Math.sin(along / jump.drop * Math.PI / 2));
    } else if (off < jump.half) {
      sum += jump.height * Math.pow(Math.cos(off / jump.half * Math.PI / 2), 2);
    }
  }
  return sum;
}

/**
 * The road's smallest radius within a stretch (three-point circles on the road's points).
 * @param sub the road
 * @param from road distance, m
 * @param until road distance, m
 * @returns m (Infinity when straight)
 */
function leastRadius(sub: Subtrack, from: number, until: number): number {
  const pts = sub.pts.filter((point) => point.dist >= from && point.dist <= until);
  let least = Infinity;
  for (let index = 0; index < pts.length; index += 3) {
    let back = index, front = index;
    while (back > 0 && pts[index].dist - pts[back].dist < RADIUS_SPAN_M / 2) back--;
    while (front < pts.length - 1 && pts[front].dist - pts[index].dist < RADIUS_SPAN_M / 2) front++;
    const turn = Math.abs(Math.atan2(Math.sin(pts[front].heading - pts[back].heading),
      Math.cos(pts[front].heading - pts[back].heading)));
    const run = pts[front].dist - pts[back].dist;
    if (turn > 1e-4 && run > RADIUS_SPAN_M * 0.8) least = Math.min(least, run / turn);
  }
  return least;
}

/**
 * Places the jumps: each wanted one slid to the nearest place where the road is straight before
 * and after the crest.
 * @param sub the road
 * @param finish the course's end, road m
 * @param wanted the crests wanted (default: Ouninpohja's)
 * @returns the jumps
 */
export function placeJumps(sub: Subtrack, finish: number, wanted: Jump[] = WANTED): Jump[] {
  const out: Jump[] = [];
  for (const want of wanted) {
    let best: number | null = null;
    for (let shift = 0; shift <= SEARCH_M && best === null; shift += 10) {
      for (const sign of [1, -1]) {
        const where = want.at + sign * shift;
        if (where < 150 || where > finish - 200) continue;
        if (out.some((jump) => Math.abs(jump.at - where) < (want.apartM ?? APART_M))) continue;
        const need = want.straightR ?? STRAIGHT_R;
        if (leastRadius(sub, where - BEFORE_M, where + AFTER_M) >= need) {
          best = where;
          break;
        }
      }
    }
    if (best !== null) out.push({ ...want, at: best });
  }
  return out;
}

/**
 * The forest: trees both sides, none in a jump's clear zone.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests
 * @returns the props
 */
export function forestOf(sub: Subtrack, endDist: number, jumps: Jump[]): Prop[] {
  const rand = lcg(0x0f1e), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += TREE_EVERY_M) {
    const spot = sub.pts.find((point) => point.dist >= dist);
    if (!spot) break;
    const clear = jumps.some((jump) => dist > jump.at - CLEAR_BEFORE_M && dist < jump.at
      + CLEAR_AFTER_M);
    for (const side of [-1, 1]) {
      if (rand() >= TREE_CHANCE) continue;
      const off = side * (half + FOREST_FROM_M + rand() * FOREST_BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const size = TREE_MIN_S + rand() * TREE_MORE_S;
      const gap = querySubtrack(sub, x, y).dist - half;
      if (gap < FOREST_FROM_M - 1 || (clear && gap < CLEAR_ROAD_M)) continue;
      out.push({ kind: 'tree', x, y, s: size, seed: 1 + Math.floor(rand() * 99999) });
    }
  }
  return out;
}

/**
 * Spectators on both sides of each crest and by its landing, and the yellow house by the
 * biggest landing.
 * @param sub the road
 * @param jumps the crests
 * @returns the props
 */
export function jumpFans(sub: Subtrack, jumps: Jump[]): Prop[] {
  const out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  jumps.forEach((jump, index) => {
    for (const [along, side] of [[-8, 1], [jump.half * 1.6, -1], [jump.half * 2.6, 1]]) {
      const spot = pointAt(jump.at + along), off = side * (half + 9);
      out.push({ kind: 'crowd', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off,
        rot: spot.heading, w: 14, h: 4 } as Prop);
    }
    if (index === jumps.length - 1) {
      const spot = pointAt(jump.at + jump.half * 3.2), off = half + 22;
      out.push({ kind: 'block', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off,
        rot: spot.heading, w: 10, h: 7, col: '#e8c62a' } as Prop);
    }
  });
  return out;
}
