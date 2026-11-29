// highway/hillgrade.ts - A HILL CLIMB'S GRADE (owner 11-22: Pikes Peak style, a real climb of 7 %
// on average, 10 % in the switchbacks): the ground's rise along the road's distance
// (world/types.ts Level.climb, added to every ground point at its nearest point of the road:
// world/terrain.ts bumpAt). The physics already feels it - world/wear.ts applySlopeForces pulls a
// car down the slope (m g sin of the grade along it). The endless road climbs a constant
// HILL_GRADE (tools/scratch/_hillgrade.mjs).
import type { HillRoad } from './hillground.ts';
import { hillFlatOf } from './hillflat.ts';

// the climb's rise per m along the road (Pikes Peak's average: 1,440 m in 19.99 km)
export const HILL_GRADE = 0.07;

/**
 * The endless road's climb: its constant grade. Past the road lookup's reach
 * (~10-30 m beyond the road's edge) the ground is asked for with no road distance (NaN): the
 * grade alone gave NaN there - 85 % of the ground round the car (MEASURED, 800 m square), and a
 * car reaching it (steepground.ts) went NaN. So the ground off the road is the road's rise at its
 * nearest point, level across (highway/hillflat.ts - no laying: the hill climbs' hillside,
 * highway/hillground.ts hillClimbOf, laid here was a 53-66 ms frame every ~10 s on the phone).
 * @param level the endless road's level
 * @returns the climb (m risen at a road distance, a ground point, m out past the edge)
 */
export function climbOf(level: HillRoad):
  (dist: number, x: number, y: number, outM: number) => number {
  return hillFlatOf(level, (dist: number) => HILL_GRADE * dist);
}
