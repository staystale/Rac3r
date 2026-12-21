// game/aisolids.ts - THE STANDING SOLIDS A GATE-BLIND DRIVER SEES AHEAD (?gateblind): rocks,
// cactus, huts and formations stand outside the route's cleared corridor, and a driver running
// straight at a gate over open ground steps round what is in its way as it does round a cone
// (ai/driverTraffic.ts obstacleStep reads ctx.obstacles; a fixed one is a standing thing, reckoned
// off the road too).
import { solidsNear } from '../world/solidgrid.ts';
import { LEVEL } from '../world/state.ts';
import type { Bump, Solid } from '../world/types.ts';

// m along the car's heading the solids are looked up, a cell (16 m) apart: each lookup finds the
// solids within the grid's reach (8 m) of the point, so the line covers 8 m either side
const LOOK_STEPS_M = [0, 16, 32, 48];
// m: a solid with no radius of its own is taken as this wide
const DEFAULT_R_M = 1;

/** An obstacle as the driver reads it. */
interface Obstacle { x: number; y: number; r: number; fixed?: boolean; ground?: boolean }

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

// the terrain features a driver goes round, as the ground shows them (a hill, a pit, a bowl): a
// hump taller than HUMP_MIN_M, a dip deeper than DIP_MIN_M, and none wider than FEATURE_MAX_M (a
// whole dune is ground to cross, soft by its surface; it is read there)
const HUMP_MIN_M = 0.8, DIP_MIN_M = 0.6, FEATURE_MAX_M = 30;
// m ahead of a car the features are listed from, and m to either side
const FEATURE_REACH_M = 60;

/**
 * The radius of a hill, pit or bowl worth going round, or 0 for any other ground.
 * @param bump the terrain feature
 * @returns m
 */
function featureRadius(bump: Bump): number {
  const isHill = bump.kind === 'hump' && (bump.h ?? 0) >= HUMP_MIN_M;
  const isPit = bump.kind === 'dip' && (bump.d ?? 0) >= DIP_MIN_M;
  const radius = bump.kind === 'bowl' ? bump.R ?? 0 : bump.r ?? 0;
  return (isHill || isPit || bump.kind === 'bowl') && radius <= FEATURE_MAX_M ? radius : 0;
}

/**
 * Adds the hills, pits and bowls near a car to a list of obstacles.
 * @param car the car (x, y in m)
 * @param car.x its place, m
 * @param car.y its place, m
 * @param list the obstacles, added to
 */
export function addFeaturesNear(car: { x: number; y: number }, list: Obstacle[]): void {
  for (const bump of LEVEL.bumps || []) {
    const isNear = Math.abs(bump.x - car.x) <= FEATURE_REACH_M
      && Math.abs(bump.y - car.y) <= FEATURE_REACH_M;
    const radius = isNear ? featureRadius(bump) : 0;
    if (radius > 0) list.push({ x: bump.x, y: bump.y, r: radius, fixed: true, ground: true });
  }
}
