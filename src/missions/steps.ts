// missions/steps.ts - THE STEPS OF A MISSION'S GOAL: gates driven through, bays
// parked in, a box reached, done in order (missions/types.ts MissionStep). The engine calls
// advanceSteps every sim step; it returns a reason when a step is failed outright (a gate
// missed, a line crossed) and moves on when the step in hand is met. Read-only on the game.
import { game } from '../game/state.ts';
import { shareInBox } from '../world/pitpick.ts';
import type { PitBox } from '../world/pitlane.ts';
import type { MissionBox, MissionStep, MissionWhy, SheetLine } from './types.ts';
import type { Wordings } from './wording.ts';

// the footprint samples along and across the car (finer than the pit stop's 5 x 3, so a
// few centimetres over a line show)
const ALONG = 9, ACROSS = 5;
// the share of the car in its own bay from which a neighbouring bay's line counts as crossed, the
// share of the car in the neighbour that is across its line (a fail: two of the five columns of
// the car)
const IN_BAY_SHARE = 0.5, CROSS_FAIL_SHARE = 0.4;
// the share of the car inside the painted lines under which a wheel was on the line
const ON_LINE_SHARE = 0.99;
// the share of the car in a bay from which standing still there is an attempt at it
const ATTEMPT_SHARE = 0.15;
// the share of the car in a bay under which the sheet says it was not parked (no angle to show)
const NOT_IN_SHARE = 0.1;
// m/s: moving backwards faster than this is reversing
const REVERSING_MPS = 0.2;
// km/h to m/s
const KMH = 3.6;

/** Where a run is in its steps. */
export interface StepState {
  index: number;   // the step in hand
  still: number;   // s under the step's speed in a row
  share: number;   // the car's share in the step's box now
  angleDeg: number;   // the car's heading off the box's, degrees
  backed: boolean;   // reversed while in the box
  prevX: number; prevY: number;   // the car's middle last step
  done: string[];   // each finished step's result, for the sheet
  advice: Map<string, string>;   // the advisories so far (a key keeps one line of each kind)
  lastSide: number;   // the side the last cone of a weave was passed on: -1, 1, 0 for none yet
  // a hill step (or a park with holdS): 0 waiting for the stop, 2 holding after it, 1 pulling away
  hillPhase: number;
  hillX: number; hillY: number;   // where the car stood still on the hill
  hillHead: number;   // the way the car faced there, rad (rolling back is against it)
  holdT: number;   // s held still so far
  // ?tcexaminer: what a bay the car is nearly in still wants of it (the examiner says it), or null
  help: Wordings | null;
  rolledM: number;   // the most the car rolled back while pulling away, m
}

/**
 * A fresh state at the car's place.
 * @param x the car's x, m
 * @param y the car's y, m
 * @returns the state
 */
export const newStepState = (x: number, y: number): StepState => ({ index: 0, still: 0,
  share: 0, angleDeg: 0, backed: false, prevX: x, prevY: y, done: [],
  advice: new Map(), lastSide: 0, hillPhase: 0, hillX: 0, hillY: 0, hillHead: 0, holdT: 0,
  help: null, rolledM: 0 });

/** @returns a mission box as the pit-box shape shareInBox reads */
export const pitBoxOf = (box: MissionBox): PitBox => ({ x: box.x, y: box.y,
  heading: box.heading, len: box.len, wid: box.wid, side: 0 });

/** @returns a box as shareInBox reads it, `extraM` m bigger all round (smaller when negative) */
const grown = (box: MissionBox, extraM: number): PitBox => ({ ...pitBoxOf(box),
  len: box.len + 2 * extraM, wid: box.wid + 2 * extraM });

/** @returns the middle of the place a step is done at */
export const stepAnchor = (step: MissionStep): { x: number; y: number } =>
  step.kind === 'gate' || step.kind === 'weave' ? { x: step.x, y: step.y }
    : { x: step.box.x, y: step.box.y };

