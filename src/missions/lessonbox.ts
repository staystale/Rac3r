// missions/lessonbox.ts - LESSON 2, HANDBRAKE TURNS (?advlessons2): in through the gate of a coned
// box, spin round with the handbrake, out of the same gate nose first; to the left, then to the
// right, against the clock. PURE (the node check runs it on the car physics). The numbers are in
// NUM (advanced.ts), the places in BOX_LAY (lessonlay.ts).
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { MPS_PER_MPH, coach, conesDown, failLesson, holdFor, say, speedOf, turnBetween }
  from './lessoncore.ts';
import type { CueIdea } from './instructorlines.ts';
import { BOX_LAY } from './lessonlay.ts';

// the turns' signs: the first is to the left (the heading falls), the second to the right
const TURN_SIGN = [-1, 1];
// rad of turn at which the way out is called
const OUT_CALL_RAD = 1.6;
// PART OF IT RIGHT: this close to the speed of a pull, m/s; the pull is over after this, s; the
// pedal that is off the gas; a turn that has stopped, rad/s for so many s; a turn that began
// and one well on its way, rad; the nose this near to straight at the gate, rad
const NEAR_PULL_MPS = 1, PULL_OVER_S = 1.5, GAS_OFF = 0.2, TURN_DEAD_RADS = 0.4, DEAD_S = 0.5;
const SOME_TURN_RAD = 0.5, NEAR_TURN_RAD = 1, NEAR_NOSE_RAD = 1.4, DEG_PER_RAD = 180 / Math.PI;

/** @returns whether the car is in the gate's width at this y */
const isInGate = (sample: LessonSample): boolean =>
  Math.abs(sample.y - BOX_LAY.y) < BOX_LAY.gateHalfM + 0.5;

/** The way in: the speed through the gate, and the call to turn. */
function stepIn(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, wasOut = (mem.lastX ?? sample.x) < BOX_LAY.gateX;
  if (!wasOut || sample.x < BOX_LAY.gateX || !isInGate(sample) || sample.vx <= 0) return;
  mem.stage = 1;
  mem.gateMps = speed;
  if (speed < NUM.L2_GATE_MPS) say(state, FIX.lessonpath ? 'lesHbFasterP' : 'lesHbFaster', true, 6);
  const turn = mem.turns ?? 0;
  say(state, turn === 0 ? 'lesHbLeft' : 'lesHbRight', true, 20);
  mem.armedFor = turn;
}

/** The half that is missing after the pull: the gas, or the steering held over. */
function halfCoach(state: LessonState, sample: LessonSample, size: number): void {
  const { mem } = state, isGas = sample.throttle > GAS_OFF;
  if (isGas) mem.gasS = (mem.gasS ?? 0) + sample.dt;
  const deadS = holdFor(state, 'dead', Math.abs(sample.yawRate) < TURN_DEAD_RADS
    && size < NUM.L2_MIN_RAD, sample.dt);
  if (state.t - mem.pulledAt < PULL_OVER_S || size >= OUT_CALL_RAD) return;
  if (!isGas) coach(state, 'lesNearGas');
  else if (deadS > DEAD_S) coach(state, size > NEAR_TURN_RAD ? 'lesNearTurn' : 'lesNearLock');
}

/** @returns the tip of a turn that did not get out in time, from the part that was right */
function outTip(state: LessonState): CueIdea | null {
  const { mem } = state, size = Math.abs(mem.turned ?? 0);
  if (size >= NUM.L2_MIN_RAD) return 'lesHalfOut';
  if ((mem.gasS ?? 0) < 1) return 'lesHalfGas';
  return size > SOME_TURN_RAD ? 'lesHalfTurn' : null;
}

/** The pull of the handbrake: fast enough it starts the turn, too slow is told. */
function stepPull(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  if (sample.handbrake < NUM.HB_PEDAL || sample.x <= BOX_LAY.gateX) return;
  // (?lessonpath: a pull outside the painted zone does not count: told, no fail, the clock runs on)
  if (FIX.lessonpath && Math.abs(sample.x - BOX_LAY.pullX) > BOX_LAY.zoneM) {
    say(state, 'lesHbZone', true, 6);
    return;
  }
  if (speed >= NUM.L2_PULL_MPS) {
    Object.assign(mem, { pulled: 1, pulledAt: state.t, lastH: sample.heading, turned: 0,
      gasS: 0 });
    say(state, 'lesHbCounter', true, 3);
    return;
  }
  const isNear = speed > NUM.L2_PULL_MPS - NEAR_PULL_MPS;
  const lastS = Math.max(mem['said-lesNearPull'] ?? -99, mem['said-lesHbFaster'] ?? -99,
    mem['said-lesHbFasterP'] ?? -99);
  const slow: CueIdea = FIX.lessonpath ? 'lesHbFasterP' : 'lesHbFaster';
  if (state.t - lastS > 6) say(state, isNear ? 'lesNearPull' : slow, true, 6);
}

