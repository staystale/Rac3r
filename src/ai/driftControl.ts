// ai/driftControl.ts - THE SLIDE CONTROLLER (?drift, docs/specs/drift.md): inside the one AI, not
// beside it. It holds the car at a TARGET SLIP ANGLE (the body's drift angle: how far the nose
// points into the corner off the way the car travels) with the steering, the throttle and, to
// start a slide, the handbrake, on the path it is given (a circle on the skid pan, the road on
// the drift track). Physics only: no level, no category, no car name is read; the target comes in
// as data (the event asks for it: ai/driftEvent.ts).
//
// THE LAW (signs: + is left, as the physics; side = the turn's side, +1 left):
//   angle  = -side * atan2(vLat, vLong)           > 0 with the nose into the corner
//   steer  = FRONT + path(course) - KR * (yaw - v * kappa) - KI * integral(cross)
//            - side * (KB * (angle - aim) + KBD * d(angle)/dt)
//            FRONT is the front axle's own slip direction: the wheels pointed along where the
//            front is going = the COUNTERSTEER, no table of angles; path is the Stanley term on
//            the COURSE (a drifting nose is meant to be off the path), kept a small correction.
//   throttle = THR0 + KV * (speed plan - v) + KD * (aim - angle) - KDD * d(angle)/dt: the speed
//            plan is a little more inside the path, less outside (the radius of a held drift is
//            set by its speed, its angle by the wheels); never under a floor while the angle is
//            short of its aim.
//   start  = grip -> feint (a short turn the other way, the better drivers) -> init (full lock
//            into the corner, throttle full, the handbrake for a rear-drive car: power-over and
//            handbrake entry are one phase) -> hold; ends early by the angle's own rate.
//   caught = past CATCH x the aim (or SPIN_ANGLE): throttle shut, the wheels along the travel.
// The skill (0..1) scales the angle aimed at and how steadily it is held (a slow wander).
import type { AiCar } from "./types.ts";
import type { LearnRef, LearnState } from "./driftLearn.ts";

/** What the controller reads of the path and the plan this step. */
export interface DriftRef {
  hAhead: number;    // rad: the path's heading a little ahead
  cross: number;     // m: the front axle's offset LEFT of the path (+ left)
  hHere?: number;    // rad: the road's heading at the front axle
  kappa: number;     // 1/m: the path's curvature a little ahead (+ left)
  vWant: number;     // m/s: the speed the plan allows
  room?: number;     // 0..1: the room left to the road's edge (the angle's wander is cut by it)
  learn?: LearnRef;  // the owner's targets (ai/driftLearn.ts): the angle, the line, the handbrake
}

/** What a drift event asks of a driver (data: ai/driftEvent.ts). */
export interface DriftAsk {
  angle: number;     // rad: the drift angle to hold in a corner at full skill
  skill: number;     // 0..1
}

/** The controller's own memory, one per driver (and what the tools read). */
export interface DriftState {
  t: number;         // s: its clock
  side: number;      // +1 / -1: the turn it is drifting (0: none yet)
  lastSide: number;  // the side of the last bend that asked
  phase: 'grip' | 'feint' | 'init' | 'hold' | 'caught';
  phaseT: number;    // s: when the phase began
  integ: number;     // m s: the path error's integral
  rate: number;      // rad/s: how fast the angle is changing (filtered)
  prev: number;      // rad: the angle last step
  wander: number;    // rad: the slow wander of the aimed angle (skill)
  hold: number;      // rad: the angle held over a dip in the bend
  seed: number;      // the wander's phases
  angle: number;     // rad: the drift angle now
  aim: number;       // rad: the angle aimed at now
  inDrift: boolean;  // the angle is within half the aim and over MIN_ANGLE
  vWant: number;     // m/s: the speed plan it was given
  kappa: number;     // 1/m: the bend it was given
  cross: number;     // m: the path error it was given
  skill: number;     // 0..1: the driver's (the handbrake's timing)
  room: number;      // 0..1: the room left to the road's edge it was given
  hbT: number;       // s: when the last handbrake pull began
  spinI: number;     // the wheelspin loop's integral
  lineErr: number;   // m: the line error of the slide looking ahead, + inside (drLine)
  learn?: LearnState;  // the owner's profile as this driver learned it (ai/driftLearn.ts)
}

