// world/levels/hairpinrise.ts - A CLIMB'S RISE WITHOUT STEPS AT ITS HAIRPINS (Col de Turini): the
// ground beside a hill road takes the rise of the nearest point of the road
// (highway/hillground.ts), and at a hairpin the two legs lie ~8 m apart while their rise differs
// by the climb between them (11 m at Turini's m 1047: MEASURED, bumpAt on a grid: 80.4 beside
// 69.5 m) - a 10 m wall across the apex that stopped the demo driver and the AI. The climb is not
// made inside a hairpin: the rise holds flat through the turn and the rest of the road climbs a
// little steeper, so the total rise is the same and the two legs of a hairpin meet at one height.
import type { Point } from '../types.ts';

// a hairpin: a turn past HAIRPIN_RAD within HAIRPIN_SPAN_M of road; the rise is held flat for
// ZONE_M either side of its apex and eased in and out over EASE_M
const HAIRPIN_RAD = 1.75, HAIRPIN_SPAN_M = 40, ZONE_M = 70, EASE_M = 40;

/**
 * The rise with no climb inside the hairpins, the same total rise.
 * @param road the road's points (m), in order
 * @param rises the rise at each point (m)
 * @returns the new rises
 */
export function flattenHairpinRise(road: Point[], rises: number[]): number[] {
  const dist: number[] = [0];
  for (let index = 1; index < road.length; index++) {
    dist.push(dist[index - 1] + Math.hypot(road[index][0] - road[index - 1][0],
      road[index][1] - road[index - 1][1]));
  }
  const heading = (index: number) => {
    const next = road[Math.min(road.length - 1, index + 1)], prev = road[Math.max(0, index - 1)];
    return Math.atan2(next[1] - prev[1], next[0] - prev[0]);
  };
  const apexes: number[] = [];
  let low = 0, high = 0;
  for (let index = 0; index < road.length; index++) {
    while (dist[index] - dist[low] > HAIRPIN_SPAN_M / 2) low++;
    while (high < road.length - 1 && dist[high] - dist[index] < HAIRPIN_SPAN_M / 2) high++;
    const turn = Math.abs(Math.atan2(Math.sin(heading(high) - heading(low)),
      Math.cos(heading(high) - heading(low))));
    if (turn >= HAIRPIN_RAD && (!apexes.length || dist[index] - apexes[apexes.length - 1]
      > HAIRPIN_SPAN_M)) apexes.push(dist[index]);
  }
  // the share of climb kept at a road distance: 0 in a zone, 1 clear of it, eased between
  const keep = (spot: number) => {
    let share = 1;
    for (const apex of apexes) {
      const off = Math.abs(spot - apex);
      const inside = off <= ZONE_M ? 0 : off >= ZONE_M + EASE_M ? 1
        : Math.pow((off - ZONE_M) / EASE_M, 2) * (3 - 2 * (off - ZONE_M) / EASE_M);
      share = Math.min(share, inside);
    }
    return share;
  };
  const kept: number[] = [0];
  for (let index = 1; index < road.length; index++) {
    kept.push(kept[index - 1] + (rises[index] - rises[index - 1])
      * keep((dist[index] + dist[index - 1]) / 2));
  }
  const total = rises[rises.length - 1] - rises[0], keptTotal = kept[kept.length - 1];
  const scale = Math.abs(keptTotal) > 1e-6 ? total / keptTotal : 1;
  return kept.map((value) => rises[0] + value * scale);
}
