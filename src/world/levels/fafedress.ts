// world/levels/fafedress.ts - FAFE'S DRESSING (world/levels/fafe.ts): the Minho plantation beside
// a gravel road in the hills - eucalyptus (leafy trees) and pine (firs, by the level's share),
// granite outcrops, and the crowds on the banks, thickest at the jump crest and its landing.
// Seeded, the same every build, never on the road.
import { lcg } from '../../core/random.ts';
import { querySubtrack } from '../tyrewall.ts';
import type { Jump } from './ouninpohjadress.ts';
import type { Prop, Subtrack } from '../types.ts';

// m along between two tries each side; the chances a try plants a tree / sets an outcrop; the band
// past the road's edge (the first EDGE_GAP_M bare); sizes (s, m)
const EVERY_M = 10, TREE_CHANCE = 0.62, ROCK_CHANCE = 0.08, EDGE_GAP_M = 5, BAND_M = 34;
const TREE_MIN_S = 3.6, TREE_MORE_S = 3.2, ROCK_MIN_S = 1.6, ROCK_MORE_S = 1.8;
// m: a tree's canopy (half its size) must end this far from the road's edge
const CANOPY_GAP_M = 2.5;
// the crest's clear zone: no tree within CLEAR_ROAD_M of the road from CLEAR_BEFORE_M before the
// crest to CLEAR_AFTER_M past it (the landing included)
const CLEAR_ROAD_M = 26, CLEAR_BEFORE_M = 60, CLEAR_AFTER_M = 110;
// bank crowds: one every CROWD_EVERY_M, alternating sides, CROWD_OFF_M past the road's edge; the
// crowd's size (m)
const CROWD_EVERY_M = 380, CROWD_OFF_M = 9, CROWD_W_M = 14, CROWD_H_M = 4;
// at a crest: where along it (m from the top, in half lengths) a crowd stands, and on which side
const JUMP_CROWDS: [number, number][] = [[-0.3, 1], [1.6, -1], [2.6, 1]];

/**
 * The plantation, the outcrops and the crowds.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests (their zone is kept clear of trees)
 * @param avoid props already placed (the stage dressing)
 * @returns the props
 */
export function plantationOf(sub: Subtrack, endDist: number, jumps: Jump[], avoid: Prop[]):
  Prop[] {
  const rand = lcg(0xfa4e), out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  const taken = (x: number, y: number, size: number) => [...avoid, ...out].some((other) =>
    Math.hypot(other.x - x, other.y - y) < (other.signW ?? other.s ?? other.w ?? 4) / 2
      + size / 2);
  for (let dist = 0; dist < endDist; dist += EVERY_M) {
    const spot = pointAt(dist);
    const clear = jumps.some((jump) => dist > jump.at - CLEAR_BEFORE_M
      && dist < jump.at + CLEAR_AFTER_M);
    for (const side of [-1, 1]) {
      const pick = rand(), off = side * (half + EDGE_GAP_M + rand() * BAND_M);
      const x = spot.x + spot.nx * off, y = spot.y + spot.ny * off;
      const seed = 1 + Math.floor(rand() * 99999);
      const gap = querySubtrack(sub, x, y).dist - half;
      if (gap < EDGE_GAP_M - 0.5 || (clear && gap < CLEAR_ROAD_M)) continue;
      const size = TREE_MIN_S + rand() * TREE_MORE_S;
      if (pick < TREE_CHANCE && gap >= size / 2 + CANOPY_GAP_M && !taken(x, y, size)) {
        out.push({ kind: 'tree', x, y, s: size, seed });
      } else if (pick > 1 - ROCK_CHANCE && !taken(x, y, ROCK_MIN_S)) {
        out.push({ kind: 'rock', x, y, s: ROCK_MIN_S + rand() * ROCK_MORE_S, pal: 'grey',
          seed } as Prop);
      }
    }
  }
  return [...out, ...crowdsOf(sub, endDist, jumps)];
}

/**
 * The crowds on the banks: every CROWD_EVERY_M, and round each crest.
 * @param sub the road
 * @param endDist the road distance they run to, m
 * @param jumps the crests
 * @returns the crowds
 */
function crowdsOf(sub: Subtrack, endDist: number, jumps: Jump[]): Prop[] {
  const out: Prop[] = [], half = sub.width / 2;
  const pointAt = (dist: number) => sub.pts.find((point) => point.dist >= dist) || sub.pts[0];
  const add = (dist: number, side: number, seed: number) => {
    const spot = pointAt(dist), off = side * (half + CROWD_OFF_M);
    out.push({ kind: 'crowd', x: spot.x + spot.nx * off, y: spot.y + spot.ny * off,
      rot: spot.heading, w: CROWD_W_M, h: CROWD_H_M, n: 18, seed } as Prop);
  };
  for (let dist = CROWD_EVERY_M, count = 0; dist < endDist - CROWD_EVERY_M;
    dist += CROWD_EVERY_M, count++) {
    if (!jumps.some((jump) => Math.abs(jump.at - dist) < jump.half * 4)) {
      add(dist, count % 2 ? 1 : -1, count + 11);
    }
  }
  for (const jump of jumps) {
    JUMP_CROWDS.forEach(([along, side], index) => add(jump.at + along * jump.half, side,
      index + 40));
  }
  return out;
}