/** The controls it returns (shared object: read before the next call). */
export interface DriftOut {
  steer: number;
  throttle: number;
  brake: number;
  handbrake: number;
  active: boolean;     // a bend is asked and the car is fast enough
  drifting: boolean;   // the controller has the wheel: a slide is started, held or caught
}

/**
 * The gains (tools/scratch/_driftsweep.mjs moves them; the game never does). thr0, kd, kv, kdd:
 * the throttle at rest, on the angle error (per rad), on the speed plan (per m/s) and on the
 * angle's rate (per rad/s); kb, kbd: the steering on the angle error (rad per rad, per rad/s); kr:
 * the yaw damping (s); ki, iMax: the path error's integral; kx, kxa: the speed plan's and the aim's
 * share per m of path error; kPath, pathMax, pathCut: the path term's gain, its room (rad) and the
 * angle (x the aim) over which it stops turning in; rateTau: the angle rate's filter (s);
 * initLock, thrFloor: the lock (share) and the throttle floor; initLead, initMax: the start ends
 * this many s early by the angle's rate, or after this many s.
 */
export const GAINS = { thr0: 0.6, kd: 0.4, kv: 0.784, kdd: 0.059, kb: 1.339, kbd: 0.28,
  kr: 0.156, ki: 0, iMax: 20, kx: 0.008, kxa: 0.003, kPath: 1.624, pathMax: 0.565,
  pathCut: 2.571, rateTau: 0.05, initLock: 0.5, thrFloor: 0.89, initLead: 0.25, initMax: 0.6,
  push: 1, pushAngle: 0.35, pushSafe: 0.25, pushSpeed: 0, feintS: 0.16, powerOver: 1.1,
  hbPull: 0.9, planA: 0, aimMap: 0,
  spinTarget: 0, hbMode: 1, hbR: 40, hbStart: 0.45, hbPulse: 0.2, hbAdd: 0.55, hbGap: 1,
  sVfrom: 9, sVfull: 12, sAfull: 7, sAzero: 11, sMin: 0.35,
  // THE AI THAT LEARNS FROM THE OWNER (ai/driftLearn.ts): learn 1 = the targets come from his
  // profile; the lnX are the shares of it (mistakes, handbrake places, angle, tolerance band,
  // speed); lnHand 1 = the handbrake at his places in place of the start and add-angle pulls
  // (2: both); lnLead = the s ahead his slip is read at (the flick starts early)
  learn: 1, lnMist: 1, lnPull: 1, lnAngle: 1.15, lnBand: 1, lnSpeed: 1, lnHand: 2,
  lnLead: 0.6,
  // THE LINE IN THE SLIDE (drift round 7): drLine 1 = in a held slide the line error (looking drT s ahead)
  // is traded for angle (drA rad per m inside), speed plan (drS share per m inside) and throttle (drH per m)
  drLine: 1, drT: 0.7, drA: 0, drS: 0, drH: 0, drMax: 0.5, drCap: 9 };

