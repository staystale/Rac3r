// missions/advancedglue.ts - THE ADVANCED LICENCE IN THE GAME (?advlicence): lays a lesson's
// cones, reads the car and the world into a LessonSample (missions/advanced.ts), hands the
// cues to the instructor (instructorglue.ts) and tells the engine how the lesson stands.
import { game, shared } from '../game/state.ts';
import { FIX } from '../core/fixes.ts';
import { headlightsWanted } from '../world/daylight.ts';
import { recordPass, storyStore } from '../story/store.ts';
import type { CueIdea } from './instructorlines.ts';
import { FAILS, NUM, PLACE, newLesson, stepLesson } from './advanced.ts';
import type { LessonId, LessonSample, LessonState } from './advanced.ts';
import { clearArdsCones, isKnocked, putOut } from './ardscones.ts';
import type { ConeSpot } from './ardscones.ts';
import { beginLessonVoice, endLessonVoice, setBoxAway, stepLessonVoice }
  from './instructorglue.ts';
import { isBoxAway } from './lessonpath.ts';
import { LANE_LAY, laneCones } from './lessonlay2.ts';
import { arrowsOf } from './testarrows.ts';
import { testArrows } from '../world/testmarks.ts';
import { reset } from '../vehicle.ts';
import { LESSON_FAILS } from './lessoncore.ts';
import { NIGHT_CONES, boxCones, boxGuideCones, pathCones, ringCones, skidCones }
  from './lessonlay.ts';
import { PRAISE, newLessonTwo, stepLessonTwo } from './lessons2.ts';
import type { Loose } from '../cones/coneTypes.ts';
import type { MissionWhy } from './types.ts';

/** The mark that the skid lesson's slide is caught (the wet stop is still to do). */
export const SKID_MARK = 'adv1a';
/** The mark that the skid lesson's wet stop is ticked (the slide is still to do). */
export const STOP_MARK = 'adv1b';

// lessons missed in a row (the retry word comes from the second), and the tip to open with
let missesInRow = 0;
let lastTip: CueIdea | null = null;
// the lesson that tip belongs to (another lesson does not open with it)
let lastLesson: LessonId | null = null;
let cones: Loose[] = [];
// the cones knocked now, one flag per cone (reused: no allocation per step)
const knockedNow: boolean[] = [];

/** @returns the cones of a lesson, in the order the reader numbers them */
function spotsOf(lessonId: LessonId): ConeSpot[] {
  if (FIX.advlessons2) return spotsTwo(lessonId);
  const { stop, drift: ring } = PLACE, out: ConeSpot[] = [];
  if (lessonId === 'adv1') {
    out.push({ x: stop.x, y: stop.markerY });
    for (const x of stop.barrierXs) out.push({ x, y: stop.barrierY });
  } else if (lessonId === 'adv3') {
    for (let i = 0; i < ring.nIn; i++) {
      const turn = i / ring.nIn * 2 * Math.PI;
      out.push({ x: ring.x + ring.rIn * Math.cos(turn), y: ring.y + ring.rIn * Math.sin(turn) });
    }
    for (let i = 0; i < ring.nOut; i++) {
      const turn = i / ring.nOut * 2 * Math.PI;
      out.push({ x: ring.x + ring.rOut * Math.cos(turn), y: ring.y + ring.rOut * Math.sin(turn) });
    }
  }
  return out;
}

/** @returns the cones of a rebuilt lesson (?advlessons2) */
function spotsTwo(lessonId: LessonId): ConeSpot[] {
  if (lessonId === 'adv1') return FIX.lessonpath ? pathCones() : skidCones();
  if (lessonId === 'adv2') {
    if (FIX.clearlessons) return laneCones();
    return FIX.lessonpath ? [...boxCones(), ...boxGuideCones()] : boxCones();
  }
  if (lessonId === 'adv3') return ringCones();
  return FIX.clearlessons ? [] : NIGHT_CONES;
}

/** Takes the lesson's cones off the track. */
export function clearLesson(): void {
  setBoxAway(false);
  const old = new Set(cones);
  if (old.size) game.cones.cull((obj: Loose) => !old.has(obj));
  cones = [];
}

/**
 * A lesson begins: cones laid, the instructor opens (with the last miss's tip, if there was one).
 * @param lessonId the lesson
 * @returns the lesson's state
 */
export function beginLesson(lessonId: LessonId): LessonState {
  clearArdsCones();
  clearLesson();
  cones = putOut(spotsOf(lessonId));
  if (FIX.advlessons2) return beginLessonTwo(lessonId);
  const done = storyStore().save?.done ?? [];
  const state = newLesson(lessonId, lessonId === 'adv1'
    ? { slide: done.includes(SKID_MARK), stop: done.includes(STOP_MARK) } : {});
  const opening: CueIdea[] = [];
  if (lastTip && lastLesson === lessonId) opening.push(lastTip);
  if (missesInRow >= 2 && lastLesson === lessonId) opening.push('advRetry');
  beginLessonVoice([...opening, ...state.cues.map((one) => one.idea)]);
  state.cues = [];
  lastTip = null;
  return state;
}

