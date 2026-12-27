// missions/lessons2.ts - THE REBUILT ADVANCED LESSONS AS ONE ENTRY (?advlessons2): a fresh state
// for a lesson (its opening said first, every counter rebuilt, so a lesson put back to its start
// runs as new), one step, and the sheet's lines. The four readers are lessonskid / lessonbox /
// lessondrift / lessonnight. PURE.
import { FIX } from '../core/fixes.ts';
import type { LessonId, LessonLine, LessonSample, LessonState } from './advanced.ts';
import type { CueIdea } from './instructorlines.ts';
import { boxTwoLines, stepBoxTwo } from './lessonbox.ts';
import { driftTwoLines, stepDriftTwo } from './lessondrift.ts';
import { nightTwoLines, stepNightTwo } from './lessonnight.ts';
import { stepArea, stepTouch } from './lessonarea.ts';
import { pathTwoLines, stepPathTwo } from './lessonpath.ts';
import { skidTwoLines, stepSkidTwo } from './lessonskid.ts';

/** The line each lesson opens with: what to do, step by step, and how the car should end up. */
export const OPENING: Record<LessonId, CueIdea> = FIX.clearlessons
  ? { adv1: 'lesWeaveOpen', adv2: 'lesBoxOpen', adv3: 'lesRingOpen', adv4: 'lesLapOpen' } : {
    adv1: FIX.lessonpath ? 'lesPathOpen' : 'lesSkidOpen',
    adv2: FIX.lessonpath ? 'lesHbOpenP' : 'lesHbOpen',
    adv3: FIX.lessontips ? 'lesDriftSlowIn' : 'lesDriftOpen',
    adv4: FIX.lessonpath ? 'lesNightOpenP' : 'lesNightOpen' };

/** The line a lesson ends on when it is passed. */
export const PRAISE: Record<LessonId, CueIdea> = { adv1: 'lesSkidDone', adv2: 'lesHbDone',
  adv3: 'lesDriftDone', adv4: 'lesNightDone' };

/**
 * @param lessonId the lesson
 * @returns a fresh state, its first cue the opening
 */
export function newLessonTwo(lessonId: LessonId): LessonState {
  return { id: lessonId, t: 0, done: false, fail: null, mem: {}, lines: [],
    cues: [{ idea: OPENING[lessonId], isUrgent: false }] };
}

/**
 * One step of a rebuilt lesson.
 * @param state the lesson (changed: done, fail, cues, lines)
 * @param sample the car and the world now
 */
export function stepLessonTwo(state: LessonState, sample: LessonSample): void {
  if (state.done || state.fail) return;
  state.t += sample.dt;
  if (FIX.clearlessons) {
    stepArea(state, sample);
    stepTouch(state, sample);
  }
  if (state.id === 'adv1') (FIX.lessonpath ? stepPathTwo : stepSkidTwo)(state, sample);
  else if (state.id === 'adv2') stepBoxTwo(state, sample);
  else if (state.id === 'adv3') stepDriftTwo(state, sample);
  else stepNightTwo(state, sample);
  state.lines = linesOfTwo(state);
}

/** @returns the sheet's lines of a rebuilt lesson */
export function linesOfTwo(state: LessonState): LessonLine[] {
  if (state.id === 'adv1') return FIX.lessonpath ? pathTwoLines(state) : skidTwoLines(state);
  if (state.id === 'adv2') return boxTwoLines(state);
  return state.id === 'adv3' ? driftTwoLines(state) : nightTwoLines(state);
}