// the curvature (1/m) at and over which the full angle is asked (R 70 m); under, a share of it
// down to KAPPA_MIN (R 150 m): straighter is a straight
const KAPPA_FULL = 1 / 70, KAPPA_MIN = 1 / 150;
// m/s: under this no slide is held or started
const SPEED_MIN = 7;
// a slide is started under this share of the aim, over MIN_ANGLE of aim, ended at INIT_DONE of it
const INIT_FRAC = 0.4, INIT_DONE = 0.45;
export const MIN_ANGLE = 0.12;
// s: the feint, its lock (share) and the skill over which the better drivers feint
const FEINT_LOCK = 0.5, FEINT_SKILL = 0.55;
// s: the handbrake's pull, over until the angle is HB_UNTIL of the aim
const HB_UNTIL = 0.3;
// the throttle floor holds while the angle is under FLOOR_ANGLE of the aim and the speed under
// OVER_FLOOR x the plan; the throttle's share on a speed over the plan (a slide scrubs speed)
const FLOOR_ANGLE = 0.7, OVER_FLOOR = 1.05, OVER_SPEED_K = 0.25;
// a slide is begun under OVER_START x the speed plan and dropped over OVER_ABORT x it
const OVER_START = 1.1, OVER_ABORT = 3;
// let go past CATCH x the aim + CATCH_ADD rad, or past SPIN_ANGLE rad (72 deg)
const CATCH = 1.45, CATCH_ADD = 0.12, SPIN_ANGLE = 1.25;
// the held angle falls by this share of the event's angle a second when the bend eases; the radius
// loop's room on the aim (shares of it)
const HOLD_FALL = 0.9, AIM_LOW = 0.4, AIM_HIGH = 1.5;
// the skill's wander of the angle (rad at skill 0, x WANDER_SHARE) and its rate (rad/s)
const WANDER = 0.16, WANDER_SHARE = 0.6, WANDER_RATE = 0.9;
// the angle rate's clip (rad/s) and the longest the caught phase lasts (s)
const RATE_CLIP = 6, CAUGHT_MAX_S = 1.5;
// the throttle a gripping car takes per m/s under the speed plan
const GRIP_THROTTLE = 0.6;

const out: DriftOut = { steer: 0, throttle: 0, brake: 0, handbrake: 0, active: false,
  drifting: false };

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

/**
 * A new state.
 * @param seed the driver's seed (the wander's phase)
 * @returns the state
 */
export function newDriftState(seed = 1): DriftState {
  return { t: 0, side: 0, lastSide: 0, phase: 'grip', phaseT: 0, integ: 0, rate: 0, prev: 0,
    wander: 0, hold: 0, seed, angle: 0, aim: 0, inDrift: false, vWant: 0, kappa: 0, cross: 0,
    skill: 1, room: 1, hbT: -9, spinI: 0, lineErr: 0 };
}

/**
 * The angle to aim at: the event's, by the corner's curvature and the driver's skill.
 * @param ask the event's ask
 * @param kappaAbs 1/m
 * @returns rad
 */
export function aimAngle(ask: DriftAsk, kappaAbs: number): number {
  const share = clamp((kappaAbs - KAPPA_MIN) / (KAPPA_FULL - KAPPA_MIN), 0, 1);
  return ask.angle * (0.55 + 0.45 * clamp(ask.skill, 0, 1)) * share;
}

// THE SUSTAINABLE-ANGLE MAP (tools/scratch/cy-map.mjs, docs/specs/drift.md 10.8: the held slides of
// the race-spec S13 on the skid pan, R 22-45 m, 10-20 m/s): the angle is held from about
// GAINS.sVfull m/s (under sVfrom the rear has not the speed to stay slipping), and while the
// lateral acceleration it asks (v^2 / R) is under sAfull m/s2 (0.7 g); over it the share falls to
// sMin at sAzero.

/**
 * The share of the asked angle the car can sustain at a speed in a bend.
 * @param speed m/s
 * @param kappaAbs 1/m
 * @returns 0..1
 */
export function sustainShare(speed: number, kappaAbs: number): number {
  const fast = clamp((speed - GAINS.sVfrom) / (GAINS.sVfull - GAINS.sVfrom), 0, 1);
  const lateral = speed * speed * kappaAbs;
  const room = clamp(1 - (lateral - GAINS.sAfull) / (GAINS.sAzero - GAINS.sAfull), GAINS.sMin, 1);
  return fast * room;
}

