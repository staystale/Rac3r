// world/levels/shelsleydress.ts - SHELSLEY SQUALLS' VALLEY (world/levels/shelsley.ts): the wooded
// valley the hill climbs through - trees both sides (solid: a tree stops a car), thinning out
// from the road's edge; straw bales along the outside of each corner (loose: a car shoves them);
// spectators on the banks at the S. Seeded: the same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Cone, Prop, Subtrack } from '../types.ts';

// m along the road between two tries at a tree each side; the band past the road's edge they
// stand in (nearest, then how much further); the chance a try places one, near and far; a tree's
// size (s, m): the least and the most more
const TREES_EVERY_M = 5, TREES_FROM_M = 5, TREES_BAND_M = 45, TREES_NEAR_CHANCE = 0.55,
  TREES_FAR_CHANCE = 0.85, TREES_MIN_S = 4, TREES_MORE_S = 4;
// the rows of trees tried at each step each side (deeper into the wood)
const TREE_ROWS = 4;
// a corner: the road turning past CORNER_DEG over CORNER_SPAN_M; its bales every BALE_EVERY_M, m
// past its outside edge
const CORNER_DEG = 25, CORNER_SPAN_M = 30, BALE_EVERY_M = 3.5, BALE_OUT_M = 1.6;
// the spectators at the S: m along the road, side (+1 the left), m past the edge, m long
const CROWDS: [number, number, number, number][] = [[520, 1, 12, 10], [600, -1, 12, 9]];

/**
 * How wooded a hill climb's country is (the climbs after Shelsley: Gurston Down's open downland,
 * Harewood's hillside, Loton's parkland). Left out, Shelsley's own valley.
 */
export interface ClimbWoods {
  // the share of the valley's trees kept (1: Shelsley's; 0.1: a tree here and there)
  density: number;
  // the woods across the rest of the map (off: open country out to the map's edge)
  farWoods: boolean;
}

/** The valley: Shelsley's, Prescot's. */
export const VALLEY_WOODS: ClimbWoods = { density: 1, farWoods: true };

/** The road's point at a road distance (its nearest point at or past it). */
function pointAtDist(sub: Subtrack, dist: number) {
  const pts = sub.pts;
  let low = 0, high = pts.length - 1;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (pts[mid].dist < dist) low = mid + 1; else high = mid;
  }
  return pts[low];
}

/** Whether a spot is clear of every part of the road by `gap` m past its edge. */
const offRoad = (sub: Subtrack, x: number, y: number, gap: number) =>
  querySubtrack(sub, x, y).dist > sub.width / 2 + gap;

/**
 * The valley's trees, both sides of the course, thinning away from the road.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param fromDist the road distance they start at, m (?shelsleywoods: the run-up's own)
 * @param seed their random stream's seed
 * @param woods how wooded (the valley's own when left out)
 * @returns the tree props
 */
export function shelsleyTrees(sub: Subtrack, endDist: number, fromDist = 0,
  seed = 0x5e15, woods: ClimbWoods = VALLEY_WOODS): Prop[] {
  const rand = lcg(seed), out: Prop[] = [], half = sub.width / 2;
  for (let dist = fromDist; dist < endDist; dist += TREES_EVERY_M) {
    const spot = pointAtDist(sub, dist);
    for (const side of [-1, 1]) for (let row = 0; row < TREE_ROWS; row++) {
      const share = (row + rand()) / TREE_ROWS;
      const chance = TREES_NEAR_CHANCE + (TREES_FAR_CHANCE - TREES_NEAR_CHANCE) * share;
      if (rand() >= chance * woods.density) continue;
      const off = side * (half + TREES_FROM_M + share * TREES_BAND_M);
      const along = (rand() - 0.5) * TREES_EVERY_M;
      const x = spot.x + spot.nx * off + spot.dirX * along;
      const y = spot.y + spot.ny * off + spot.dirY * along;
      if (!offRoad(sub, x, y, TREES_FROM_M - 0.5)) continue;
      const size = TREES_MIN_S + rand() * TREES_MORE_S;
      out.push({ kind: 'tree', x, y, s: size, seed: 1 + Math.floor(rand() * 9999) });
    }
  }
  return out;
}