/**
 * The angle between two headings, folded to 0..pi (or 0..pi/2 when either end of the box will do).
 * @param car the car's heading, rad
 * @param box the box's heading, rad
 * @param fold either end counts
 * @returns degrees
 */
function angleOff(car: number, box: number, fold: boolean): number {
  let turn = Math.abs(Math.atan2(Math.sin(car - box), Math.cos(car - box)));
  if (fold && turn > Math.PI / 2) turn = Math.PI - turn;
  return (turn * 180) / Math.PI;
}

/**
 * Where the car's middle crossed a gate's line this step, m from the gate's middle across it; null
 * when it did not cross it going the gate's way.
 * @param step the gate
 * @param state the state (the middle last step)
 * @returns the offset, m, or null
 */
function gateCrossing(step: { x: number; y: number; heading: number }, state: StepState):
  number | null {
  const car = game.car, cos = Math.cos(step.heading), sin = Math.sin(step.heading);
  const before = (state.prevX - step.x) * cos + (state.prevY - step.y) * sin;
  const after = (car.x - step.x) * cos + (car.y - step.y) * sin;
  if (!(before < 0 && after >= 0)) return null;
  const frac = before / (before - after);
  const hitX = state.prevX + (car.x - state.prevX) * frac - step.x,
    hitY = state.prevY + (car.y - state.prevY) * frac - step.y;
  return -hitX * sin + hitY * cos;
}

/**
 * A weave cone's crossing: it must be passed near it and on the other side to the last cone.
 * @param across the car's offset from the cone when it crossed the cone's line, m
 * @param step the cone
 * @param state the state (its side is kept)
 * @returns false when the weave is broken
 */
function weaveOk(across: number, step: MissionStep & { kind: 'weave' }, state: StepState):
  boolean {
  if (Math.abs(across) > step.spanM) return false;
  const side = across < 0 ? -1 : 1;
  if (state.lastSide === side) return false;
  state.lastSide = side;
  return true;
}

/**
 * The gates and cones of a route: the one in hand is passed between its posts (a weave cone on
 * the other side to the last); crossing any gate's line near it but outside its posts, or a later
 * one first, is a miss. A soft gate is a checkpoint: nothing it sees is a miss.
 * @param steps all the steps
 * @param state the state
 * @returns 'gate' or 'weave' for a miss, else null
 */
function watchGates(steps: MissionStep[], state: StepState): MissionWhy | null {
  for (let i = state.index; i < steps.length; i++) {
    const step = steps[i];
    if (step.kind !== 'gate' && step.kind !== 'weave') continue;
    const across = gateCrossing(step, state);
    if (across === null) continue;
    if (step.kind === 'weave') {
      if (Math.abs(across) > step.spanM + step.catchM) continue;
      if (i !== state.index || !weaveOk(across, step, state)) return 'weave';
    } else if (step.soft) {
      if (i !== state.index || Math.abs(across) > step.wid / 2) continue;
    } else {
      if (Math.abs(across) > step.wid / 2 + step.catchM) continue;
      if (i !== state.index || Math.abs(across) > step.wid / 2) return 'gate';
    }
    state.done.push('DONE');
    nextStep(state);
    return null;
  }
  return null;
}

/** @returns the most of the car in any of the step's neighbouring bays (their paint's own size) */
function neighbourShare(step: MissionStep & { kind: 'park' }): number {
  return Math.max(0, ...(step.keepOut ?? []).map((box) => shareInBox(game.car,
    grown(box, -step.tolM), ALONG, ACROSS)));
}

/**
 * Notes the advisories of a park that was just accepted.
 * @param step the park step
 * @param state the state (its advice is added to)
 */
