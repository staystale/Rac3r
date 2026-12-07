// world/levels/sardiniadress.ts - SARDINIA'S DRESSING (world/levels/sardinia.ts): the rocky
// Sardinian scrub beside a narrow rough gravel road: granite boulders (solid, kept off the road's
// edge), cork-oak scrub (small trees). Seeded, the same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Prop, Subtrack } from '../types.ts';

// m along between two tries each side; the chance a try puts a boulder / a scrub tree; the band
// past the road's edge (the first EDGE_GAP_M bare); sizes (s, m)
const EVERY_M = 9, BOULDER_CHANCE = 0.22, TREE_CHANCE = 0.4, EDGE_GAP_M = 5, BAND_M = 26;
const BOULDER_MIN_S = 1.6, BOULDER_MORE_S = 2.2, TREE_MIN_S = 2.4, TREE_MORE_S = 1.8;

/**
 * Boulders and scrub trees both sides of the road, each at least EDGE_GAP_M past the road's edge
 * (a heavy rock close to a narrow road is unfair).
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @returns the props
 */
export function scrubOf(sub: Subtrack, endDist: number): Prop[] {
  const rand = lcg(0x5a2d), out: Prop[] = [], half = sub.width / 2;
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = sub.pts.find((point) => point.dist >= dist);
    if (!spot) break;
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + EDGE_GAP_M + rand() * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const gap = querySubtrack(sub, x, y).dist - half;
      if (gap < EDGE_GAP_M - 0.5) continue;
      if (pick < BOULDER_CHANCE) {
        out.push({ kind: 'rock', x, y, s: BOULDER_MIN_S + rand() * BOULDER_MORE_S, pal: 'grey',
          seed: 1 + Math.floor(rand() * 99999) } as Prop);
      } else if (pick < BOULDER_CHANCE + TREE_CHANCE) {
        out.push({ kind: 'tree', x, y, s: TREE_MIN_S + rand() * TREE_MORE_S,
          seed: 1 + Math.floor(rand() * 99999) });
      }
    }
  }
  return out;
}
