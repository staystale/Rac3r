// missions/lessonskid.ts - LESSON 1, SKID CONTROL (?advlessons2): down the road at 40 mph, brake
// AFTER the white line, steer round the cone and stop short of the barrier; then, on the wet pan,
// get the back out and catch the slide, twice. PURE (the node check runs it on the car physics).
// The numbers are in NUM (advanced.ts), the places in SKID_LAY (lessonlay.ts).
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { conesDown, failLesson, holdFor, say, slipOf, speedOf } from './lessoncore.ts';
import { SKID_LAY } from './lessonlay.ts';

// s of braking before the line that is too early; m before the line that is the last chance to ask
// for more speed; the cone's warning, m ahead of it; s with no slide while moving before the nudge
const EARLY_HOLD_S = 0.3, FOOT_M = 22, CONE_WARN_M = 20, IDLE_S = 4;
// s the front wheels are locked before the teacher says so
const LOCKED_S = 0.25;

/** The part before the line: the foot down, and no brake before the line. */
function stepRunUp(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  const isEarly = sample.brake >= NUM.BRAKE_PEDAL && speed > NUM.L1_EARLY_MPS
    && sample.y < SKID_LAY.lineY;
  // (a dab of the brake before the line: told at once, before it is long enough to fail)
  if (isEarly) say(state, 'lesSkidEarly', true, 4);
  if (holdFor(state, 'early', isEarly, sample.dt) >= EARLY_HOLD_S) failLesson(state, 'early');
  if (sample.y > SKID_LAY.lineY - FOOT_M && speed < NUM.L1_LINE_MPS && sample.throttle < 0.9) {
    say(state, 'lesSkidFoot');
  }
  const wasNorth = (mem.lastY ?? sample.y) < SKID_LAY.lineY;
  mem.lastY = sample.y;
  if (!wasNorth || sample.y < SKID_LAY.lineY || sample.vy <= 0
    || Math.abs(sample.x - SKID_LAY.x) > 6) return;
  if (speed < NUM.L1_LINE_MPS) {
    failLesson(state, 'slow');
    return;
  }
  mem.armed = 1;
  mem.armedAt = state.t;
  mem.lineMps = speed;
  say(state, 'lesSkidBrake', true);
}

/** The ways the stop is lost: the brake late, a cone, the barrier, a spin. */
function stopFails(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, since = state.t - mem.armedAt;
  if (sample.brake >= NUM.BRAKE_PEDAL && mem.braked === undefined) mem.braked = since;
  if (mem.braked === undefined && since > NUM.REACT_S) failLesson(state, 'late');
  if (sample.knocked[0]) failLesson(state, 'cone');
  if (conesDown(sample, 1) > 0 || sample.y > SKID_LAY.barrierY + 2) failLesson(state, 'barrier');
  if (holdFor(state, 'spinStop', slipOf(sample) >= NUM.SPIN_RAD && speed > NUM.SPIN_MPS,
    sample.dt) >= NUM.SKID_SPIN_S) failLesson(state, 'spin');
}

/** The stop: brake in time, round the cone, short of the barrier. */
function stepStop(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, since = state.t - mem.armedAt;
  stopFails(state, sample, speed);
  if (sample.y > SKID_LAY.coneY + 1) mem.passed = 1;
  if (mem.passed !== 1 && sample.y > SKID_LAY.coneY - CONE_WARN_M) say(state, 'lesSkidCone');
  if (holdFor(state, 'locked', !!sample.frontLocked && mem.passed !== 1, sample.dt) > LOCKED_S) {
    say(state, 'lesSkidLocked', false, 4);
  }
  if (holdFor(state, 'still', speed < NUM.STILL_MPS, sample.dt) >= NUM.STILL_S && since > 1) {
    mem.stopped = 1;
    mem.armed = 0;
    say(state, 'lesSkidStopped', true);
    say(state, 'lesSkidSlide');
  }
}