/** What the phase machine reads. */
interface PhaseView {
  angle: number;
  aim: number;
  speed: number;
  vWant: number;
  active: boolean;
  skill: number;
  slack: boolean;
}

/**
 * From grip, a slide is begun when the angle is short of the aim, the bend asks and the speed is
 * near the plan.
 * @param mem the state
 * @param view what the machine reads
 */
function beginSlide(mem: DriftState, view: PhaseView): void {
  const asks = view.angle < INIT_FRAC * view.aim && view.aim > MIN_ANGLE;
  if (!asks || view.speed < SPEED_MIN * 1.3 || view.speed > OVER_START * view.vWant) return;
  mem.phase = view.skill > FEINT_SKILL ? 'feint' : 'init';
  mem.phaseT = mem.t;
}

/**
 * The slide is past what can be held: more than CATCH x the aim (a mistake being fed is not
 * caught yet) or a spin.
 * @param view what the machine reads
 * @returns true to catch it
 */
function overAngle(view: PhaseView): boolean {
  return (view.angle > CATCH * view.aim + CATCH_ADD && !view.slack) || view.angle > SPIN_ANGLE;
}

/**
 * The phase after the grip: feint -> init -> hold <-> caught.
 * @param mem the state
 * @param view what the machine reads
 */
function advancePhase(mem: DriftState, view: PhaseView): void {
  const held = mem.t - mem.phaseT, { angle, aim } = view;
  let next: DriftState['phase'] = mem.phase;
  if (mem.phase === 'feint' && held > GAINS.feintS) next = 'init';
  else if (mem.phase === 'init') {
    const early = angle + GAINS.initLead * mem.rate > INIT_DONE * aim;
    if (held > GAINS.initMax || early) next = 'hold';
  } else if (mem.phase === 'hold') {
    if (overAngle(view)) next = 'caught';
    else if (angle < MIN_ANGLE && held > 0.8) next = 'init';
  } else if (mem.phase === 'caught' && (angle < 0.9 * aim || held > CAUGHT_MAX_S)) next = 'hold';
  if (next !== mem.phase) {
    mem.phase = next;
    mem.phaseT = mem.t;
  }
}

/**
 * The phase machine, one step.
 * @param mem the state
 * @param view what the machine reads
 */
function phaseStep(mem: DriftState, view: PhaseView): void {
  const tooFast = view.speed > OVER_ABORT * view.vWant;
  if (!view.active || (tooFast && mem.phase !== 'grip')) {
    mem.phase = 'grip';
    if (!view.active) mem.integ = 0;
  } else if (mem.phase === 'grip') beginSlide(mem, view);
  else advancePhase(mem, view);
}

/**
 * The aimed angle: the bend's, held over a short dip in its curvature, wandering by skill, shaped
 * by where the car runs on the path.
 * @param mem the state (hold, wander, lastSide are kept)
 * @param ref the path and the plan
 * @param ask what the event asks
 * @param side the turn's side
 * @param dt s
 * @returns rad
 */
function aimNow(mem: DriftState, ref: DriftRef, ask: DriftAsk, side: number, dt: number,
  speed: number): number {
  const kappaAbs = Math.abs(ref.kappa);
  const flipped = kappaAbs > KAPPA_MIN && Math.sign(ref.kappa) !== mem.lastSide;
  if (kappaAbs > KAPPA_MIN) mem.lastSide = Math.sign(ref.kappa);
  const now = aimAngle(ask, kappaAbs) * (GAINS.aimMap ? sustainShare(speed, kappaAbs) : 1);
  mem.hold = flipped ? now : Math.max(now, mem.hold - dt * HOLD_FALL * ask.angle);
  const phase = mem.t * WANDER_RATE;
  mem.wander = (Math.sin(phase + mem.seed) + 0.6 * Math.sin(phase * 2.3 + 1.7 * mem.seed))
    * WANDER * (1 - clamp(ask.skill, 0, 1)) * WANDER_SHARE * clamp(ref.room ?? 1, 0, 1);
  if (mem.hold <= 0) return 0;
  return clamp(mem.hold + mem.wander - GAINS.kxa * ref.cross * side, AIM_LOW * mem.hold,
    AIM_HIGH * mem.hold);
}