/**
 * A rebuilt lesson begins (?advlessons2) with its opening (a miss's tip was said with its sheet).
 * @param lessonId the lesson
 * @returns the lesson's state
 */
function beginLessonTwo(lessonId: LessonId): LessonState {
  const state = newLessonTwo(lessonId);
  beginLessonVoice(state.cues.map((one) => one.idea), true);
  state.cues = [];
  lastTip = null;
  return state;
}

/** @returns the flags of the cones knocked (the one buffer, filled again) */
function knockedFlags(): boolean[] {
  knockedNow.length = cones.length;
  for (let i = 0; i < cones.length; i++) knockedNow[i] = isKnocked(cones[i]);
  return knockedNow;
}

/** @returns the lesson's sample from the car and the world now */
function sampleNow(dt: number): LessonSample {
  const car = game.car, pedals = game.in;
  return { dt, x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy,
    yawRate: car.yawRate, throttle: pedals ? pedals.throttle : 0, brake: pedals ? pedals.brake : 0,
    handbrake: pedals ? Number(pedals.handbrake) : 0, carLenM: car.spec.len, frontM: car.spec.lf,
    touches: car.dmgTouches || 0,
    lightsOn: !!car.lightsOn, frontLocked: !!car.t?.lockedF,
    isDark: headlightsWanted(), knocked: knockedFlags() };
}

/** The skid lesson's two parts are written into the save as soon as each is ticked (once each). */
function keepParts(state: LessonState): void {
  const { mem } = state;
  if (state.id !== 'adv1') return;
  if (mem.caught === 1 && mem.savedA !== 1) {
    mem.savedA = 1;
    recordPass(SKID_MARK);
  }
  if (mem.stopped === 1 && mem.savedB !== 1) {
    mem.savedB = 1;
    recordPass(STOP_MARK);
  }
}

/**
 * (?clearlessons, lesson 2) The first turn is done: the car is put back at the start of the lane
 * facing in, as a reset puts it, and the turn arrow turns the other way for the second.
 * @param state the lesson (changed)
 */
function putBack(state: LessonState): void {
  state.mem.putBack = 0;
  reset(game.car, LANE_LAY.x, LANE_LAY.startY, Math.PI / 2);
  if (shared.renderer && shared.renderer.snap) shared.renderer.snap(game.car);
  state.mem.arrowKey = -1;
}

/** (?clearlessons, lesson 2) The turn arrow while the way in, the way out once the turn is made. */
function syncArrows(state: LessonState): void {
  const { mem } = state, isOut = mem.pulled === 1 && Math.abs(mem.turned ?? 0) >= NUM.L2_MIN_RAD;
  const key = (mem.turns ?? 0) * 2 + (isOut ? 1 : 0);
  if (key === mem.arrowKey) return;
  mem.arrowKey = key;
  testArrows.length = 0;
  testArrows.push(...arrowsOf('adv2', mem.turns ?? 0, isOut));
}

/**
 * One sim step of a lesson.
 * @param state the lesson
 * @param dt the step, s
 */
export function stepAdvanced(state: LessonState, dt: number): void {
  if (FIX.advlessons2) stepLessonTwo(state, sampleNow(dt));
  else {
    stepLesson(state, sampleNow(dt));
    keepParts(state);
  }
  stepLessonVoice(state.cues, dt);
  if (FIX.lessonpath) setBoxAway(isBoxAway(state));
  if (state.mem.putBack === 1) putBack(state);
  if (FIX.clearlessons && state.id === 'adv2') syncArrows(state);
  state.cues = [];
}

/**
 * The lesson ended: the miss's tip is kept for the next try.
 * @param state the lesson
 * @param why why the run ended
 * @returns the instructor's line for the result sheet, or null
 */
export function endLesson(state: LessonState, why: MissionWhy): string | null {
  clearLesson();
  const rules = FIX.advlessons2 ? LESSON_FAILS : FAILS;
  const own = why === 'contact' || why === 'reset' || why === 'rolled'
    ? rules[state.id][why].tip : null;
  const tip: CueIdea | null = state.done ? null : state.fail ? state.fail.tip : own;
  if (lastLesson !== state.id) missesInRow = 0;
  missesInRow = state.done ? 0 : missesInRow + 1;
  lastTip = tip;
  lastLesson = state.id;
  // (?praise: nothing is said at a pass, the sheet shows it)
  const praise = FIX.praise ? null : FIX.advlessons2 ? PRAISE[state.id] : doneIdea(state);
  const idea: CueIdea | null = state.done ? praise : tip;
  return idea ? endLessonVoice(idea, state.done || !!FIX.advlessons2) : null;
}

/** @returns the praise a lesson ends on (a stop that never steered says so) */
function doneIdea(state: LessonState): CueIdea {
  if (state.id === 'adv1') return state.mem.passed === 1 ? 'advStopOk' : 'advStopShort';
  return ({ adv2: 'advHbDone', adv3: 'advDriftDone', adv4: 'advNightDone' } as Record<string,
    CueIdea>)[state.id];
}