function adviseSettled(step: MissionStep & { kind: 'park' }, state: StepState): void {
  // (any of the car over the painted line, inside the paint's slack: the line was touched)
  if (shareInBox(game.car, pitBoxOf(step.box), ALONG, ACROSS) < ON_LINE_SHARE) {
    state.advice.set(step.label + 'L', step.label + ': A WHEEL ON THE LINE');
  }
  if (step.adviseDeg !== undefined && state.angleDeg > step.adviseDeg) {
    state.advice.set(step.label + 'A', step.label + ': A LITTLE CROOKED ('
      + Math.round(state.angleDeg) + '\u00b0)');
  }
  if (step.adviseShare !== undefined && state.share < step.adviseShare) {
    state.advice.set(step.label + 'S', step.label + ': NOT QUITE INSIDE THE LINES ('
      + Math.round(state.share * 100) + '%)');
  }
}

// the share of the car in the bay from which the examiner tells what is still wanted
const HELP_SHARE = 0.3;

/** What a bay the car is nearly in still wants of it (the examiner says it; the voice reads it). */
export const PARK_HELP: Wordings[] = [
  ['THIS BAY IS TO BE REVERSED INTO. DRIVE OUT AND BACK IN.',
    'REVERSE INTO THIS ONE. DRIVE OUT, THEN BACK IN.'],
  ['STRAIGHTEN UP: THE CAR MUST SIT STRAIGHT IN THE BAY.',
    'THE CAR IS CROOKED. STRAIGHTEN IT UP IN THE BAY.'],
  ['MOVE INTO THE BAY, INSIDE THE LINES.', 'FURTHER INTO THE BAY. KEEP INSIDE THE LINES.',
    'GET THE WHOLE CAR INSIDE THE LINES.'],
  ['COME TO A STOP. THE CAR MUST BE STILL.', 'NOW STOP THE CAR COMPLETELY.',
    'BRING THE CAR TO A STOP.'],
  ['STAY STILL FOR A MOMENT.', 'KEEP THE CAR STILL.', 'KEEP IT STILL FOR A MOMENT.']];

/**
 * What a bay the car is nearly in still wants of it, in the examiner's words (the first thing not
 * yet met: the car's heading, its place in the lines, reversing in, a stop, standing still).
 * @param step the park step
 * @param state the state
 * @param kmh the car's speed, km/h
 * @returns the words, or null when the car is not near the bay or all is met
 */
function parkHelp(step: MissionStep & { kind: 'park' }, state: StepState, kmh: number):
  Wordings | null {
  if (state.share < HELP_SHARE) return null;
  if (step.backIn && !state.backed) {
    return PARK_HELP[0];
  }
  if (state.angleDeg > step.maxAngleDeg) {
    return PARK_HELP[1];
  }
  if (state.share < step.minShare) return PARK_HELP[2];
  if (kmh >= step.maxKmh) return PARK_HELP[3];
  return PARK_HELP[4];
}

/** @returns the car has stood still long enough, part-way in or crooked, to call it botched */
function isBotched(step: MissionStep & { kind: 'park' }, state: StepState): boolean {
  if (step.botchStillS === undefined || state.still < step.botchStillS) return false;
  if (state.share >= ATTEMPT_SHARE && state.share < IN_BAY_SHARE) return true;
  return state.share >= IN_BAY_SHARE && state.angleDeg > (step.botchDeg ?? Infinity);
}

/** After a park is accepted (a hold set): the hold, then the move off; done when it has moved. */
function parkMoveOff(step: MissionStep & { kind: 'park' }, state: StepState, dt: number): null {
  if (judgeMoveOff({ holdS: step.holdS ?? 0, thenM: step.thenM ?? 0, rollM: step.rollM ?? 0,
    maxKmh: step.maxKmh, label: step.label }, state, dt)) nextStep(state);
  return null;
}

/**
 * A bay's step this tick: the car's share, its heading, whether it stands still and has reversed;
 * done when all is as the step wants.
 * @param step the park step
 * @param state the state
 * @param dt the step, s
 * @returns 'lines' when across a neighbour's bay, 'botched' when given up part-way, else null
 */