/**
 * The aimed angle of the learner: the owner's slip at this place (ai/driftLearn.ts), as the angle
 * into the turn it is on.
 * @param mem the state (hold is kept)
 * @param learn the owner's targets
 * @param side the turn's side
 * @returns rad
 */
function learnAim(mem: DriftState, learn: LearnRef, side: number): number {
  mem.hold = Math.max(0, -side * learn.beta);
  return mem.hold;
}

/**
 * The line error of the slide, looking GAINS.drT s ahead: where the car will be across the road if
 * its course holds (the offset now plus the speed x the course's turn off the road), less the
 * owner's line there. Positive = the car is inside of it (the turn's side).
 * @param ref the path as given (the front axle's offset off the road's middle)
 * @param learn the owner's targets
 * @param slip the body's slip
 * @returns m (+ inside)
 */
function insideError(ref: DriftRef, learn: LearnRef, slip: Slip): number {
  const turn = ref.hHere === undefined ? 0 : Math.sin(wrap(slip.course - ref.hHere));
  const ahead = ref.cross + slip.speed * GAINS.drT * turn - learn.lineAhead;
  const dead = Math.sign(ahead) * Math.max(0, Math.abs(ahead) - learn.band);
  return clamp(slip.side * dead, -8, 8);
}

/** The body's slip as this step reads it. */
interface Slip {
  side: number;
  angle: number;
  front: number;
  course: number;
  speed: number;
}

/**
 * The body's slip: the drift angle, the front axle's slip direction and the course.
 * @param car the car
 * @param side the turn's side
 * @returns the slip
 */
function slipOf(car: AiCar, side: number): Slip {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const vLong = car.vx * cosH + car.vy * sinH, vLat = -car.vx * sinH + car.vy * cosH;
  const along = Math.max(1, Math.abs(vLong)) * (vLong < 0 ? -1 : 1);
  const beta = Math.atan2(vLat, along);
  return { side, angle: -side * beta,
    front: Math.atan2(vLat + car.yawRate * car.spec.lf, Math.abs(along)),
    course: car.heading + beta, speed: Math.hypot(car.vx, car.vy) };
}

// THE FEATHERED THROTTLE (docs/specs/drift.md 10.8, cy-panai.mjs SPIN): the throttle holds the
// rear wheelspin (the driven wheels' lead over the road, as a share of road speed) at
// GAINS.spinTarget (0.5: MEASURED at 12-18 m/s on R 30 with the auto box as it is: the angle held
// with the speed kept and the rev limiter not reached, where full throttle sits on it) - the way a
// driver feathers the pedal - and never more than the speed plan's own throttle allows once the
// car is well over the plan.
const SPIN_KP = 0.9, SPIN_KI = 0.8, SPIN_BASE = 0.45, SPIN_I_LOW = -0.4, SPIN_I_HIGH = 0.6;
const SPIN_OVER_PLAN = 1.15;

/**
 * The throttle of the feathered hold.
 * @param car the car
 * @param mem the state (its spinI is kept)
 * @param speed m/s
 * @param planned the speed plan's own throttle
 * @returns 0..1
 */
function feather(car: AiCar, mem: DriftState, speed: number, planned: number): number {
  const wheel = (car as AiCar & { wheelSpin?: number }).wheelSpin ?? 0;
  const err = GAINS.spinTarget - wheel / Math.max(5, speed);
  mem.spinI = clamp(mem.spinI + err * SPIN_KI * (1 / 120), SPIN_I_LOW, SPIN_I_HIGH);
  const spun = clamp(SPIN_BASE + SPIN_KP * err + mem.spinI, 0, 1);
  return speed > SPIN_OVER_PLAN * mem.vWant ? Math.min(spun, planned) : spun;
}

