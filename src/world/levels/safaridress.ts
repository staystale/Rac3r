// world/levels/safaridress.ts - SAFARI'S DRESSING (world/levels/safari.ts): the open Kenyan
// savannah beside a wide red-earth road: flat-topped acacias, sparse (the plain is open), a few
// granite boulders (solid, off the road's edge), termite mounds and small stones (small rocks: the
// loose stones), and the water splashes across the road (scenery water: puddles.ts). Seeded, the
// same every build, never on the road.
import { FIX } from '../../core/fixes.ts';
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Cover, Prop, Subtrack } from '../types.ts';

// m along between two tries each side; the chances a try puts an acacia / a boulder / a mound
// or stone; the band past the road's edge (the first EDGE_GAP_M bare); sizes (s, m)
const EVERY_M = 11, ACACIA_CHANCE = 0.22, BOULDER_CHANCE = 0.05, MOUND_CHANCE = 0.2;
const EDGE_GAP_M = 5, BAND_M = 55, ACACIA_MIN_S = 4, ACACIA_MORE_S = 3, BOULDER_MIN_S = 1.8,
  BOULDER_MORE_S = 2, MOUND_MIN_S = 0.5, MOUND_MORE_S = 0.9;

// a corner (a turn past CORNER_RAD over 30 m of road) keeps the savannah CORNER_GAP_M off its road
const CORNER_RAD = 0.35, CORNER_GAP_M = 16, TURN_SPAN_M = 30;

/**
 * The road's turn over TURN_SPAN_M centred on a road distance.
 * @param sub the road
 * @param dist road distance, m
 * @returns rad, unsigned
 */
function turnAt(sub: Subtrack, dist: number): number {
  const before = sub.pts.find((point) => point.dist >= dist - TURN_SPAN_M / 2);
  const after = sub.pts.find((point) => point.dist >= dist + TURN_SPAN_M / 2);
  if (!before || !after) return 0;
  return Math.abs(Math.atan2(Math.sin(after.heading - before.heading),
    Math.cos(after.heading - before.heading)));
}

/**
 * Acacias, a few boulders and the termite mounds and stones both sides of the road.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param avoid props already placed (the stage dressing): nothing stands on them or on another
 * @returns the props
 */
export function savannahOf(sub: Subtrack, endDist: number, avoid: Prop[]): Prop[] {
  const rand = lcg(0x5afa), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = sub.pts.find((point) => point.dist >= dist);
    if (!spot) break;
    // (round a corner the dressing stands there and a car runs wide: the savannah keeps off)
    const gapAt = turnAt(sub, dist) > CORNER_RAD ? CORNER_GAP_M : EDGE_GAP_M;
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + gapAt + rand() * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      if (querySubtrack(sub, x, y).dist - half < gapAt - 0.5) continue;
      const size = 6;
      const crowded = (other: Prop) => Math.hypot(other.x - x, other.y - y)
        < ((other.s || other.w || 1) + size) * 0.5;
      if (avoid.some(crowded) || out.some(crowded)) continue;
      if (pick < ACACIA_CHANCE) {
        out.push({ kind: 'tree', x, y, s: ACACIA_MIN_S + rand() * ACACIA_MORE_S,
          seed: 1 + Math.floor(rand() * 99999) });
      } else if (pick < ACACIA_CHANCE + BOULDER_CHANCE) {
        out.push({ kind: 'rock', x, y, s: BOULDER_MIN_S + rand() * BOULDER_MORE_S, pal: 'red',
          seed: 1 + Math.floor(rand() * 99999) } as Prop);
      } else if (pick < ACACIA_CHANCE + BOULDER_CHANCE + MOUND_CHANCE) {
        out.push({ kind: 'rock', x, y, s: MOUND_MIN_S + rand() * MOUND_MORE_S, pal: 'red',
          seed: 1 + Math.floor(rand() * 99999) } as Prop);
      }
    }
  }
  return out;
}

// the splashes: where along the course (share of its length), how long a pool is along the road and
// how far it reaches across (m beyond the road's width each side)
const SPLASH_AT = [0.38, 0.72], SPLASH_LONG_M = 16, SPLASH_BEYOND_M = 6;
// the ford band: m along the road, and m it runs on past the road's edge each side
const FORD_LONG_M = 10, FORD_BEYOND_M = 16;

/**
 * The water splashes across the road (scenery water: it stays in any weather).
 * @param sub the road
 * @param finish the course's end, road m
 * @returns the covers
 */
export function splashesOf(sub: Subtrack, finish: number): Cover[] {
  return SPLASH_AT.map((share) => {
    const spot = sub.pts.find((point) => point.dist >= finish * share)!;
    // (?safariford: a band across the road, running off into the scrub both sides)
    if (FIX.safariford) {
      return { x: spot.x, y: spot.y, w: FORD_LONG_M, h: sub.width + 2 * FORD_BEYOND_M,
        cover: 'wet', water: true, shape: 'rect', rot: spot.heading } as Cover;
    }
    return { x: spot.x, y: spot.y, w: SPLASH_LONG_M, h: sub.width + 2 * SPLASH_BEYOND_M,
      cover: 'wet', water: true, shape: 'ellipse', rot: spot.heading } as Cover;
  });
}
