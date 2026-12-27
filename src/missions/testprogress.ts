// missions/testprogress.ts - HOW FAR A LESSON OR LEARNER TEST HAS GOT (?testprogress): the line and
// the bar the lap box shows while one runs. Read from the state the game already judges by (the
// lesson's memory, the step in hand): no second set of rules, and the bar is full exactly when the
// part is passed. PURE (tools/testprogresscheck.mjs runs it).
import { NUM } from './advanced.ts';
import type { LessonState } from './advanced.ts';
import { PATH_LAY } from './lessonlay.ts';
import { lapShareOf } from './lessonnight.ts';
import { MPS_PER_MPH } from './lessoncore.ts';
import type { Mission, MissionStep } from './types.ts';

/** What the box shows: a label, a value at the right, a bar (parts: a bar in lit pieces). */
export interface Progress {
  label: string; value: string;
  share: number;   // the bar, 0 to 1; 1 only when the part is passed
  isGood: boolean;   // the good colour (the car does what is asked now), else grey
  parts?: number[];   // each piece's own share, 0 to 1 (lesson 1: SPEED, BRAKE, WEAVE)
}

/** What the game hands over each frame. */
export interface ProgressInput {
  mission: Mission; isPassed: boolean;
  // a steps goal: the step in hand, the car's share in its box
  stepIndex: number; stepShare: number;
  boxShare: number;   // a stop goal: the car's share in the box
  lesson: LessonState | null;
  carX: number; carY: number; carMps: number;
  lapShare: number;   // a lap goal: how far round the ring, 0 to 1
}

// the share a bar stops at until the part is really passed
const ALMOST = 0.98;
// m the car leaves its bay by to be pulled out
const PULL_OUT_M = 6;

/** @returns a share held inside 0 to ALMOST (1 only when passed) */
const held = (share: number, isDone: boolean): number => isDone ? 1
  : Math.max(0, Math.min(ALMOST, share));

/** @returns lesson 1: SPEED, BRAKE, WEAVE, each lit when done */
function skidProgress(input: ProgressInput, state: LessonState): Progress {
  const { mem } = state, isDone = state.done, line = NUM.L1_LINE_MPS;
  const crossed = isDone || mem.crossed === 1;
  const braked = isDone || mem.braked === 1 || mem.passedCluster === 1;
  const speed = crossed ? 1 : held(input.carMps / line, false);
  const weave = held((input.carY - PATH_LAY.lineY) / (PATH_LAY.endY - PATH_LAY.lineY), isDone);
  const parts = [speed, braked ? 1 : 0, crossed && braked ? weave : 0];
  if (!crossed) return { label: 'SPEED', isGood: input.carMps >= line * 0.9, parts,
    value: Math.round(input.carMps / MPS_PER_MPH) + ' OF ' + Math.round(line / MPS_PER_MPH),
    share: speed / 3 };
  if (!braked) return { label: 'BRAKE', value: '', isGood: true, parts, share: 1 / 3 };
  return { label: 'WEAVE', value: '', isGood: true, parts,
    share: held(2 / 3 + weave / 3, isDone) };
}

/** @returns lesson 2: TURN 1 OF 2, the bar the turn made so far */
function boxProgress(state: LessonState): Progress {
  const { mem } = state, turns = state.done ? 2 : mem.turns ?? 0;
  const made = mem.pulled === 1 ? Math.abs(mem.turned ?? 0) / NUM.L2_MIN_RAD : 0;
  return { label: 'TURN ' + Math.min(2, turns + 1) + ' OF 2', value: '', isGood: true,
    share: state.done ? 1 : Math.min(ALMOST, made) };
}

