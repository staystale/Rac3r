// world/levels/whaangadress.ts - WHAANGA COAST'S DRESSING (world/levels/whaanga.ts): the sea on one
// side (the game's own scenery water, laid in pieces along the shore the trace read from the
// map), farmland on the other - shelterbelts of leafy trees, a few pines, boulders on the shore
// side, the crowds on the banks. Seeded, the same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import { WHAANGA_SHORE } from './venues/whaanga.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Cover, Point, Prop, Subtrack } from '../types.ts';

// the sea: slices SEA_SLICE_M wide, SEA_DEPTH_M out from the shore, SEA_SEAM_M wider than their
// step so they meet; the road is probed SEA_PROBE_M either side of the shore to find the sea's
// side; no water within SEA_CLEAR_M of the road
const SEA_SLICE_M = 6, SEA_DEPTH_M = 60, SEA_SEAM_M = 1, SEA_PROBE_M = 10, SEA_CLEAR_M = 14;
// m along between two tries each side; the band past the road's edge (the first EDGE_GAP_M bare)
const EVERY_M = 6, EDGE_GAP_M = 5, BAND_M = 40;
// the shelterbelts on the land side: the chance of a tree in one and between them (a belt every
// BELT_EVERY_M along the road, BELT_SHARE of it wide), the shore side's chance of a tree, a boulder
const BELT_EVERY_M = 170, BELT_SHARE = 0.4, BELT_CHANCE = 0.8, FIELD_CHANCE = 0.03;
const SHORE_TREE_CHANCE = 0.05, SHORE_ROCK_CHANCE = 0.12;
const TREE_MIN_S = 3.4, TREE_MORE_S = 3, ROCK_MIN_S = 1.4, ROCK_MORE_S = 2.2;
// m: a tree's canopy (half its size) must end this far from the road's edge
const CANOPY_GAP_M = 2.5;
// bank crowds: one every CROWD_EVERY_M, alternating sides, CROWD_OFF_M past the road's edge; size
const CROWD_EVERY_M = 360, CROWD_OFF_M = 9, CROWD_W_M = 14, CROWD_H_M = 4;

/**
 * The sea: scenery water laid in slices across the shore's overall direction (the pieces lie
 * side by side, so no wedge opens between them), each from where the shore crosses it out to
 * SEA_DEPTH_M on the side away from the road.
 * @param sub the road
 * @returns the water covers
 */
export function seaOf(sub: Subtrack): Cover[] {
  const [firstX, firstY] = WHAANGA_SHORE[0];
  const [lastX, lastY] = WHAANGA_SHORE[WHAANGA_SHORE.length - 1];
  const axis = Math.atan2(lastY - firstY, lastX - firstX);
  const cosA = Math.cos(axis), sinA = Math.sin(axis);
  // (the shore in the axis's frame: u along it, v across it)
  const local = WHAANGA_SHORE.map(([x, y]): Point => [x * cosA + y * sinA, -x * sinA + y * cosA]);
  const toWorld = (along: number, across: number): Point =>
    [along * cosA - across * sinA, along * sinA + across * cosA];
  const covers: Cover[] = [];
  for (let along = local[0][0] + SEA_SLICE_M / 2; along < local[local.length - 1][0];
    along += SEA_SLICE_M) {
    const across = shoreAcross(local, along);
    if (across === null) continue;
    // (the sea is the shore's side away from the road)
    const side = querySubtrack(sub, ...toWorld(along, across - SEA_PROBE_M)).dist
      > querySubtrack(sub, ...toWorld(along, across + SEA_PROBE_M)).dist ? -1 : 1;
    const [x, y] = toWorld(along, across + side * SEA_DEPTH_M / 2);
    if (querySubtrack(sub, x, y).dist - SEA_DEPTH_M / 2 < SEA_CLEAR_M) continue;
    covers.push({ x, y, w: SEA_SLICE_M + SEA_SEAM_M, h: SEA_DEPTH_M, cover: 'wet', water: true,
      shape: 'rect', rot: axis });
  }
  return covers;
}

/**
 * Where the shore crosses a slice line.
 * @param local the shore in the slice axis's frame
 * @param along the slice's place along the axis, m
 * @returns the crossing across the axis, m, or null where the shore does not reach it
 */
function shoreAcross(local: Point[], along: number): number | null {
  for (let index = 1; index < local.length; index++) {
    const [fromU, fromV] = local[index - 1], [toU, toV] = local[index];
    if ((fromU - along) * (toU - along) <= 0 && fromU !== toU) {
      return fromV + (toV - fromV) * (along - fromU) / (toU - fromU);
    }
  }
  return null;
}

/**
 * The side of the road (+1 along its normal, -1 against it) the sea lies on at a road point.
 * @param spot the road point
 * @returns the sign
 */
function seaSide(spot: { x: number; y: number; nx: number; ny: number }): number {
  let near: Point = WHAANGA_SHORE[0], best = Infinity;
  for (const point of WHAANGA_SHORE) {
    const gap = Math.hypot(point[0] - spot.x, point[1] - spot.y);
    if (gap < best) [near, best] = [point, gap];
  }
  return (near[0] - spot.x) * spot.nx + (near[1] - spot.y) * spot.ny > 0 ? 1 : -1;
}

/**
 * The farmland's shelterbelts, the shore's boulders and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function coastOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]): Prop[] {
  const rand = lcg(0x3a1a), out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  const taken = (x: number, y: number, size: number) => [...avoid, ...out].some((other) =>
    Math.hypot(other.x - x, other.y - y) < (other.signW ?? other.s ?? other.w ?? 4) / 2
      + size / 2);
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = pointAt(dist), sea = seaSide(spot);
    const inBelt = (dist / BELT_EVERY_M) % 1 < BELT_SHARE;
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + EDGE_GAP_M + rand() * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999), size = TREE_MIN_S + rand() * TREE_MORE_S;
      const gap = querySubtrack(sub, x, y).dist - half;
      if (gap < EDGE_GAP_M - 0.5 || taken(x, y, size)) continue;
      const treeChance = side === sea ? SHORE_TREE_CHANCE : inBelt ? BELT_CHANCE : FIELD_CHANCE;
      if (pick < treeChance && gap >= size / 2 + CANOPY_GAP_M) {
        out.push({ kind: 'tree', x, y, s: size, seed });
      } else if (side === sea && pick > 1 - SHORE_ROCK_CHANCE) {
        out.push({ kind: 'rock', x, y, s: ROCK_MIN_S + rand() * ROCK_MORE_S, pal: 'grey',
          seed } as Prop);
      }
    }
  }
  return [...out, ...crowdsOf(sub, endDist)];
}

/**
 * The crowds on the banks, one every CROWD_EVERY_M.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the crowds
 */
function crowdsOf(sub: Subtrack, endDist: number): Prop[] {
  const out: Prop[] = [], half = sub.width / 2;
  for (let dist = CROWD_EVERY_M, count = 0; dist < endDist - CROWD_EVERY_M;
    dist += CROWD_EVERY_M, count++) {
    const spot = sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
    const off = (count % 2 ? 1 : -1) * (half + CROWD_OFF_M);
    out.push({ kind: 'crowd', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off,
      rot: spot.heading, w: CROWD_W_M, h: CROWD_H_M, n: 18, seed: count + 21 } as Prop);
  }
  return out;
}
