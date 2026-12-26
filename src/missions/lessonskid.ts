// missions/lessonskid.ts - LESSON 1, SKID CONTROL (?advlessons2): down the road at 40 mph, brake
// AFTER the white line, steer round the cone and stop short of the barrier; then, on the wet pan,
// get the back out and catch the slide, twice. PURE (the node check runs it on the car physics).
// The numbers are in NUM (advanced.ts), the places in SKID_LAY (lessonlay.ts).
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { MPS_PER_MPH, coach, conesDown, failLesson, holdFor, say, slipOf, speedOf }
  from './lessoncore.ts';
import { SKID_LAY } from './lessonlay.ts';
import type { CueIdea } from './instructorlines.ts';

// s of braking before the line that is too early; m before the line that is the last chance to ask
// for more speed; the cone's warning, m ahead of it; s with no slide while moving before the nudge
const EARLY_HOLD_S = 0.3, FOOT_M = 22, CONE_WARN_M = 20, IDLE_S = 4;
// s the front wheels are locked before the teacher says so
const LOCKED_S = 0.25;
// PART OF IT RIGHT (the near tips): this close to the speed, m/s; braked this near the line, m; the
// pedal pressed at all; the slide nearly settled, s
const NEAR_LINE_MPS = 3 * MPS_PER_MPH, NEAR_EARLY_M = 6, TOUCH_PEDAL = 0.1, NEAR_CALM_S = 0.2;
// s into a slide before the half that is missing is named; the pedal that is off the gas
const HALF_SLIDE_S = 1.2, GAS_OFF = 0.2;
// the speed at the barrier that was nearly a stop, m/s
const NEAR_STOP_MPS = 8;

/** The part before the line: the foot down, and no brake before the line. */
function stepRunUp(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  const isEarly = sample.brake >= NUM.BRAKE_PEDAL && speed > NUM.L1_EARLY_MPS
    && sample.y < SKID_LAY.lineY;
  // (a dab of the brake before the line: told at once, before it is long enough to fail)
  if (isEarly) say(state, 'lesSkidEarly', true, 4);
  if (holdFor(state, 'early', isEarly, sample.dt) >= EARLY_HOLD_S) {
    failLesson(state, 'early', SKID_LAY.lineY - sample.y < NEAR_EARLY_M ? 'lesHalfEarly' : null);
  }
  if (sample.y > SKID_LAY.lineY - FOOT_M && speed < NUM.L1_LINE_MPS && sample.throttle < 0.9) {
    say(state, 'lesSkidFoot', false, 1);
  }
  const wasNorth = (mem.lastY ?? sample.y) < SKID_LAY.lineY;
  mem.lastY = sample.y;
  if (!wasNorth || sample.y < SKID_LAY.lineY || sample.vy <= 0
    || Math.abs(sample.x - SKID_LAY.x) > 6) return;
  if (speed < NUM.L1_LINE_MPS) {
    mem.slowMps = speed;
    failLesson(state, 'slow', speed > NUM.L1_LINE_MPS - NEAR_LINE_MPS ? 'lesHalfSpeed' : null,
      Math.floor(speed / MPS_PER_MPH) + ' MPH');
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
  if (sample.brake > TOUCH_PEDAL) mem.touched = 1;
  if (mem.braked === undefined && since > NUM.REACT_S) {
    failLesson(state, 'late', mem.touched === 1 ? 'lesHalfBrake' : null);
  }
  // (braked in time, and did not steer)
  if (sample.knocked[0]) failLesson(state, 'cone', mem.braked === undefined ? null
    : 'lesHalfSteer');
  if (conesDown(sample, 1) > 0 || sample.y > SKID_LAY.barrierY + 2) {
    failLesson(state, 'barrier', speed < NEAR_STOP_MPS ? 'lesHalfStop' : null);
  }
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
    say(state, 'lesSkidLocked', false, 1);
  }
  if (holdFor(state, 'still', speed < NUM.STILL_MPS, sample.dt) >= NUM.STILL_S && since > 1) {
    mem.stopped = 1;
    mem.armed = 0;
    say(state, 'lesSkidStopped', true);
    say(state, 'lesSkidSlide');
  }
}

