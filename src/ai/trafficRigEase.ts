// ai/trafficRigEase.ts - A CARRIED LORRY'S TRAILER KEEPS ITS ANGLE ACROSS THE HANDOVERS (?rigease;
// owner 12-23: "the rear of the trailer seemed to wiggle / jump / glitch and then carry on
// normally"). A highway rig is real physics only near a real car (ai/trafficStep.ts assignPhys) and
// is carried along its lane line otherwise. Carried, its trailer was put straight behind the cab
// every step (physics/trailer.ts lineUpTrailer): leaving real physics with the trailer a few degrees
// off the cab's line (up to 4.8 on a bend: tools/scratch/_lorrysnap.mjs) snapped it straight in one
// step, and coming back it started with no turn rate and the cab's speed at the cab's pin, not its
// own. Now a trailer handed to the carry keeps its angle and eases it (about 1 s) to the angle it
// holds on the cab's path - the steady hitch angle of a turn at the cab's speed and yaw rate - and
// is carried with its own turn rate and the speed at its pin matched to the cab's, so real
// physics takes it up from where it is; and it is drawn between its steps as a real one is.
import { FIFTH_WHEEL_AHEAD, lineUpTrailer, type Tractor, type Trailer }
  from '../physics/trailer.ts';

// s the hitch angle takes to close 63 % of its way to the cab's path (95 % in three: about 1 s)
const EASE_TAU_S = 0.33;
// below this speed or yaw rate (m/s, rad/s) the cab is not turning: the target angle is 0
const STILL_MS = 1, STRAIGHT_RADPS = 0.002;

// the trailer's own heading as the carry last set it (world rad: a cab put on its lane line turns
// at once, the trailer's heading is eased on its own)
interface Easing { heading: number }
const easing = new WeakMap<Trailer, Easing>();

const wrap = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

/**
 * The angle a trailer holds in a steady turn, for the cab's speed and yaw rate: the textbook
 * figure (each axle on a circle square to its body; the pin FIFTH_WHEEL_AHEAD ahead of the cab's
 * rear axle), which the real step settles to (tools/scratch/_trailer.mjs).
 * @param tractor the cab
 * @param trailer its trailer
 * @returns rad, trailer heading minus the cab's
 */
export function steadyHitch(tractor: Tractor, trailer: Trailer): number {
  const speed = Math.hypot(tractor.vx, tractor.vy), yaw = tractor.yawRate || 0;
  if (speed < STILL_MS || Math.abs(yaw) < STRAIGHT_RADPS) return 0;
  const radius = speed / Math.abs(yaw);
  const rearR = Math.sqrt(Math.max(0, radius * radius - tractor.spec.lr ** 2));
  const pinR = Math.hypot(rearR, FIFTH_WHEEL_AHEAD);
  const pinToAxle = trailer.spec.lf + trailer.spec.lr;
  const axleR = Math.sqrt(Math.max(0, pinR * pinR - pinToAxle * pinToAxle));
  const angle = Math.atan2(pinToAxle, axleR) - Math.atan2(FIFTH_WHEEL_AHEAD, rearR);
  // (the trailer's nose lags the cab's turn: a left turn, the heading rising, gives a negative angle)
  return -Math.sign(yaw) * angle;
}

/**
 * One step of a carried rig's trailer: its heading eased to the cab's path, placed on the cab's pin
 * with its own turn rate and velocity.
 * @param tractor the cab (carried: its pose is the lane line's)
 * @param trailer its trailer
 * @param dt the step, s
 */
export function carryTrailer(tractor: Tractor, trailer: Trailer, dt: number): void {
  const wasPut = !!tractor.rigReset, before = { x: trailer.x, y: trailer.y, h: trailer.heading };
  let state = easing.get(trailer);
  // (handed over by real physics: its heading as it is; just put somewhere: straight)
  if (!state || wasPut) {
    state = { heading: wasPut ? tractor.heading : trailer.heading };
    easing.set(trailer, state);
  }
  const target = tractor.heading + steadyHitch(tractor, trailer);
  const heading = state.heading + wrap(target - state.heading) * (1 - Math.exp(-dt / EASE_TAU_S));
  placeOnPin(tractor, trailer, heading, wrap(heading - state.heading) / dt);
  state.heading = heading;
  if (!wasPut) trailer._p = before;
}

/**
 * Places the trailer on the cab's pin at a heading, turning at a rate, its middle moving as the
 * pin does.
 * @param tractor the cab
 * @param trailer its trailer
 * @param heading the trailer's heading, rad
 * @param turn the trailer's turn rate, rad/s
 */
function placeOnPin(tractor: Tractor, trailer: Trailer, heading: number, turn: number): void {
  lineUpTrailer(tractor, trailer);
  const lead = trailer.spec.lf;
  // (lineUpTrailer left it straight, its pin on the cab's: the pin is lf ahead of its middle)
  const pinX = trailer.x + Math.cos(tractor.heading) * lead;
  const pinY = trailer.y + Math.sin(tractor.heading) * lead;
  const cosH = Math.cos(heading), sinH = Math.sin(heading), yaw = tractor.yawRate || 0;
  trailer.heading = heading;
  trailer.x = pinX - cosH * lead;
  trailer.y = pinY - sinH * lead;
  // (the pin moves as the cab's point there does; the trailer's middle is lf behind it, turning)
  const pinVx = tractor.vx - yaw * (pinY - tractor.y);
  const pinVy = tractor.vy + yaw * (pinX - tractor.x);
  trailer.vx = pinVx + turn * sinH * lead;
  trailer.vy = pinVy - turn * cosH * lead;
  trailer.yawRate = turn;
}

/**
 * Real physics has the trailer: forget the carry's angle (it is taken up again from the trailer
 * itself when the rig is carried).
 * @param trailer the trailer
 */
export function releaseTrailer(trailer: Trailer): void {
  easing.delete(trailer);
}
