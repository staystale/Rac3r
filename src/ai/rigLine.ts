// ai/rigLine.ts - A TOWING AI RIG'S LINE (?aitrailers): what a lorry driver knows of the trailer
// behind. Its axle group tracks inside the cab's path on a bend (a trailer reach L, kingpin to
// axle group, on a bend of radius R: the axle runs on sqrt(R^2 - L^2)), so the rig (1) takes a
// bend at a speed whose sideways acceleration AT THE TRAILER'S AXLE stays under a share of the
// trailer's tip point (rigBendSpeed: the speed plan, ai/line.ts planSpeeds), (2) leans its line
// to the bend's outside by the off-tracking (rigLeanAt: ai/driverLane.ts laneStep) and (3) keeps
// the cab off the road's edge whatever moved it (rigKeepOn: ai/driverDrive.ts). The numbers a
// field tractor carries come from game/grid.ts towFieldTrailer.
import { debugValue } from '../core/debug.ts';
import type { AiRig } from '../cars.ts';
import type { AiCar, Path } from './types.ts';

/** The share of its tip point (m/s2) a rig may pull at the trailer's axle on a steady bend. */
export const RIG_TIP_SHARE = 0.6;
// the least share of the pin's radius the trailer's axle may be taken to run on (a hairpin tighter
// than the trailer is long folds it: the radius is held, not made imaginary)
const AXLE_MIN_SHARE = 0.4;
// m the off-tracking must reach before the line is moved for it, and the share of it moved
const LEAN_FROM_M = 0.3, LEAN_SHARE = 0.9;
// m ahead of the cab the bend is read at (a driver swings out before the bend)
const LEAN_AHEAD_M = 12;
// m the cab's middle keeps off the road's edge (its half width and room)
const EDGE_M = 1.8;

/**
 * The radius the trailer's axle group runs on round a steady bend of the cab's path.
 * @param radiusM the path's radius, m
 * @param rig the rig's numbers
 * @returns m
 */
function axleRadius(radiusM: number, rig: AiRig): number {
  const reach = rig.reachM;
  return Math.max(AXLE_MIN_SHARE * radiusM,
    Math.sqrt(Math.max(0, radiusM * radiusM - reach * reach)));
}

/**
 * The fastest a rig takes a bend of a radius: the trailer's axle at RIG_TIP_SHARE of its tip point,
 * and the cab at RIG_TIP_SHARE of its own, where its tyres carry the trailer's pull at the pin on
 * top of the bend's (the pin load share of the trailer's mass over the cab's, times the pull the
 * trailer feels).
 * @param radiusM the path's radius, m
 * @param rig the rig's numbers
 * @returns m/s
 */
export function rigBendSpeed(radiusM: number, rig: AiRig): number {
  const axle = axleRadius(radiusM, rig);
  const share = (debugValue('RIG_SHARE') as number) || RIG_TIP_SHARE;
  const trailerCap = share * rig.tipMs2 * axle,
    cabCap = share * rig.cabTipMs2 * radiusM / (1 + rig.pinMassRatio * radiusM / axle);
  return Math.sqrt(Math.min(trailerCap, cabCap));
}

/**
 * How far to the bend's outside a rig's line moves for the trailer's off-tracking, taken at the
 * tighter of here and LEAN_AHEAD_M on. Any other car's lean is 0.
 * @param path the path (its points' radius and turn)
 * @param nearIdx the car's place on it
 * @param rig the rig's numbers, if it tows
 * @returns m across the line (+ left), away from the bend's inside
 */
export function rigLeanAt(path: Path, nearIdx: number, rig: AiRig | undefined): number {
  if (!rig || debugValue('RIG_NOLEAN')) return 0;
  const here = path.pts[nearIdx], ahead = path.pts[(nearIdx + Math.round(LEAN_AHEAD_M / path.sp))
    % path.n], bend = ahead.R < here.R ? ahead : here;
  const cut = bend.R - axleRadius(bend.R, rig);
  return cut < LEAN_FROM_M ? 0 : -bend.turn * LEAN_SHARE * cut;
}

/**
 * A rig's aim held on the road: the cab's middle keeps EDGE_M off the edge, whatever moved it (a
 * lean, a dodge round a car). Any other car's aim is returned as it is.
 * @param rig the rig's numbers, if it tows
 * @param onMain on the racing line's path
 * @param aimM m off the road's middle (+ left)
 * @param halfRoadM the half width of the road, m
 * @returns m off the road's middle
 */
export function rigKeepOn(rig: AiRig | undefined, onMain: boolean, aimM: number,
  halfRoadM: number): number {
  if (!rig || !onMain) return aimM;
  const edge = Math.max(0, halfRoadM - EDGE_M);
  return Math.max(-edge, Math.min(edge, aimM));
}

// the share of its tip point (m/s2) the felt sideways pull of the trailer, or of the cab (it
// carries the trailer's pull at the pin), may reach before the driver eases the speed: the plan
// counts v^2/R, the bodies feel more (the cab's own curve is tighter than the line's)
const PULL_SHARE = 0.8;

/**
 * The factor a rig's target speed is scaled by for what its bodies feel: the speed at which the
 * greater pull now felt, against its tip point, would be PULL_SHARE of it (pull goes with the
 * square of the speed); 1 under it. Any other car: 1.
 * @param car the car (its and its trailer's smoothed sideways pull, m/s2)
 * @returns 0..1
 */
export function rigPullFactor(car: AiCar): number {
  const rig = car.spec.aiRig;
  if (!rig) return 1;
  const felt = Math.max(Math.abs(car.trailer?._tipPull ?? 0) / rig.tipMs2,
    Math.abs(car._tipPull ?? 0) / rig.cabTipMs2);
  return felt <= PULL_SHARE ? 1 : Math.sqrt(PULL_SHARE / felt);
}

// a bend tighter than this radius, m, within PASS_LOOK_M m ahead keeps a rig from going round a car
// on the bend's inside: the dodge cuts the radius its speed was planned for and the trailer
// swings alongside the car passed
const PASS_MIN_RADIUS_M = 250, PASS_LOOK_M = 60, PASS_STRIDE = 3;

/**
 * A rig's dodge round a car ahead, held to the bend's outside (or none) while a bend is coming.
 * Any other car's dodge is returned as it is.
 * @param rig the rig's numbers, if it tows
 * @param path the path (its points' radius and turn)
 * @param nearIdx the rig's place on it
 * @param dodgeM the dodge wanted, m off the line (+ left)
 * @returns the dodge to make, m
 */
export function rigDodge(rig: AiRig | undefined, path: Path, nearIdx: number,
  dodgeM: number): number {
  if (!rig) return dodgeM;
  const count = Math.round(PASS_LOOK_M / path.sp);
  for (let step = 0; step <= count; step += PASS_STRIDE) {
    const point = path.pts[(nearIdx + step) % path.n];
    if (point.R < PASS_MIN_RADIUS_M) return dodgeM * point.turn > 0 ? 0 : dodgeM;
  }
  return dodgeM;
}
