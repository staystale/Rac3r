// world/levels/condordress.ts - EL CONDOR'S DRESSING (world/levels/condor.ts): the high rocky
// mountain of the Altas Cumbres - grey granite boulders and outcrops on the slopes, a few scrub
// trees (the plateau's dry shrubs), and the crowds, who stand on knolls of rock above the road
// (each a crowd with boulders piled behind it). Seeded, the same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Prop, Subtrack } from '../types.ts';

// m along between two tries each side; the chances a try sets a boulder / a scrub tree; the band
// past the road's edge (the first EDGE_GAP_M bare); sizes (s, m)
const EVERY_M = 6, ROCK_CHANCE = 0.34, SCRUB_CHANCE = 0.1, EDGE_GAP_M = 5, BAND_M = 45;
// the band is crowded toward the road: the distance past the edge is a random number to this power
const NEAR_BIAS = 1.7;
const ROCK_MIN_S = 1.8, ROCK_MORE_S = 3.4, SCRUB_MIN_S = 2.4, SCRUB_MORE_S = 1.6;
// m: a boulder's own radius keeps this much more clear of the road's edge
const ROCK_GAP_M = 2;
// the crowds on the rocks: one every CROWD_EVERY_M, alternating sides, CROWD_OFF_M past the road's
// edge; the crowd's size (m); the boulders piled behind it: how many, how far back (m), their size
const CROWD_EVERY_M = 330, CROWD_OFF_M = 10, CROWD_W_M = 14, CROWD_H_M = 4;
const KNOLL_ROCKS = 4, KNOLL_BACK_M = 5, KNOLL_SPREAD_M = 5, KNOLL_MIN_S = 3.4, KNOLL_MORE_S = 2;

/**
 * The boulders, the scrub and the crowds on their knolls of rock.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (none here)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function mountainOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const rand = lcg(0xc0d0), out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  const taken = (x: number, y: number, size: number) => [...avoid, ...out].some((other) =>
    Math.hypot(other.x - x, other.y - y) < (other.signW ?? other.s ?? other.w ?? 4) / 2
      + size / 2);
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = pointAt(dist);
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + EDGE_GAP_M + rand() ** NEAR_BIAS * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999), size = ROCK_MIN_S + rand() * ROCK_MORE_S;
      const gap = querySubtrack(sub, x, y).dist - half;
      if (gap < EDGE_GAP_M - 0.5) continue;
      if (pick < ROCK_CHANCE && gap >= size / 2 + ROCK_GAP_M && !taken(x, y, size)) {
        out.push({ kind: 'rock', x, y, s: size, pal: 'grey', seed } as Prop);
      } else if (pick > 1 - SCRUB_CHANCE) {
        const scrub = SCRUB_MIN_S + rand() * SCRUB_MORE_S;
        if (gap >= scrub / 2 + ROCK_GAP_M && !taken(x, y, scrub)) {
          out.push({ kind: 'tree', x, y, s: scrub, pal: 'dry', seed });
        }
      }
    }
  }
  return [...out, ...knollsOf(sub, endDist, taken, rand)];
}

/**
 * The crowds, each on a knoll: a crowd CROWD_OFF_M past the road's edge with boulders piled behind
 * it (the side away from the road).
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param taken true where a prop of that size would overlap one placed
 * @param rand the seeded random
 * @returns the crowds and their boulders
 */
function knollsOf(sub: Subtrack, endDist: number, taken: (x: number, y: number, size: number)
  => boolean, rand: () => number): Prop[] {
  const out: Prop[] = [], half = sub.width / 2;
  for (let dist = CROWD_EVERY_M, count = 0; dist < endDist - CROWD_EVERY_M;
    dist += CROWD_EVERY_M, count++) {
    const spot = sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
    const side = count % 2 ? 1 : -1;
    const place = (outM: number, alongM: number): [number, number] => [
      spot.x + spot.nx * side * (half + outM) + Math.cos(spot.heading) * alongM,
      spot.y + spot.ny * side * (half + outM) + Math.sin(spot.heading) * alongM];
    const [crowdX, crowdY] = place(CROWD_OFF_M, 0);
    out.push({ kind: 'crowd', x: crowdX, y: crowdY, rot: spot.heading, w: CROWD_W_M,
      h: CROWD_H_M, n: 18, seed: count + 11 } as Prop);
    for (let rock = 0; rock < KNOLL_ROCKS; rock++) {
      const size = KNOLL_MIN_S + rand() * KNOLL_MORE_S;
      const [x, y] = place(CROWD_OFF_M + KNOLL_BACK_M + size / 2 + rand() * KNOLL_BACK_M,
        (rock - (KNOLL_ROCKS - 1) / 2) * KNOLL_SPREAD_M);
      if (!taken(x, y, size)) {
        out.push({ kind: 'rock', x, y, s: size, pal: 'grey', seed: 1 + Math.floor(rand() * 99999)
        } as Prop);
      }
    }
  }
  return out;
}