/**
 * The controls of the held slide (the law above), before the phase's own.
 * @param car the car
 * @param ref the path and the plan
 * @param mem the state
 * @param slip the body's slip
 * @returns the steer (rad at the wheels), the throttle, the path term and the speed plan
 */
function holdControls(car: AiCar, ref: DriftRef, mem: DriftState, slip: Slip) {
  const { side, angle, front, course, speed } = slip, aim = mem.aim;
  const pathRaw = GAINS.kPath * wrap(ref.hAhead - course)
    + Math.atan2(-1.2 * ref.cross, speed + 2);
  // the path term is a small correction round the countersteer: never past the front slip the
  // tyre can use, and never turning in further while the angle is well over the aim
  const room = angle > aim * GAINS.pathCut ? 0 : GAINS.pathMax;
  const path = side * clamp(side * pathRaw, -GAINS.pathMax, room);
  const damp = GAINS.kr * (car.yawRate - speed * ref.kappa);
  const steer = front + path - damp - GAINS.ki * mem.integ
    - side * (GAINS.kb * (angle - aim) + GAINS.kbd * mem.rate);
  const plan = ref.vWant * Math.max(0.5, 1 + GAINS.kx * ref.cross * side + clamp(GAINS.drS * mem.lineErr, -GAINS.drCap, GAINS.drCap));
  const gap = plan - speed, gain = gap > 0 ? 1 : OVER_SPEED_K;
  let throttle = clamp(GAINS.thr0 + GAINS.kv * gain * gap + GAINS.kd * (aim - angle)
    - GAINS.kdd * mem.rate + GAINS.drH * mem.lineErr, 0, 1);
  const short = angle < FLOOR_ANGLE * aim && speed < OVER_FLOOR * ref.vWant;
  if (mem.phase === 'hold' && short) throttle = Math.max(throttle, GAINS.thrFloor);
  if (GAINS.spinTarget > 0 && mem.phase === 'hold') throttle = feather(car, mem, speed, throttle);
  (globalThis as { DRDBG?: object }).DRDBG = { pathRaw, path, front, damp, angleTerm: -side * (GAINS.kb * (angle - aim) + GAINS.kbd * mem.rate), thrBase: GAINS.thr0 + GAINS.kv * gain * gap, thrAngle: GAINS.kd * (aim - angle), plan, cross: ref.cross, hAhead: ref.hAhead, course };
  return { steer, throttle, path, plan };
}

// THE HANDBRAKE (owner 12-15: a driver's tool, used by skill; docs/specs/drift.md 10.8). A pull to
// START a slide only in a tight bend (radius under GAINS.hbR) at a speed it can take (HB_V_MIN to
// HB_V_MAX m/s: a long pull spun the car at 15-20 m/s, round 4), as long as GAINS.hbStart s less
// the skilled driver's share, and while the angle is under HB_UNTIL of the aim. A short pull
// mid-slide to ADD ANGLE when the angle is under GAINS.hbAdd of the aim, the road has room, and
// GAINS.hbGap s have passed since the last: GAINS.hbPulse s less the skill's share. The catch is
// the hold's own law (the countersteer) once released.
const HB_V_MIN = 11, HB_V_MAX = 21, HB_SKILL_SHORT = 0.4, HB_ROOM = 0.5;

/**
 * The handbrake of the start of a slide: 1 for a rear-drive car in a tight bend, briefly.
 * @param car the car
 * @param mem the state
 * @param slip the body's slip
 * @returns 0 or 1
 */
function startPull(car: AiCar, mem: DriftState, slip: Slip): number {
  const tight = Math.abs(mem.kappa) * GAINS.hbR > 1;
  const length = GAINS.hbStart * (1 - HB_SKILL_SHORT * mem.skill);
  const fits = slip.speed >= HB_V_MIN && slip.speed <= HB_V_MAX;
  const pull = tight && fits && (car.spec.drive ?? 1) < 0.5 && mem.t - mem.phaseT < length
    && slip.angle < HB_UNTIL * mem.aim;
  if (pull && mem.hbT < mem.phaseT) mem.hbT = mem.t;
  return pull ? 1 : 0;
}