/** The turn: the pull, the heading's turn, the way round. */
function stepTurn(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  if (mem.pulled !== 1) {
    stepPull(state, sample, speed);
    return;
  }
  mem.turned += turnBetween(mem.lastH, sample.heading);
  mem.lastH = sample.heading;
  const turn = mem.turns ?? 0, size = Math.abs(mem.turned);
  halfCoach(state, sample, size);
  if (size >= OUT_CALL_RAD) say(state, FIX.lessonpath ? 'lesHbOutP' : 'lesHbOut', true, 20);
  if (size > NUM.L2_MIN_RAD && Math.sign(mem.turned) !== TURN_SIGN[turn]) failLesson(state, 'way');
  else if (size > NUM.L2_MAX_RAD) {
    // (round and past the gate: the turn was there, and the way out was not taken)
    failLesson(state, 'spun', null, Math.ceil(size * DEG_PER_RAD) + ' DEG');
  }
  else if (state.t - mem.pulledAt > NUM.L2_OUT_S) failLesson(state, 'out', outTip(state));
}

/** The way out: the gate line crossed westward, nose first. */
function stepOut(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  const isAcross = (mem.lastX ?? sample.x) >= BOX_LAY.gateX && sample.x < BOX_LAY.gateX
    && isInGate(sample);
  if (!isAcross) return;
  if (Math.abs(mem.turned ?? 0) < NUM.L2_MIN_RAD) {
    // (?lessonpath: out of the gate with no turn counted: the way in is open again)
    if (FIX.lessonpath) mem.stage = 0;
    return;
  }
  const offRad = Math.abs(turnBetween(sample.heading, Math.PI));
  if (offRad > NUM.L2_OUT_RAD || sample.vx > 0) {
    failLesson(state, 'nose', offRad < NEAR_NOSE_RAD ? 'lesHalfNose' : null,
      Math.ceil(offRad * DEG_PER_RAD) + ' DEG');
    return;
  }
  mem.turns = (mem.turns ?? 0) + 1;
  mem.stage = 0;
  mem.pulled = 0;
  mem.turned = 0;
  if (mem.turns >= TURN_SIGN.length) {
    state.done = true;
    return;
  }
  // (?lessonpath: the count is said at once, "1 OF 2 DONE")
  say(state, FIX.lessonpath ? 'lesHbOneOf' : 'lesHbBack', true);
}

/**
 * One step of lesson 2.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepBoxTwo(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = speedOf(sample);
  if (state.t > NUM.L2_TIME_S) failLesson(state, 'time', mem.turns === 1 ? 'lesHalfTime' : null);
  if (state.t > NUM.L2_TIME_S - NUM.L2_WARN_S) say(state, 'lesHbTime');
  const down = conesDown(sample);
  if (down > NUM.L2_CONES_MAX) failLesson(state, 'cones', null, String(down));
  else if (down === NUM.L2_CONES_MAX) coach(state, 'lesNearHbCone');
  if (mem.stage !== 1) stepIn(state, sample, speed);
  else {
    stepTurn(state, sample, speed);
    stepOut(state, sample);
  }
  mem.lastX = sample.x;
}

/** @returns the sheet's lines for lesson 2 */
export function boxTwoLines(state: LessonState): LessonLine[] {
  const { mem } = state, turns = mem.turns ?? 0;
  const gate = mem.gateMps === undefined ? '-' : Math.round(mem.gateMps / MPS_PER_MPH) + ' MPH IN';
  const word = (isDone: boolean): string => (isDone ? 'OUT THE GATE' : 'NOT YET');
  const key = state.fail?.key;
  const outLine: LessonLine[] = key === 'out' || key === 'nose' ? [{ label: 'OUT IN '
    + NUM.L2_OUT_S + ' S, NOSE FIRST', ok: false, value: key === 'out' ? 'NOT OUT IN TIME'
    : 'NOT STRAIGHT' }] : [];
  return [{ label: 'TURN TO THE LEFT', ok: turns >= 1, value: word(turns >= 1) },
    { label: 'TURN TO THE RIGHT', ok: turns >= 2, value: word(turns >= 2) },
    { label: 'TIME', ok: !state.fail || state.fail.key !== 'time',
      value: state.t.toFixed(0) + ' S OF ' + NUM.L2_TIME_S + ' (' + gate + ')' }, ...outLine];
}
