// missions/lessonbox.ts - LESSON 2, HANDBRAKE TURNS (?advlessons2): in through the gate of a coned
// box, spin round with the handbrake, out of the same gate nose first; to the left, then to the
// right, against the clock. PURE (the node check runs it on the car physics). The numbers are in
// NUM (advanced.ts), the places in BOX_LAY (lessonlay.ts).
import { NUM } from './advanced.ts';
import type { LessonLine, LessonSample, LessonState } from './advanced.ts';
import { conesDown, failLesson, say, speedOf, turnBetween } from './lessoncore.ts';
import { BOX_LAY } from './lessonlay.ts';

// the turns' signs: the first is to the left (the heading falls), the second to the right
const TURN_SIGN = [-1, 1];
// rad of turn at which the way out is called
const OUT_CALL_RAD = 1.6;

/** @returns whether the car is in the gate's width at this y */
const isInGate = (sample: LessonSample): boolean =>
  Math.abs(sample.y - BOX_LAY.y) < BOX_LAY.gateHalfM + 0.5;

/** The way in: the speed through the gate, and the call to turn. */
function stepIn(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state, wasOut = (mem.lastX ?? sample.x) < BOX_LAY.gateX;
  if (!wasOut || sample.x < BOX_LAY.gateX || !isInGate(sample) || sample.vx <= 0) return;
  mem.stage = 1;
  mem.gateMps = speed;
  if (speed < NUM.L2_GATE_MPS) say(state, 'lesHbFaster', true, 6);
  const turn = mem.turns ?? 0;
  say(state, turn === 0 ? 'lesHbLeft' : 'lesHbRight', true, 20);
  mem.armedFor = turn;
}

/** The turn: the pull, the heading's turn, the way round. */
function stepTurn(state: LessonState, sample: LessonSample, speed: number): void {
  const { mem } = state;
  const isPull = sample.handbrake >= NUM.HB_PEDAL && sample.x > BOX_LAY.gateX;
  if (mem.pulled !== 1) {
    if (isPull && speed >= NUM.L2_PULL_MPS) {
      Object.assign(mem, { pulled: 1, pulledAt: state.t, lastH: sample.heading, turned: 0 });
      say(state, 'lesHbCounter', true, 3);
    } else if (isPull) say(state, 'lesHbFaster', true, 6);
    return;
  }
  mem.turned += turnBetween(mem.lastH, sample.heading);
  mem.lastH = sample.heading;
  const turn = mem.turns ?? 0, size = Math.abs(mem.turned);
  if (size >= OUT_CALL_RAD) say(state, 'lesHbOut', true, 20);
  if (size > NUM.L2_MIN_RAD && Math.sign(mem.turned) !== TURN_SIGN[turn]) failLesson(state, 'way');
  else if (size > NUM.L2_MAX_RAD) failLesson(state, 'spun');
  else if (state.t - mem.pulledAt > NUM.L2_OUT_S) failLesson(state, 'out');
}

/** The way out: the gate line crossed westward, nose first. */
function stepOut(state: LessonState, sample: LessonSample): void {
  const { mem } = state;
  const isAcross = (mem.lastX ?? sample.x) >= BOX_LAY.gateX && sample.x < BOX_LAY.gateX
    && isInGate(sample);
  if (!isAcross) return;
  if (Math.abs(mem.turned ?? 0) < NUM.L2_MIN_RAD) return;
  if (Math.abs(turnBetween(sample.heading, Math.PI)) > NUM.L2_OUT_RAD || sample.vx > 0) {
    failLesson(state, 'out');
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
  say(state, 'lesHbBack', true);
}

/**
 * One step of lesson 2.
 * @param state the lesson (changed)
 * @param sample the car and the world now
 */
export function stepBoxTwo(state: LessonState, sample: LessonSample): void {
  const { mem } = state, speed = speedOf(sample);
  if (state.t > NUM.L2_TIME_S) failLesson(state, 'time');
  if (state.t > NUM.L2_TIME_S - NUM.L2_WARN_S) say(state, 'lesHbTime');
  if (conesDown(sample) > NUM.L2_CONES_MAX) failLesson(state, 'cones');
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
  const gate = mem.gateMps === undefined ? '-' : Math.round(mem.gateMps / 0.44704) + ' MPH IN';
  const word = (isDone: boolean): string => (isDone ? 'OUT THE GATE' : 'NOT YET');
  const outLine: LessonLine[] = state.fail?.key === 'out' ? [{ label: 'OUT IN ' + NUM.L2_OUT_S
    + ' S, NOSE FIRST', ok: false, value: 'NOT OUT IN TIME' }] : [];
  return [{ label: 'TURN TO THE LEFT', ok: turns >= 1, value: word(turns >= 1) },
    { label: 'TURN TO THE RIGHT', ok: turns >= 2, value: word(turns >= 2) },
    { label: 'TIME', ok: !state.fail || state.fail.key !== 'time',
      value: state.t.toFixed(0) + ' S OF ' + NUM.L2_TIME_S + ' (' + gate + ')' }, ...outLine];
}