/** @returns lesson 3: SLIDE held long enough, then ROUND; the bar is the one named */
function driftProgress(state: LessonState): Progress {
  const { mem } = state, isHeld = (mem.best ?? 0) >= NUM.DRIFT_CHAIN_S;
  const round = Math.min(1, (mem.orbit ?? 0) / NUM.DRIFT_ORBIT_RAD);
  const isSliding = mem.begun === 1 && (mem.chain ?? 0) > 0 && (mem.gap ?? 1) < 0.15;
  if (!isHeld && !state.done) return { label: 'SLIDE', isGood: isSliding,
    share: held(Math.min(1, (mem.chain ?? 0) / NUM.DRIFT_CHAIN_S), false),
    value: Math.min(NUM.DRIFT_CHAIN_S, mem.chain ?? 0).toFixed(1) + ' OF ' + NUM.DRIFT_CHAIN_S
      + ' S' };
  const share = held(round, state.done);
  return { label: 'ROUND', isGood: isSliding, share, value: Math.floor(share * 100) + ' %' };
}

/** @returns lesson 4: LAP, how far round, and the time left */
function lapProgress(state: LessonState): Progress {
  const left = Math.max(0, Math.ceil(NUM.L4_TIME_S - state.t));
  return { label: 'LAP', value: left + ' S', isGood: true,
    share: held(lapShareOf(state), state.done) };
}

/** @returns the steps of a mission, in order */
const stepsOf = (mission: Mission): MissionStep[] =>
  mission.goal.kind === 'steps' ? mission.goal.steps : [];

/** @returns a step's own share: the car's share of its box against what it must be */
function boxStepShare(step: MissionStep, share: number): number {
  const need = 'minShare' in step ? step.minShare : 1;
  return Math.min(1, share / need);
}

/** @returns a steps goal: CONES n OF m, PARK n OF m, a step's name, THE TEST */
function stepsProgress(input: ProgressInput): Progress {
  const steps = stepsOf(input.mission), index = input.stepIndex, isDone = input.isPassed;
  if (steps.length > 10) return { label: 'THE TEST', value: '', isGood: true,
    share: held(index / steps.length, isDone) };
  const step = steps[Math.min(index, steps.length - 1)];
  const weaves = steps.filter((one) => one.kind === 'weave').length;
  const parks = steps.filter((one) => one.kind === 'park').length;
  const behind = steps.slice(0, index);
  let label = step.label, share = boxStepShare(step, input.stepShare);
  if (step.kind === 'weave') {
    const passed = behind.filter((one) => one.kind === 'weave').length;
    label = 'CONES ' + passed + ' OF ' + weaves;
    share = passed / weaves;
  } else if (step.kind === 'park' && parks > 1) {
    label = 'PARK ' + (behind.filter((one) => one.kind === 'park').length + 1) + ' OF ' + parks;
  }
  return { label, value: '', isGood: true, share: held(share, isDone) };
}

/**
 * What the lap box shows for the lesson or learner test now.
 * @param input the game's state now
 * @returns the line and bar, or null (an ARDS leg, a level's own race: the lap box as it is)
 */
export function testProgress(input: ProgressInput): Progress | null {
  const { mission, lesson } = input;
  if (mission.advanced && lesson) {
    if (mission.id === 'adv1') return skidProgress(input, lesson);
    if (mission.id === 'adv2') return boxProgress(lesson);
    return mission.id === 'adv3' ? driftProgress(lesson) : lapProgress(lesson);
  }
  if (mission.levelId !== 'testcentre') return null;
  const { goal } = mission;
  if (goal.kind === 'lap') return { label: 'LAP', value: '', isGood: true,
    share: held(input.lapShare, input.isPassed) };
  if (goal.kind === 'steps') return stepsProgress(input);
  if (goal.kind !== 'stop') return null;
  const away = Math.hypot(input.carX - mission.start.x, input.carY - mission.start.y);
  if (away < PULL_OUT_M && input.boxShare < 0.01 && !input.isPassed) {
    return { label: 'PULL OUT', value: '', isGood: true,
      share: Math.min(ALMOST, away / PULL_OUT_M) };
  }
  return { label: 'STOP', value: '', isGood: true,
    share: held(Math.min(1, input.boxShare / goal.minShare), input.isPassed) };
}
