// ai/ownRead.ts - WHAT A GATE-BLIND DRIVER SEES AHEAD AND HOW FAST IT MAY GO FOR IT (?gateblind;
// owner 12-20: "some things they should be able to crash into in the desert by mistake or just
// can't avoid in time ... they should just react the best they can ... it's got to be reactive
// rather than planned"). Off the route's cleared corridor the ground is not the route's, and the
// speed plan (ai/line.ts, patchPlan.ts, airSpan.ts) reads the route line only. So, every think,
// a driver that sees a rock or a standing thing in its way (driverObstacle.ts) holds to the speed
// from which it can still swerve round it, or stop before it, after its reaction time (the sight
// rule's: ai/sight.ts, REACT_TOP / REACT_WEAK) - a better driver sees further (readReach) and
// reacts sooner, a weaker one is on the thing before it acts; what is seen too late is hit.
// Nothing is planned for the whole route. (A read of dips and crests along the own path was built
// and measured: it changed nothing - no rolls or trips with it or without - so it is not kept.)
import { GRAVITY } from '../cars.ts';
import { SWERVE_RATE } from './dodge.ts';
import { K_BRAKE, carGrip } from './line.ts';
import type { AiCar, Traits } from './types.ts';

// m: how far ahead a driver of skill 0 / skill 1 sees what stands on open ground (MY numbers: it
// is open desert and the standing things show from far, but a weak driver looks at the nearer
// ground; the old flat number was 40)
const READ_WEAK_M = 35, READ_SKILLED_M = 75;
// m/s: a driver slows for a rock it cannot go round, but creeps on past it, never to a stop (MY
// number: a stop in front of it is a car that is stuck for good)
const CREEP_M_S = 3;
// m: the car's nose is this far ahead of its middle, so a rock's distance is taken less this
const NOSE_M = 2;

/**
 * How far ahead a driver reads the ground and sees what stands on it, by skill.
 * @param traits the driver's traits (skill)
 * @returns m
 */
export function readReach(traits: Traits): number {
  const skill = Math.max(0, Math.min(1, traits.skill));
  return READ_WEAK_M + (READ_SKILLED_M - READ_WEAK_M) * skill;
}

/**
 * The braking a driver plans on, m/s2: the one the bend rule uses (profileSpeed).
 * @param car the car
 * @param grip the ground's grip under it
 * @returns m/s2
 */
export function brakeOf(car: AiCar, grip: number): number {
  return K_BRAKE * grip * carGrip(car.spec).brakeG * GRAVITY;
}

/**
 * The s a driver takes to react to what it sees, by skill: the sight rule's (ai/sight.ts).
 * @param traits the driver's traits (skill)
 * @param top s at skill 1
 * @param weak s at skill 0
 * @returns s
 */
export function reactionBy(traits: Traits, top: number, weak: number): number {
  const skill = Math.max(0, Math.min(1, traits.skill));
  return top + (weak - top) * (1 - skill);
}

/**
 * The speed a driver can still stop from before a thing this far ahead, after reacting.
 * @param distance m to it
 * @param reactionS s to react
 * @param decel m/s2 it brakes at
 * @returns m/s
 */
export function stopSpeed(distance: number, reactionS: number, decel: number): number {
  const room = Math.max(0, distance);
  return decel * (Math.sqrt(reactionS * reactionS + 2 * room / decel) - reactionS);
}

/**
 * The speed from which a car can swerve a given way aside inside a distance, once it has reacted:
 * the driver's own dodge moves its target across at SWERVE_RATE (ai/dodge.ts), so the move takes
 * aside / SWERVE_RATE s.
 * @param aside m it must move across
 * @param distance m to the thing
 * @param reactionS s to react
 * @returns m/s
 */
export function swerveSpeed(aside: number, distance: number, reactionS: number): number {
  const swerveS = Math.max(0, aside) / SWERVE_RATE;
  return Math.max(0, distance - NOSE_M) / (reactionS + swerveS);
}

/**
 * The speed a driver holds to for a rock or a hill it sees in its way: the more of what it can
 * still stop from and what it can still swerve from (with room to swerve), after it has reacted;
 * faster than that and the thing is hit.
 * @param hit the thing: m from the car's middle to its middle, and its radius
 * @param hit.f m ahead to its middle
 * @param hit.r its radius, m
 * @param aside m it must move across to clear it, or null when there is no room to
 * @param how the car, the driver and the grip under it
 * @param how.car the car
 * @param how.traits the driver's traits
 * @param how.grip the ground's grip under the car
 * @returns m/s
 */
export function rockSpeed(hit: { f: number; r: number }, aside: number | null,
  how: { car: AiCar; traits: Traits; grip: number }): number {
  const reactionS = reactionBy(how.traits, 0.25, 0.6), distance = hit.f - hit.r;
  const stop = stopSpeed(distance - NOSE_M, reactionS, brakeOf(how.car, how.grip));
  const handled = aside === null ? stop : Math.max(stop, swerveSpeed(aside, distance, reactionS));
  return Math.max(CREEP_M_S, handled);
}
