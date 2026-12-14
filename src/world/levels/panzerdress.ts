// world/levels/panzerdress.ts - PANZERPLATTE'S DRESSING (world/levels/panzer.ts): the open
// military training range - grass, a few oak copses, the HINKELSTEINE (the grey standing stones
// that line the concrete-slab road: solid rocks, in rows on the outside of the bends and singly
// along the straights, never nearer than STONE_GAP_M to the road's edge). Seeded, the same every
// build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Prop, Subtrack } from '../types.ts';

// hinkelsteine: m past the road's edge (a stone nearer tears a wheel off), a stone's size (s, m),
// m between two stones of a row, m between two single stones on a straight
const STONE_GAP_M = 1.6, STONE_MIN_S = 1.1, STONE_MORE_S = 0.5, ROW_STEP_M = 2.6;
const SINGLE_EVERY_M = 70;
// a bend: the road turns more than BEND_RAD over BEND_SPAN_M; its outside gets a row from
// BEND_LEAD_M before the bend's middle to as far after
const BEND_RAD = 0.35, BEND_SPAN_M = 30, BEND_LEAD_M = 14;
// oak copses: m along between two tries each side, the chance, the band past the edge (the first
// COPSE_GAP_M bare), a tree's size (s, m)
const COPSE_EVERY_M = 16, COPSE_CHANCE = 0.12, COPSE_GAP_M = 8, COPSE_BAND_M = 40;
const OAK_MIN_S = 4, OAK_MORE_S = 2.6;

/**
 * The road's signed turn over BEND_SPAN_M centred on a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns rad (positive turning toward +normal)
 */
function turnAt(sub: Subtrack, dist: number): number {
  const before = sub.pts.find((point) => point.dist >= dist - BEND_SPAN_M / 2);
  const after = sub.pts.find((point) => point.dist >= dist + BEND_SPAN_M / 2);
  if (!before || !after) return 0;
  return Math.atan2(Math.sin(after.heading - before.heading),
    Math.cos(after.heading - before.heading));
}

/**
 * The hinkelsteine and the oak copses.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function rangeOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]): Prop[] {
  const rand = lcg(0x9a21), out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  const taken = (x: number, y: number, size: number) => [...avoid, ...out].some((other) =>
    Math.hypot(other.x - x, other.y - y) < (other.signW ?? other.s ?? other.w ?? 4) / 2
      + size / 2);
  const putStone = (dist: number, side: number) => {
    const spot = pointAt(dist), size = STONE_MIN_S + rand() * STONE_MORE_S;
    const off = side * (half + STONE_GAP_M + size / 2);
    const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
    if (querySubtrack(sub, x, y).dist - half < STONE_GAP_M - 0.3 || taken(x, y, size)) return;
    out.push({ kind: 'rock', x, y, s: size, pal: 'grey',
      seed: 1 + Math.floor(rand() * 99999) } as Prop);
  };
  let nextSingle = SINGLE_EVERY_M, rowEnd = 0;
  for (let dist = 20; dist < endDist - 20; dist += ROW_STEP_M) {
    const turn = turnAt(sub, dist);
    if (Math.abs(turn) > BEND_RAD && dist > rowEnd) rowEnd = dist + BEND_LEAD_M;
    if (dist < rowEnd) {
      // (the outside of the bend: the side the road turns away from)
      putStone(dist, turn > 0 ? -1 : 1);
    } else if (dist >= nextSingle) {
      putStone(dist, rand() < 0.5 ? -1 : 1);
      nextSingle = dist + SINGLE_EVERY_M * (0.6 + rand() * 0.8);
    }
  }
  for (let dist = 0; dist < endDist; dist += COPSE_EVERY_M) {
    const spot = pointAt(dist);
    for (const side of [-1, 1]) {
      const off = side * (half + COPSE_GAP_M + rand() * COPSE_BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999), size = OAK_MIN_S + rand() * OAK_MORE_S;
      if (rand() >= COPSE_CHANCE) continue;
      if (querySubtrack(sub, x, y).dist - half < COPSE_GAP_M - 0.5 || taken(x, y, size)) continue;
      out.push({ kind: 'tree', x, y, s: size, seed });
    }
  }
  return out;
}