function judgePark(step: MissionStep & { kind: 'park' }, state: StepState, dt: number):
  MissionWhy | null {
  if (state.hillPhase !== 0) return parkMoveOff(step, state, dt);
  const car = game.car, kmh = Math.hypot(car.vx, car.vy) * KMH;
  state.share = shareInBox(car, grown(step.box, step.tolM), ALONG, ACROSS);
  state.angleDeg = angleOff(car.heading, step.box.heading, !!step.fold);
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  if (state.share > 0 && along < -REVERSING_MPS) state.backed = true;
  state.still = kmh < step.maxKmh ? state.still + dt : 0;
  state.help = parkHelp(step, state, kmh);
  const across = state.share >= IN_BAY_SHARE ? neighbourShare(step) : 0;
  if (across > (step.crossShare ?? CROSS_FAIL_SHARE)) return 'lines';
  if (state.still >= step.stillS && state.share >= step.minShare
    && state.angleDeg <= step.maxAngleDeg && (!step.backIn || state.backed)) {
    adviseSettled(step, state);
    state.done.push(Math.round(state.share * 100) + '% \u00b7 ' + Math.round(state.angleDeg)
      + '\u00b0');
    if (step.holdS !== undefined) beginHold(state, car.heading);
    else nextStep(state);
    return null;
  }
  return isBotched(step, state) ? 'botched' : null;
}

/** Moves on to the next step with its counters cleared. */
function nextStep(state: StepState): void {
  state.index++;
  state.still = 0;
  state.share = 0;
  state.angleDeg = 0;
  state.backed = false;
  state.hillPhase = 0;
  state.holdT = 0;
  state.help = null;
  state.rolledM = 0;
}

/**
 * The car has stopped where the examiner asked (a hill start's box, a bay): it holds there until
 * asked to move off (?tcexaminer).
 * @param state the state (changed)
 * @param head the way the car faces, rad
 */
function beginHold(state: StepState, head: number): void {
  const car = game.car;
  state.hillPhase = 2;
  state.hillX = car.x;
  state.hillY = car.y;
  state.hillHead = head;
  state.holdT = 0;
  state.still = 0;
  // (the bay wants nothing more: "keep still" would talk over "move off")
  state.help = null;
}

// m: a car that has crept this far from where it stopped has moved off (early: no fault)
const EARLY_MOVE_M = 0.5;

/**
 * After a stop: the HOLD ("stay there a moment": the car is still for holdS s), then MOVING OFF
 * ("move off when you're ready"): once the car is thenM m on from where it stood the move is
 * done; rolling back more than rollM m on the way is a minor fault. Moving off before he asks is
 * no fault.
 * @param step the hold, the distance to move on, the roll limit, the speed that counts as still
 * and the step's label
 * @param state the state (changed)
 * @param dt the step, s
 * @returns true when the car has moved off
 */
function judgeMoveOff(step: { holdS: number; thenM: number; rollM: number; maxKmh: number;
  label: string }, state: StepState, dt: number): boolean {
  const car = game.car, kmh = Math.hypot(car.vx, car.vy) * KMH;
  if (state.hillPhase === 2) {
    if (kmh < step.maxKmh) state.holdT += dt;
    const gone = Math.hypot(car.x - state.hillX, car.y - state.hillY);
    if (state.holdT >= step.holdS || gone > EARLY_MOVE_M) state.hillPhase = 1;
    return false;
  }
  const along = (car.x - state.hillX) * Math.cos(state.hillHead)
    + (car.y - state.hillY) * Math.sin(state.hillHead);
  state.rolledM = Math.max(state.rolledM, -along);
  if (along < step.thenM) return false;
  if (state.rolledM > step.rollM) {
    state.advice.set(step.label + 'R', step.label + ': ROLLED BACK ' + state.rolledM.toFixed(1)
      + ' M');
  }
  return true;
}

/**
 * A hill start's step: stand still in the box on the slope, (?tcexaminer: hold there a moment,)
 * then pull away; rolling back more than the step's rollM on the way is a minor fault.
 * @param step the hill step
 * @param state the state
 * @param dt the step, s
 */