/**
 * The bales along the outside of each corner, and the spectators at the S.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param spots the spectators' places: m along the road, side (+1 the left), m past the edge, m
 *   long (Shelsley's at its S)
 * @returns the bales (loose objects) and the spectators (props)
 */
export function shelsleyEdges(sub: Subtrack, endDist: number,
  spots: [number, number, number, number][] = CROWDS): { bales: Cone[]; crowds: Prop[] } {
  const bales: Cone[] = [], half = sub.width / 2;
  const headingAt = (dist: number) => {
    const spot = pointAtDist(sub, dist);
    return Math.atan2(spot.dirY, spot.dirX);
  };
  for (let dist = CORNER_SPAN_M; dist < endDist - CORNER_SPAN_M; dist += BALE_EVERY_M) {
    const turn = Math.atan2(Math.sin(headingAt(dist + CORNER_SPAN_M / 2)
      - headingAt(dist - CORNER_SPAN_M / 2)), Math.cos(headingAt(dist + CORNER_SPAN_M / 2)
      - headingAt(dist - CORNER_SPAN_M / 2)));
    if (Math.abs(turn) < CORNER_DEG * Math.PI / 180) continue;
    // (the outside: away from the way it turns - the inside is the normal's side for a turn > 0,
    // as world/levels/spikesdress.ts spikeRocks)
    const side = turn > 0 ? -1 : 1, spot = pointAtDist(sub, dist);
    const off = side * (half + BALE_OUT_M);
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    if (offRoad(sub, x, y, 0.8)) bales.push({ x, y, kind: 'bale',
      rot: Math.atan2(spot.dirY, spot.dirX) });
  }
  const crowds = spots.map(([dist, side, out, len]): Prop => {
    const spot = pointAtDist(sub, dist), off = side * (half + out);
    return { kind: 'crowd', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off, len,
      rot: Math.atan2(spot.dirY, spot.dirX), seed: dist };
  }).filter((crowd) => offRoad(sub, crowd.x, crowd.y, 6));
  return { bales, crowds };
}

// (?shelsleywoods) m between the far woods' trees (a jittered grid); the share of grid spots
// that get one
const FAR_EVERY_M = 10, FAR_CHANCE = 0.9;

/**
 * The woods across the rest of the map (?shelsleywoods): past the valley's band (TREES_FROM_M +
 * TREES_BAND_M off the road's edge) out to the map's edge, a tree near each FAR_EVERY_M grid
 * spot, jittered; the same kinds and sizes as the band's, its own random stream.
 * @param sub the road
 * @param bounds the map's box, m
 * @param woods how wooded (the valley's own when left out)
 * @returns the trees
 */
export function shelsleyFarWoods(sub: Subtrack,
  bounds: { x0: number; x1: number; y0: number; y1: number }, woods = VALLEY_WOODS): Prop[] {
  if (!woods.farWoods) return [];
  const rand = lcg(0xf0e5), out: Prop[] = [];
  const nearest = sub.width / 2 + TREES_FROM_M + TREES_BAND_M;
  for (let gridX = bounds.x0 + FAR_EVERY_M / 2; gridX < bounds.x1; gridX += FAR_EVERY_M) {
    for (let gridY = bounds.y0 + FAR_EVERY_M / 2; gridY < bounds.y1; gridY += FAR_EVERY_M) {
      const x = gridX + (rand() - 0.5) * FAR_EVERY_M, y = gridY + (rand() - 0.5) * FAR_EVERY_M;
      const size = TREES_MIN_S + rand() * TREES_MORE_S, seed = 1 + Math.floor(rand() * 9999);
      if (rand() >= FAR_CHANCE || !(querySubtrack(sub, x, y).dist > nearest)) continue;
      out.push({ kind: 'tree', x, y, s: size, seed });
    }
  }
  return out;
}
