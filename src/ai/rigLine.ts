// ai/rigLine.ts - A TOWING AI RIG'S LINE (?aitrailers): what a lorry driver knows of the trailer
// behind. Its axle group tracks inside the cab's path on a bend (a trailer wheelbase L on a bend of
// radius R: the axle runs on sqrt(R^2 - L^2)), so the rig (1) takes a bend wide enough that the
// trailer's inside corner stays on the road (rigLean: the line moved to the bend's outside by the
// off-tracking) and (2) takes it at a speed whose sideways acceleration AT THE TRAILER'S AXLE stays
// under a share of the trailer's tip point (rigBendSpeed: the speed plan, ai/line.ts planSpeeds).
// The numbers a field tractor carries come from game/grid.ts towFieldTrailer.
import { debugValue } from '../core/debug.ts';
import type { AiRig } from '../cars.ts';
import type { AiCar, Path } from './types.ts';

/** The share of its tip point (m/s2) a rig may pull at the trailer's axle on a steady bend. */
export const RIG_TIP_SHARE = 0.7;
// the least share of the pin's radius the trailer's axle may be taken to run on (a hairpin tighter
// than the trailer is long folds it: the radius is held, not made imaginary)
const AXLE_MIN_SHARE = 0.4;
// m the off-tracking must reach before the line is moved for it, and the share of it moved
const LEAN_FROM_M = 0.3, LEAN_SHARE = 0.9;
// m ahead of the cab the bend is read at (a driver swings out before the bend)
const LEAN_AHEAD_M = 12;

/**
 * The radius the trailer's axle group runs on round a steady bend of the cab's path.
 * @param radiusM the path's radius, m
 * @param rig the rig's numbers
 * @returns m
 */
export function axleRadius(radiusM: number, rig: AiRig): number {
  const reach = rig.reachM;
  return Math.max(AXLE_MIN_SHARE * radiusM,
    Math.sqrt(Math.max(0, radiusM * radiusM - reach * reach)));
}

/**
 * The fastest a rig takes a bend of a radius: the trailer's axle at RIG_TIP_SHARE of its tip point.
 * @param radiusM the path's radius, m
 * @param rig the rig's numbers
 * @returns m/s
 */
export function rigBendSpeed(radiusM: number, rig: AiRig): number {
  return Math.sqrt(((debugValue('RIG_SHARE') as number) || RIG_TIP_SHARE) * rig.tipMs2 * axleRadius(radiusM, rig));
}

/**
 * How far to the bend's outside the rig's line moves for the trailer's off-tracking.
 * @param radiusM the path's radius, m
 * @param turn +1 a left bend, -1 a right bend (ai/types.ts PathPoint)
 * @param rig the rig's numbers
 * @returns m across the line (+ left): away from the bend's inside
 */
export function rigLean(radiusM: number, turn: number, rig: AiRig): number {
  if (debugValue('RIG_NOLEAN')) return 0;
  const cut = radiusM - axleRadius(radiusM, rig);
  return cut < LEAN_FROM_M ? 0 : -turn * LEAN_SHARE * cut;
}

// m the cab's middle keeps off the road's edge when the lean moves it (its half width and room)
const LEAN_EDGE_M = 1.8;

/**
 * Where the cab aims across the road after the lean: the lean added, but never out past
 * LEAN_EDGE_M of the road's edge (nor back from where the line already is).
 * @param aimM the aim without the lean, m off the road's middle (+ left)
 * @param leanM the lean (rigLean), m
 * @param halfRoadM the line's half width of road, m
 * @returns m off the road's middle
 */
export function rigAim(aimM: number, leanM: number, halfRoadM: number): number {
  const edge = Math.max(0, halfRoadM - LEAN_EDGE_M), moved = aimM + leanM;
  if (Math.abs(moved) <= edge) return moved;
  return Math.abs(aimM) >= edge && Math.sign(aimM) === Math.sign(leanM) ? aimM
    : Math.sign(moved) * edge;
}

/**
 * Where a rig aims across the road at a place on its path: the aim moved off the bend's inside
 * by the trailer's off-tracking, for the tighter of here and LEAN_AHEAD_M on.
 * @param path the path (its points' radius and turn)
 * @param nearIdx the rig's place on it
 * @param aimM the aim without the lean, m off the road's middle
 * @param rig the rig's numbers and the line's half width of road, m
 * @param rig.rig the rig's numbers
 * @param rig.halfRoadM the half width of the line's road, m
 * @returns m off the road's middle
 */
