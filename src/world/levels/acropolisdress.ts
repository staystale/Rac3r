// world/levels/acropolisdress.ts - ACROPOLIS' DRESSING (world/levels/acropolis.ts): the dry Greek
// hillside beside a rough rocky gravel road: olive trees (small, grey-green: scrub trees), grey
// limestone boulders (solid, kept off the road's edge), loose small stones, and dry-stone walls -
// a line of stones laid along the road a few metres off it on one side for a stretch. Seeded, the
// same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';
import { STACK_RADIUS_M } from "../../core/tyresize.ts";

// m along between two tries each side; the chances a try puts an olive tree / a boulder / a loose
// stone; the band past the road's edge (the first EDGE_GAP_M bare); sizes (s, m)
const EVERY_M = 10, OLIVE_CHANCE = 0.2, BOULDER_CHANCE = 0.09, STONE_CHANCE = 0.2;
const EDGE_GAP_M = 5, BAND_M = 38, OLIVE_MIN_S = 3, OLIVE_MORE_S = 2.2;
const BOULDER_MIN_S = 1.8, BOULDER_MORE_S = 2, STONE_MIN_S = 0.5, STONE_MORE_S = 0.6;
// a wall: a stone each WALL_STEP_M along, WALL_OFF_M past the road's edge, for WALL_LONG_M, one
// stretch in WALL_EVERY_M; its stones (m)
const WALL_STEP_M = 1.5, WALL_OFF_M = 7, WALL_LONG_M = 55, WALL_EVERY_M = 300, WALL_S = 1.5;
// a wall is not laid where the road turns more than WALL_TURN_RAD over WALL_TURN_SPAN_M (a blind
// bend: a wall inside it would stand unseen across the hairpin); a prop with no size (a crowd, a
// board) is taken as DRESS_REACH_M across; a loose object keeps CLEAR_M past a prop's edge
const WALL_TURN_RAD = 0.5, WALL_TURN_SPAN_M = 40, DRESS_REACH_M = 6, CLEAR_M = 0.4;
// loose objects' discs (m), as the audit takes them: two closer than OVERLAP_K of both radii go
const DISC_M: Record<string, number> = { bale: 0.8, tyrestack: STACK_RADIUS_M, cone: 0.2 };
const OVERLAP_K = 0.95;

/**
 * Whether a point is clear of the road's edge and of the props already placed.
 * @param sub the road
 * @param x world x, m
 * @param y world y, m
 * @param gap the least m past the road's edge
 * @param size the prop's side, m
 * @param placed the props to keep clear of
 * @returns true when it is clear
 */
function isClear(sub: Subtrack, x: number, y: number, gap: number, size: number,
  placed: Prop[]): boolean {
  if (querySubtrack(sub, x, y).dist - sub.width / 2 < gap - 0.5) return false;
  return !placed.some((other) => Math.hypot(other.x - x, other.y - y)
    < (other.s ? other.s / 2 : DRESS_REACH_M) + size / 2);
}

/**
 * The road's turn over a span centred on a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns rad, unsigned
 */
export function turnOver(sub: Subtrack, dist: number): number {
  const before = sub.pts.find((point) => point.dist >= dist - WALL_TURN_SPAN_M / 2);
  const after = sub.pts.find((point) => point.dist >= dist + WALL_TURN_SPAN_M / 2);
  if (!before || !after) return 0;
  return Math.abs(Math.atan2(Math.sin(after.heading - before.heading),
    Math.cos(after.heading - before.heading)));
}

// the stage dressing's props that may not stand on the road: how far past its edge each keeps (m)
const OFF_ROAD_M: Record<string, number> = { chevron: 0.3, flag: 0.3, marshal: 1.5, crowd: 7,
  block: 3.5 };
// how far each dressing prop reaches (m) and who keeps the place when two overlap (higher rank)
const REACH_M: Record<string, number> = { crowd: 5, block: 3.5, board: 3, marshal: 1, flag: 0.5,
  chevron: 0.5 };
const RANK: Record<string, number> = { crowd: 3, block: 3, board: 3, marshal: 2, flag: 1,
  chevron: 1 };

/**
 * The stage dressing's props without the ones standing on the road (a crowd or a block in the
 * hairpin's driving line).
 * @param sub the road
 * @param props the stage dressing's props
 * @returns the props kept
 */