/**
 * The handbrake of a held slide: a short pull to add angle.
 * @param car the car
 * @param mem the state
 * @param slip the body's slip
 * @returns 0 or 1
 */
function holdPull(car: AiCar, mem: DriftState, slip: Slip): number {
  if (!GAINS.hbMode || (car.spec.drive ?? 1) >= 0.5) return 0;
  const length = GAINS.hbPulse * (1 - HB_SKILL_SHORT * mem.skill);
  if (mem.t - mem.hbT < length) return 1;
  const short = mem.phase === 'hold' && slip.angle < GAINS.hbAdd * mem.aim && mem.aim > MIN_ANGLE;
  const fits = slip.speed >= HB_V_MIN && slip.speed <= HB_V_MAX && mem.room >= HB_ROOM;
  if (!short || !fits || mem.t - mem.hbT < GAINS.hbGap) return 0;
  mem.hbT = mem.t;
  return 1;
}

/**
 * The controls of the phase: the held slide's, or the start's, the catch's, the grip's.
 * @param car the car
 * @param mem the state
 * @param slip the body's slip
 * @param hold the held slide's controls (holdControls)
 * @returns the steer (rad at the wheels), the throttle and the handbrake
 */
function phaseControls(car: AiCar, mem: DriftState, slip: Slip,
  hold: ReturnType<typeof holdControls>) {
  const lock = car.spec.steerMax || 0.56, { side } = slip;
  if (mem.phase === 'feint') return { steer: -side * FEINT_LOCK * lock, throttle: 0, handbrake: 0 };
  if (mem.phase === 'caught') return { steer: slip.front, throttle: 0, handbrake: 0 };
  if (mem.phase === 'grip') {
    const gap = hold.plan - slip.speed;
    return { steer: hold.path, throttle: gap > 0 ? Math.min(1, gap * GRIP_THROTTLE) : 0,
      handbrake: 0 };
  }
  if (mem.phase !== 'init') {
    return { steer: hold.steer, throttle: hold.throttle, handbrake: holdPull(car, mem, slip) };
  }
  if (GAINS.hbMode) {
    const power = slip.speed > GAINS.powerOver * hold.plan ? 0 : 1;
    return { steer: side * GAINS.initLock * lock, throttle: power,
      handbrake: startPull(car, mem, slip) };
  }
  const early = mem.t - mem.phaseT < GAINS.hbPull && slip.angle < HB_UNTIL * mem.aim;
  // (over the plan the start's power would carry the slide wide: the handbrake and the lock do it)
  const power = slip.speed > GAINS.powerOver * hold.plan ? 0 : 1;
  return { steer: side * GAINS.initLock * lock, throttle: power,
    handbrake: early && (car.spec.drive ?? 1) < 0.5 ? 1 : 0 };
}

// the reference as the learner reads it: the path error is the error to the owner's line, less the
// tolerance band (a driver lets a small error go)
const target: DriftRef = { hAhead: 0, cross: 0, kappa: 0, vWant: 0 };

/**
 * The reference the controller works to: the given one, or (with the owner's targets) one whose
 * path error is the error to his line, less the tolerance band.
 * @param ref the path and the plan
 * @returns the reference (shared when it is changed: read before the next call)
 */
function onTarget(ref: DriftRef): DriftRef {
  const learn = ref.learn;
  if (!learn) return ref;
  Object.assign(target, ref);
  const error = ref.cross - learn.line;
  target.cross = Math.sign(error) * Math.max(0, Math.abs(error) - learn.band);
  return target;
}

/**
 * The side of the turn: the owner's slip says which way he was turned, else the path's.
 * @param ref the reference
 * @param path the path's side
 * @returns +1 / -1 (0 when none yet)
 */
