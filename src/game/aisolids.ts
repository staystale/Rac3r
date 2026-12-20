// game/aisolids.ts - THE STANDING SOLIDS A GATE-BLIND DRIVER SEES AHEAD (?gateblind): rocks,
// cactus, huts and formations stand outside the route's cleared corridor, and a driver running
// straight at a gate over open ground steps round what is in its way as it does round a cone
// (ai/driverTraffic.ts obstacleStep reads ctx.obstacles; a fixed one is a standing thing, reckoned
// off the road too).
import { solidsNear } from '../world/solidgrid.ts';
import type { Solid } from '../world/types.ts';

// m along the car's heading the solids are looked up, a cell (16 m) apart: each lookup finds the
// solids within the grid's reach (8 m) of the point, so the line covers 8 m either side
const LOOK_STEPS_M = [0, 16, 32, 48];
// m: a solid with no radius of its own is taken as this wide
const DEFAULT_R_M = 1;

/** An obstacle as the driver reads it. */
interface Obstacle { x: number; y: number; r: number; fixed?: boolean }

/**
 * Adds the solids on the line ahead of a car to a list of obstacles.
 * @param car the car (x, y in m; heading in rad)
 * @param car.x its place, m
 * @param car.y its place, m
 * @param car.heading its heading, rad
 * @param list the obstacles, added to
 */
export function addSolidsAhead(car: { x: number; y: number; heading: number },
  list: Obstacle[]): void {
  const seen = new Set<Solid>(), cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  for (const step of LOOK_STEPS_M) {
    const near = solidsNear(car.x + cosH * step, car.y + sinH * step, 1);
    if (!near) continue;
    for (const solid of near.solids) {
      if (seen.has(solid)) continue;
      seen.add(solid);
      list.push({ x: solid.x, y: solid.y, r: solid.r || DEFAULT_R_M, fixed: true });
    }
  }
}