function judgeHill(step: MissionStep & { kind: 'hill' }, state: StepState, dt: number): void {
  const car = game.car, kmh = Math.hypot(car.vx, car.vy) * KMH;
  if (state.hillPhase === 0) {
    state.share = shareInBox(car, pitBoxOf(step.box), ALONG, ACROSS);
    state.still = kmh < step.maxKmh && state.share >= step.minShare ? state.still + dt : 0;
    if (state.still >= step.stillS) {
      beginHold(state, step.box.heading);
      if (step.holdS === undefined) state.hillPhase = 1;
    }
    return;
  }
  const moved = judgeMoveOff({ holdS: step.holdS ?? 0, thenM: step.thenM, rollM: step.rollM,
    maxKmh: step.maxKmh, label: step.label }, state, dt);
  if (!moved) return;
  state.done.push('DONE');
  nextStep(state);
}

/**
 * A box to reach: the car mostly in it, slow enough (for stillS s when the step says so).
 * @param step the reach step
 * @param state the state
 * @param dt the step, s
 */
function judgeReach(step: MissionStep & { kind: 'reach' }, state: StepState, dt: number): void {
  const car = game.car;
  state.share = shareInBox(car, pitBoxOf(step.box), ALONG, ACROSS);
  const slow = state.share >= step.minShare && Math.hypot(car.vx, car.vy) * KMH <= step.maxKmh;
  state.still = slow ? state.still + dt : 0;
  if (slow && state.still >= (step.stillS ?? 0)) {
    state.done.push('DONE');
    nextStep(state);
  }
}

/**
 * One sim step of the steps goal.
 * @param steps the steps
 * @param state the state (changed)
 * @param dt the step, s
 * @returns why the mission failed this step, or null
 */
export function advanceSteps(steps: MissionStep[], state: StepState, dt: number):
  MissionWhy | null {
  const car = game.car, step = steps[state.index];
  let broken: MissionWhy | null = null;
  if (step) {
    if (step.kind === 'park') broken = judgePark(step, state, dt);
    else if (step.kind === 'hill') judgeHill(step, state, dt);
    else if (step.kind === 'reach') judgeReach(step, state, dt);
  }
  broken = broken ?? watchGates(steps, state);
  state.prevX = car.x;
  state.prevY = car.y;
  return broken;
}

/**
 * The end sheet's lines for the steps: one for each label in order (a gate group says how many it
 * did), what each finished step scored, and where the one that failed stood.
 * @param steps the steps
 * @param state the state
 * @returns the lines
 */
export function stepLines(steps: MissionStep[], state: StepState): SheetLine[] {
  const out: SheetLine[] = [];
  const labels = steps.map((step) => step.label)
    .filter((label, i, all) => all.indexOf(label) === i);
  for (const label of labels) {
    const own = steps.map((step, i) => ({ step, i })).filter((one) => one.step.label === label);
    const doneCount = own.filter((one) => one.i < state.index).length;
    const results = own.filter((one) => one.i < state.index).map((one) => state.done[one.i]);
    const isDone = doneCount === own.length;
    const active = own.find((one) => one.i === state.index);
    let value = 'NOT REACHED';
    if (isDone) value = own.length > 1 ? 'ALL ' + own.length : results[0] ?? 'DONE';
    else if (active && active.step.kind === 'park' && state.share < NOT_IN_SHARE) {
      value = 'NOT PARKED';
    } else if (active && active.step.kind === 'park') {
      value = Math.round(state.share * 100) + '% IN · ' + Math.round(state.angleDeg) + '° OFF';
    } else if (active && (active.step.kind === 'reach' || active.step.kind === 'hill')) {
      value = Math.round(state.share * 100) + '% IN';
    } else if (doneCount > 0 || active) value = doneCount + ' OF ' + own.length;
    out.push({ label, value, ok: isDone });
  }
  return out;
}