export function rigAimAt(path: Path, nearIdx: number, aimM: number,
  rig: { rig: AiRig; halfRoadM: number }): number {
  const here = path.pts[nearIdx], ahead = path.pts[(nearIdx + Math.round(LEAN_AHEAD_M / path.sp))
    % path.n], bend = ahead.R < here.R ? ahead : here;
  return rigAim(aimM, rigLean(bend.R, bend.turn, rig.rig), rig.halfRoadM);
}

// a rig's brake pedal: its ceiling (the trailer's brakes lock past it and swing it round), the
// ceiling's fall with the hitch angle between HITCH_EASE_RAD and HITCH_FOLD_RAD (down to its
// least share), the pedal's rise a second, and the hitch angle past which the throttle lifts
const BRAKE_MAX = 0.7, BRAKE_LEAST_SHARE = 0.25, BRAKE_RISE_PER_S = 3;
const HITCH_EASE_RAD = 8 * Math.PI / 180, HITCH_FOLD_RAD = 30 * Math.PI / 180;
const HITCH_LIFT_RAD = 20 * Math.PI / 180;

/**
 * A towing rig's pedals: no brake spike, as a driver who knows the trailer would brake - the
 * pedal rises at BRAKE_RISE_PER_S and stays under BRAKE_MAX, less as the hitch angle grows (the
 * trailer is swinging: the brake eases, never stabs); the throttle lifts past HITCH_LIFT_RAD.
 * @param state the driver's state (rigBrake: the pedal last step)
 * @param car the car (a rig has spec.aiRig and a trailer; any other car's pedals are returned)
 * @param pedals the pedals wanted
 * @param pedals.throttle 0..1
 * @param pedals.brake 0..1
 * @param dt the step, s
 * @returns the pedals
 */
export function rigPedals(state: { rigBrake?: number }, car: AiCar,
  pedals: { throttle: number; brake: number }, dt: number) {
  if (!car.spec.aiRig || !car.trailer) return pedals;
  const turned = car.trailer.heading - car.heading;
  const hitch = Math.abs(Math.atan2(Math.sin(turned), Math.cos(turned)));
  const share = Math.max(BRAKE_LEAST_SHARE, Math.min(1,
    1 - (hitch - HITCH_EASE_RAD) / (HITCH_FOLD_RAD - HITCH_EASE_RAD)));
  const ceiling = ((debugValue('RIG_BRAKE') as number) || BRAKE_MAX) * share, last = state.rigBrake ?? 0;
  const brake = Math.min(pedals.brake, ceiling, last + ((debugValue('RIG_RISE') as number) || BRAKE_RISE_PER_S) * dt);
  state.rigBrake = brake;
  return { throttle: hitch > HITCH_LIFT_RAD ? 0 : pedals.throttle, brake };
}

// the share of the trailer's reach (kingpin to axle group) the steering looks further ahead by
const LOOK_SHARE = 0.5;

/**
 * The m further ahead a rig's steering looks for the line: its trailer answers the cab's turn late.
 * @param rig the rig's numbers, if it tows
 * @returns m
 */
export function rigLook(rig: AiRig | undefined): number {
  return rig ? ((debugValue('RIG_LOOK') as number) ?? LOOK_SHARE) * rig.reachM : 0;
}

/**
 * A rig's aim held on the road: the cab's middle keeps LEAN_EDGE_M off the edge, whatever moved it
 * (a lean, a dodge round a car). Any other car's aim is returned as it is.
 * @param rig the rig's numbers, if it tows
 * @param onMain on the racing line's path
 * @param aimM m off the road's middle (+ left)
 * @param halfRoadM the half width of the road, m
 * @returns m off the road's middle
 */
export function rigKeepOn(rig: AiRig | undefined, onMain: boolean, aimM: number,
  halfRoadM: number): number {
  if (!rig || !onMain || debugValue('RIG_NOKEEP')) return aimM;
  const edge = Math.max(0, halfRoadM - LEAN_EDGE_M);
  return Math.max(-edge, Math.min(edge, aimM));
}