/** The words of the slide, from what the car does. */
function slideCoach(state: LessonState, slip: number, speed: number, isSliding: boolean): void {
  const { mem } = state, slideS = state.mem.slide ?? 0;
  if (slideS > 0.15 && mem.started !== 1) {
    mem.started = 1;
    say(state, 'lesSkidInto', false, 5);
  }
  const idleS = holdFor(state, 'idle', !isSliding && speed > NUM.SKID_MIN_MPS + 1, 0);
  if (idleS > IDLE_S) say(state, 'lesSkidPower', false, 12);
  if (slip > 0.9 && speed > NUM.SPIN_MPS) say(state, 'lesSkidCounter', false, 4);
}

/** The slide: get the back out, steer into it, catch it; twice. */
function stepSlide(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, slip = slipOf(sample);
  const isSliding = slip >= NUM.SLIDE_RAD && speed >= NUM.SKID_MIN_MPS;
  const slideS = holdFor(state, 'slide', isSliding, sample.dt);
  holdFor(state, 'idle', !isSliding && speed > NUM.SKID_MIN_MPS + 1, sample.dt);
  slideCoach(state, slip, speed, isSliding);
  mem.peak = Math.max(mem.peak ?? 0, slip);
  if (holdFor(state, 'spin', slip >= NUM.SPIN_RAD && speed > NUM.SPIN_MPS, sample.dt)
    >= NUM.SKID_SPIN_S) failLesson(state, 'spin');
  const calmS = holdFor(state, 'calm', mem.started === 1 && slip < NUM.SKID_CALM_RAD
    && speed >= NUM.SPIN_MPS, sample.dt);
  if (calmS >= NUM.SKID_CALM_S) {
    mem.catches = (mem.catches ?? 0) + 1;
    mem.started = 0;
    mem.peak = 0;
    // (the last catch ends the lesson: its praise is said then)
    if (mem.catches < NUM.L1_CATCHES) say(state, 'lesSkidCaught1', true);
  } else if (slideS >= NUM.SKID_LONG_S) {
    failLesson(state, mem.peak >= NUM.SPIN_RAD ? 'spin' : 'notcaught');
  }
}

/**
 * One step of lesson 1.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepSkidTwo(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = speedOf(sample);
  if (mem.armed !== 1 && mem.stopped !== 1) stepRunUp(state, sample, speed);
  else if (mem.stopped !== 1) stepStop(state, sample, speed);
  else stepSlide(state, sample, speed);
  if ((mem.catches ?? 0) >= NUM.L1_CATCHES && mem.stopped === 1) state.done = true;
}

/** @returns the sheet's lines for lesson 1 */
export function skidTwoLines(state: LessonState): LessonLine[] {
  const { mem, fail } = state, isStopFail = !!fail && ['early', 'slow', 'late', 'cone', 'barrier']
    .includes(fail.key);
  const stop = mem.stopped === 1 ? 'STOPPED' : isStopFail ? fail!.why : 'NOT YET';
  const speedText = mem.lineMps === undefined ? '-' : Math.round(mem.lineMps / 0.44704) + ' MPH';
  const catches = mem.catches ?? 0;
  const slowLine: LessonLine[] = fail?.key === 'notcaught' ? [{ label: 'CATCH IT WITHIN '
    + NUM.SKID_LONG_S + ' S', ok: false, value: 'STILL SLIDING' }] : [];
  return [{ label: 'SPEED AT THE LINE', ok: mem.lineMps !== undefined,
    value: speedText + ' (' + Math.round(NUM.L1_LINE_MPS / 0.44704) + ' NEEDED)' },
  { label: 'BRAKE AFTER THE LINE, STOP', ok: mem.stopped === 1, value: stop },
  { label: 'SLIDES CAUGHT', ok: catches >= NUM.L1_CATCHES,
    value: catches + ' OF ' + NUM.L1_CATCHES }, ...slowLine];
}