export function propsOffRoad(sub: Subtrack, props: Prop[]): Prop[] {
  const half = sub.width / 2;
  return props.filter((prop) => querySubtrack(sub, prop.x, prop.y).dist
    >= half + (OFF_ROAD_M[prop.kind] ?? 0));
}

/**
 * The props with no two overlapping: where two meet the one of lower rank (a rock under a crowd,
 * a flag in a board) is dropped.
 * @param props the props
 * @returns the props kept
 */
export function withoutOverlaps(props: Prop[]): Prop[] {
  const reach = (prop: Prop) => REACH_M[prop.kind] ?? (prop.s || 1) / 2;
  const rank = (prop: Prop) => RANK[prop.kind] ?? 0;
  return props.filter((prop) => !props.some((other) => other !== prop
    && rank(other) > rank(prop)
    && Math.hypot(other.x - prop.x, other.y - prop.y) < reach(other) + reach(prop)));
}

/**
 * The corner dressing without what stands on the road or inside a prop (a tyre wall across the
 * driving line, a bale in a crowd).
 * @param sub the road
 * @param cones the stage dressing's loose objects
 * @param props the level's props
 * @returns the cones kept
 */
export function conesOffRoad(sub: Subtrack, cones: Cone[], props: Prop[]): Cone[] {
  const half = sub.width / 2, kept: Cone[] = [];
  for (const cone of cones) {
    if (querySubtrack(sub, cone.x, cone.y).dist < half) continue;
    if (props.some((prop) => prop.kind !== 'tree' && Math.hypot(prop.x - cone.x, prop.y - cone.y)
      < (prop.s ? prop.s / 2 : DRESS_REACH_M) + CLEAR_M)) continue;
    const disc = DISC_M[cone.kind || 'cone'] ?? 0;
    if (disc && kept.some((other) => Math.hypot(other.x - cone.x, other.y - cone.y)
      < (disc + (DISC_M[other.kind || 'cone'] ?? 0)) * OVERLAP_K)) continue;
    kept.push(cone);
  }
  return kept;
}

/**
 * Olive trees, boulders and loose stones both sides of the road.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function hillsideOf(sub: Subtrack, endDist: number, avoid: Prop[]): Prop[] {
  const rand = lcg(0xac20), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = sub.pts.find((point) => point.dist >= dist);
    if (!spot) break;
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + EDGE_GAP_M + rand() * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999);
      let prop: Prop | null = null;
      if (pick < OLIVE_CHANCE) {
        prop = { kind: 'tree', x, y, s: OLIVE_MIN_S + rand() * OLIVE_MORE_S, pal: 'dry', seed };
      } else if (pick < OLIVE_CHANCE + BOULDER_CHANCE) {
        prop = { kind: 'rock', x, y, s: BOULDER_MIN_S + rand() * BOULDER_MORE_S, pal: 'grey',
          seed } as Prop;
      } else if (pick < OLIVE_CHANCE + BOULDER_CHANCE + STONE_CHANCE) {
        prop = { kind: 'rock', x, y, s: STONE_MIN_S + rand() * STONE_MORE_S, pal: 'grey',
          seed } as Prop;
      }
      if (prop && isClear(sub, x, y, EDGE_GAP_M, prop.s || 1, [...avoid, ...out])) out.push(prop);
    }
  }
  return out;
}

/**
 * Dry-stone walls: a line of stones along the road, off its edge, a stretch at a time.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props already placed
 * @returns the stones
 */
export function stoneWallsOf(sub: Subtrack, endDist: number, avoid: Prop[]): Prop[] {
  const rand = lcg(0x3a11), out: Prop[] = [], half = sub.width / 2;
  for (let start = WALL_EVERY_M * 0.5; start < endDist - WALL_LONG_M; start += WALL_EVERY_M) {
    const side = rand() < 0.5 ? -1 : 1;
    if (turnOver(sub, start + WALL_LONG_M / 2) > WALL_TURN_RAD) continue;
    for (let dist = start; dist < start + WALL_LONG_M; dist += WALL_STEP_M) {
      const spot = sub.pts.find((point) => point.dist >= dist);
      if (!spot) break;
      const off = side * (half + WALL_OFF_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (isClear(sub, x, y, WALL_OFF_M - 1, WALL_S, [...avoid, ...out])) {
        out.push({ kind: 'rock', x, y, s: WALL_S, pal: 'grey',
          seed: 1 + Math.floor(rand() * 99999) } as Prop);
      }
    }
  }
  return out;
}