function ownerSide(ref: DriftRef, path: number): number {
  return ref.learn && Math.abs(ref.learn.beta) > MIN_ANGLE ? -Math.sign(ref.learn.beta) : path;
}

/**
 * The handbrake: at the owner's places (and in a mistake) for a rear-drive car, else the own.
 * @param ref the reference
 * @param car the car
 * @param own the phase's own handbrake
 * @returns 0 or 1
 */
function ownerHand(ref: DriftRef, car: AiCar, own: number): number {
  const learn = ref.learn;
  if (!learn || !(GAINS.lnHand || learn.kind === 'hand')) return own;
  if ((car.spec.drive ?? 1) >= 0.5) return own;
  return GAINS.lnHand > 1 ? Math.max(own, learn.hand) : learn.hand;
}

/**
 * One step of the controller.
 * @param car the car
 * @param ref the path and the plan
 * @param ask what the event asks and the driver's skill
 * @param mem the controller's state
 * @param dt the step, s
 * @returns the controls (shared: read before the next call)
 */
export function driftStep(car: AiCar, given: DriftRef, ask: DriftAsk, mem: DriftState,
  dt: number): DriftOut {
  const ref = onTarget(given);
  mem.t += dt;
  mem.vWant = ref.vWant;
  mem.kappa = ref.kappa;
  mem.cross = ref.cross;
  mem.skill = clamp(ask.skill, 0, 1);
  mem.room = ref.room ?? 1;
  const kappaAbs = Math.abs(ref.kappa);
  // the turn's side: the path's, kept through a straight so a slide in progress is not flipped
  if (kappaAbs > KAPPA_MIN) mem.side = Math.sign(ref.kappa);
  // (the owner's slip says which way he was turned: the bend the slide is in)
  mem.side = ownerSide(ref, mem.side);
  const side = mem.side || 1, slip = slipOf(car, side);
  mem.angle = slip.angle;
  mem.rate += (clamp((slip.angle - mem.prev) / dt, -RATE_CLIP, RATE_CLIP) - mem.rate)
    * Math.min(1, dt / GAINS.rateTau);
  mem.prev = slip.angle;
  mem.aim = ref.learn ? learnAim(mem, ref.learn, side)
    : aimNow(mem, ref, ask, side, dt, slip.speed);
  mem.lineErr = GAINS.drLine && ref.learn && mem.phase === 'hold'
    ? insideError(given, ref.learn, slip) : 0;
  if (mem.lineErr) mem.aim = Math.max(0, mem.aim + clamp(GAINS.drA * mem.lineErr,
    -GAINS.drMax, GAINS.drMax));
  out.active = slip.speed > SPEED_MIN && (kappaAbs > KAPPA_MIN || mem.hold > 0.15 * ask.angle);
  phaseStep(mem, { angle: slip.angle, aim: mem.aim, speed: slip.speed, vWant: ref.vWant,
    active: out.active, skill: clamp(ask.skill, 0, 1), slack: !!ref.learn?.slack });
  mem.inDrift = out.active && slip.angle > Math.max(MIN_ANGLE, 0.5 * mem.aim);
  mem.integ = clamp(mem.integ + ref.cross * dt, -GAINS.iMax, GAINS.iMax);
  const lock = car.spec.steerMax || 0.56;
  const hold = holdControls(car, ref, mem, slip);
  const { steer, throttle, handbrake: own } = phaseControls(car, mem, slip, hold);
  const handbrake = ownerHand(ref, car, own);
  out.steer = clamp(steer / lock, -1, 1);
  out.throttle = throttle;
  out.brake = 0;
  out.handbrake = handbrake;
  out.drifting = out.active && mem.phase !== 'grip';
  Object.assign((globalThis as { DRDBG?: object }).DRDBG ?? {}, { oSteer: out.steer, oThr: out.throttle, oHb: out.handbrake, drifting: out.drifting });
  return out;
}
