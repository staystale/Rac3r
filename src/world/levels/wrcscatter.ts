// world/levels/wrcscatter.ts - THE ROADSIDE SCATTER of a traced WRC stage, as data: trees, rocks,
// dry-stone walls, crowds and loose cacti set beside the road by a plan (Corsica and Mexico). The
// same plan gives the same props every build; nothing lies nearer the road than the plan's gap.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import { turnOver } from './acropolisdress.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// m: a tree's canopy (half its size) or a rock's body ends this far from the road's edge
const CANOPY_GAP_M = 2;
// m: a crowd's length may come this much nearer the road's edge than its place's offset
const CROWD_SLACK_M = 3;
// m: the length a prop with no size of its own (a crowd, a board) is taken to be at least
const LONG_PROP_M = 8;

/** One kind of roadside prop: its look, its chance at each try and its size. */
export interface ScatterKind {
  kind: 'tree' | 'rock';
  /** The palette ('dry' scrub trees; 'red' or 'grey' rocks), none for a leafy tree or fir. */
  pal?: string;
  /** The chance a try sets one. */
  chance: number;
  /** The size (s, m): the least, and the random span added. */
  minS: number;
  moreS: number;
}

/** Where and how thick the scatter lies. */
export interface ScatterPlan {
  seed: number;
  /** m of road between two tries on each side. */
  everyM: number;
  /** m past the road's edge that stay bare, and the band beyond them. */
  edgeGapM: number;
  bandM: number;
  /** The distance past the gap is a random number to this power (above 1: crowded to the road). */
  nearBias: number;
  kinds: ScatterKind[];
}

/** A line of stones laid beside the road a stretch at a time. */
export interface WallPlan {
  seed: number;
  /** m of road between two walls, and how long each is. */
  everyM: number;
  longM: number;
  /** m past the road's edge the line lies, the gap between stones and their size (m). */
  offM: number;
  stepM: number;
  stoneS: number;
  pal: string;
  /** No wall where the road turns more than this (rad, over 40 m): a hairpin. */
  turnRad: number;
}

/** The crowds: one every everyM, alternating sides, offM past the road's edge. */
export interface CrowdPlan {
  everyM: number;
  offM: number;
  widthM: number;
  heightM: number;
  people: number;
}

/** Loose cactus: one try every everyM on each side, in a band past the road's edge. */
export interface CactusPlan {
  seed: number;
  everyM: number;
  chance: number;
  /** The share of the cactus that are tall (the rest are barrel cactus). */
  tallShare: number;
  fromM: number;
  bandM: number;
}

/**
 * Whether a point is clear of the road's edge and of the props already placed, a long prop (a
 * crowd, a board) by its length.
 * @param sub the road
 * @param spot the place, world m
 * @param gapM the least m past the road's edge
 * @param size the new prop's side, m
 * @param placed the props to keep clear of
 * @returns true when it is clear
 */
function isClear(sub: Subtrack, spot: [number, number], gapM: number, size: number,
  placed: Prop[]): boolean {
  const [x, y] = spot;
  if (querySubtrack(sub, x, y).dist - sub.width / 2 < gapM - 0.5) return false;
  return !placed.some((other) => Math.hypot(other.x - x, other.y - y)
    < (other.s ?? Math.max(other.w ?? 0, other.signW ?? 0, LONG_PROP_M)) / 2 + size / 2);
}

/**
 * The road point at or after a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns the point
 */
function pointAt(sub: Subtrack, dist: number) {
  return sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
}

/**
 * Trees and rocks both sides of the road by the plan.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props already placed
 * @param plan the plan
 * @returns the props
 */
export function scatterBeside(sub: Subtrack, endDist: number, avoid: Prop[], plan: ScatterPlan):
  Prop[] {
  const rand = lcg(plan.seed), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += plan.everyM) {
    const spot = pointAt(sub, dist);
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + plan.edgeGapM + rand() ** plan.nearBias
        * plan.bandM);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999), sizeRand = rand();
      const gap = querySubtrack(sub, x, y).dist - half;
      let from = 0;
      for (const kind of plan.kinds) {
        if (pick >= from && pick < from + kind.chance) {
          const size = kind.minS + sizeRand * kind.moreS;
          if (gap >= Math.max(plan.edgeGapM - 0.5, size / 2 + CANOPY_GAP_M)
            && isClear(sub, [x, y], plan.edgeGapM, size, [...avoid, ...out])) {
            out.push({ kind: kind.kind, x, y, s: size, pal: kind.pal, seed } as Prop);
          }
        }
        from += kind.chance;
      }
    }
  }
  return out;
}

/**
 * Dry-stone walls: a line of stones beside the road, a stretch at a time, none in a hairpin.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props already placed
 * @param plan the plan
 * @returns the stones
 */
export function wallsBeside(sub: Subtrack, endDist: number, avoid: Prop[], plan: WallPlan):
  Prop[] {
  const rand = lcg(plan.seed), out: Prop[] = [], half = sub.width / 2;
  for (let start = plan.everyM * 0.5; start < endDist - plan.longM; start += plan.everyM) {
    const side = rand() < 0.5 ? -1 : 1;
    if (turnOver(sub, start + plan.longM / 2) > plan.turnRad) continue;
    for (let dist = start; dist < start + plan.longM; dist += plan.stepM) {
      const spot = pointAt(sub, dist), off = side * (half + plan.offM);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (isClear(sub, [x, y], plan.offM - 1, plan.stoneS, [...avoid, ...out])) {
        out.push({ kind: 'rock', x, y, s: plan.stoneS, pal: plan.pal,
          seed: 1 + Math.floor(rand() * 99999) } as Prop);
      }
    }
  }
  return out;
}

/**
 * The crowds, on alternating sides.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param plan the plan
 * @returns the crowds
 */
export function crowdsBeside(sub: Subtrack, endDist: number, plan: CrowdPlan): Prop[] {
  const out: Prop[] = [], half = sub.width / 2;
  for (let dist = plan.everyM, count = 0; dist < endDist - plan.everyM; dist += plan.everyM,
    count++) {
    const spot = pointAt(sub, dist), off = (count % 2 ? 1 : -1) * (half + plan.offM);
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    // (the crowd's whole length must stand clear: a bend can bring the road round to its end)
    const reach = [-0.5, -0.25, 0, 0.25, 0.5].map((share) => querySubtrack(sub,
      x + Math.cos(spot.heading) * share * plan.widthM,
      y + Math.sin(spot.heading) * share * plan.widthM).dist);
    if (Math.min(...reach) < half + plan.offM - CROWD_SLACK_M) continue;
    out.push({ kind: 'crowd', x, y, rot: spot.heading, w: plan.widthM, h: plan.heightM,
      n: plan.people, seed: count + 11 } as Prop);
  }
  return out;
}

/**
 * Cactus, loose objects (a hit snaps them), both sides of the road.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props they keep clear of
 * @param plan the plan
 * @returns the cactus
 */
export function cactusBeside(sub: Subtrack, endDist: number, avoid: Prop[], plan: CactusPlan):
  Cone[] {
  const rand = lcg(plan.seed), out: Cone[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += plan.everyM) {
    const spot = pointAt(sub, dist);
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + plan.fromM + rand() * plan.bandM), tall = rand();
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off, rot = rand() * 6;
      if (pick < plan.chance && isClear(sub, [x, y], plan.fromM, 1.5, avoid)) {
        out.push({ kind: tall < plan.tallShare ? 'cactus' : 'barrelcactus', x, y, rot });
      }
    }
  }
  return out;
}
