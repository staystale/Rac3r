// highway/hillgrade.ts - A HILL CLIMB'S GRADE (owner 11-22: Pikes Peak style, a real climb of 7 %
// on average, 10 % in the switchbacks): the ground's rise along the road's distance
// (world/types.ts Level.climb, added to every ground point at its nearest point of the road:
// world/terrain.ts bumpAt). The physics already feels it - world/wear.ts applySlopeForces pulls a
// car down the slope (m g sin of the grade along it). Step 1 (?hillgrade): the endless road a
// constant HILL_GRADE, to measure the engine piece alone (tools/scratch/_hillgrade.mjs).
import { FIX } from '../core/fixes.ts';
import { hillClimbOf, type HillRoad } from './hillground.ts';
import { hillFlatOf } from './hillflat.ts';

// the climb's rise per m along the road (Pikes Peak's average: 1,440 m in 19.99 km)
export const HILL_GRADE = 0.07;
// m the hillside is laid ahead of the furthest road distance the ground is asked about (as
// SPIKES PEAK's: the endless road's new stretch laid at once was a frame's spike)
const LAY_AHEAD_M = 300;

/**
 * The endless road's climb: ?hillgrade's constant grade, else none. Past the road lookup's reach
 * (~10-30 m beyond the road's edge) the ground is asked for with no road distance (NaN): the
 * grade alone gave NaN there - 85 % of the ground round the car (MEASURED, 800 m square), and a
 * car reaching it (steepground.ts) went NaN. So the climb is the hill climbs' hillside and far
 * ground (highway/hillground.ts hillClimbOf, as SPIKES PEAK's), eased in from the road's rise;
 * ?hillflat: the road's rise at its nearest point, level across (highway/hillflat.ts - no laying).
 * @param level the endless road's level
 * @returns the climb (m risen at a road distance, a ground point, m out past the edge), or
 *   undefined
 */
export function climbOf(level: HillRoad):
  ((dist: number, x: number, y: number, outM: number) => number) | undefined {
  if (!FIX.hillgrade) return undefined;
  const riseAt = (dist: number) => HILL_GRADE * dist;
  return FIX.hillflat ? hillFlatOf(level, riseAt) : hillClimbOf(level, riseAt, LAY_AHEAD_M);
}