/** The words of the slide, from what the car does. */
function slideCoach(state: LessonState, slip: number, speed: number, isSliding: boolean,
  throttle: number): void {
  const { mem } = state, slideS = state.mem.slide ?? 0;
  if (slideS > 0.15 && mem.started !== 1) {
    mem.started = 1;
    say(state, 'lesSkidInto', false, 1);
  }
  const idleS = holdFor(state, 'idle', !isSliding && speed > NUM.SKID_MIN_MPS + 1, 0);
  if (idleS > IDLE_S) say(state, 'lesSkidPower', false, 12);
  if (slip > 0.9 && speed > NUM.SPIN_MPS) say(state, 'lesSkidCounter', false, 1);
  // (one half done: sliding with the gas still on, or off the gas and still not straight)
  else if (slideS > HALF_SLIDE_S) coach(state, throttle > GAS_OFF ? 'lesNearLift' : 'lesNearSteer');
}

/** @returns the tip of a lost slide that had part of it right: nearly settled, or one caught */
function nearCatch(state: LessonState): CueIdea | null {
  if (state.mem.nearCalm === 1) return 'lesHalfCalm';
  return (state.mem.catches ?? 0) > 0 ? 'lesHalfCatch' : null;
}

/** The slide: get the back out, steer into it, catch it; twice. */
function stepSlide(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, slip = slipOf(sample);
  const isSliding = slip >= NUM.SLIDE_RAD && speed >= NUM.SKID_MIN_MPS;
  const slideS = holdFor(state, 'slide', isSliding, sample.dt);
  holdFor(state, 'idle', !isSliding && speed > NUM.SKID_MIN_MPS + 1, sample.dt);
  slideCoach(state, slip, speed, isSliding, sample.throttle);
  mem.peak = Math.max(mem.peak ?? 0, slip);
  if (holdFor(state, 'spin', slip >= NUM.SPIN_RAD && speed > NUM.SPIN_MPS, sample.dt)
    >= NUM.SKID_SPIN_S) failLesson(state, 'spin', nearCatch(state));
  const calmS = holdFor(state, 'calm', mem.started === 1 && slip < NUM.SKID_CALM_RAD
    && speed >= NUM.SPIN_MPS, sample.dt);
  if (calmS >= NEAR_CALM_S) mem.nearCalm = 1;
  if (calmS >= NUM.SKID_CALM_S) {
    mem.catches = (mem.catches ?? 0) + 1;
    mem.started = 0;
    mem.peak = 0;
    mem.nearCalm = 0;
    // (the last catch ends the lesson: its praise is said then)
    if (mem.catches < NUM.L1_CATCHES) say(state, 'lesSkidCaught1', true);
  } else if (slideS >= NUM.SKID_LONG_S) {
    failLesson(state, mem.peak >= NUM.SPIN_RAD ? 'spin' : 'notcaught', nearCatch(state));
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
  const stop = mem.stopped === 1 ? 'STOPPED' : isStopFail ? fail!.rule : 'NOT YET';
  const lineMps = mem.lineMps ?? mem.slowMps;
  const speedText = lineMps === undefined ? '-' : Math.floor(lineMps / MPS_PER_MPH) + ' MPH';
  const catches = mem.catches ?? 0;
  const slowLine: LessonLine[] = fail?.key === 'notcaught' ? [{ label: 'CATCH IT WITHIN '
    + NUM.SKID_LONG_S + ' S', ok: false, value: 'STILL SLIDING' }] : [];
  return [{ label: 'SPEED AT THE LINE', ok: mem.lineMps !== undefined,
    value: speedText + ' (' + Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH) + ' NEEDED)' },
  { label: 'BRAKE AFTER THE LINE, STOP', ok: mem.stopped === 1, value: stop },
  { label: 'SLIDES CAUGHT', ok: catches >= NUM.L1_CATCHES,
    value: catches + ' OF ' + NUM.L1_CATCHES }, ...slowLine];
}
