// missions/lessoncore.ts - WHAT THE REBUILT LESSONS' READERS SHARE (?advlessons2): the counters,
// the cue asker, the ways a lesson fails (each with the tip the next try opens with) and the
// reading of the car's slide. PURE: no imports from the game (the node check runs the readers).
import type { LessonFail, LessonSample, LessonState } from './advanced.ts';
import type { CueIdea } from './instructorlines.ts';
import type { LessonId } from './advanced.ts';

/** ALL THE WAYS A REBUILT LESSON FAILS: what the sheet says and the tip the next try opens with. */
export const LESSON_FAILS: Record<LessonId, Record<string, { why: string; tip: CueIdea }>> = {
  adv1: { early: { why: 'YOU BRAKED BEFORE THE LINE', tip: 'lesTipEarly' },
    slow: { why: 'TOO SLOW AT THE LINE', tip: 'lesTipSlow' },
    late: { why: 'THE BRAKE CAME TOO LATE', tip: 'lesTipLate' },
    cone: { why: 'YOU HIT THE CONE', tip: 'lesTipCone' },
    barrier: { why: 'YOU WENT PAST THE BARRIER', tip: 'lesTipBarrier' },
    spin: { why: 'YOU SPUN', tip: 'lesTipSpun' },
    notcaught: { why: 'THE SLIDE WAS NOT CAUGHT', tip: 'lesTipCaught' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'lesTipHit' },
    reset: { why: 'YOU USED RESET', tip: 'lesTipReset' } },
  adv2: { way: { why: 'THE WRONG WAY ROUND', tip: 'lesTipWay' },
    spun: { why: 'YOU SPUN TOO FAR', tip: 'lesTipSpun' },
    out: { why: 'NOT OUT OF THE GATE', tip: 'lesTipOut' },
    time: { why: 'OUT OF TIME', tip: 'lesTipTime' },
    cones: { why: 'TOO MANY CONES DOWN', tip: 'lesTipCone' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'lesTipHit' },
    reset: { why: 'YOU USED RESET', tip: 'lesTipReset' } },
  adv3: { spin: { why: 'YOU SPUN', tip: 'lesTipLost' },
    lost: { why: 'YOU LOST IT', tip: 'lesTipLost' },
    cones: { why: 'TOO MANY CONES DOWN', tip: 'lesTipCone' },
    short: { why: 'THE SLIDE WAS NOT HELD LONG ENOUGH', tip: 'lesTipShort' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'lesTipHit' },
    reset: { why: 'YOU USED RESET', tip: 'lesTipReset' } },
  adv4: { lights: { why: 'LIGHTS OFF', tip: 'lesTipLights' },
    time: { why: 'OUT OF TIME', tip: 'lesTipTime' },
    cones: { why: 'TOO MANY CONES DOWN', tip: 'lesTipCone' },
    lost: { why: 'OFF THE ROUTE', tip: 'lesTipTime' },
    box: { why: 'PAST THE BOX', tip: 'lesTipBox' },
    contact: { why: 'YOU HIT SOMETHING', tip: 'lesTipHit' },
    reset: { why: 'YOU USED RESET', tip: 'lesTipReset' } },
};

/** @returns the lesson's fail of a key (the table above), for the tip the engine's rules give */
export const failOf = (lessonId: LessonId, key: string): LessonFail => ({ key,
  why: LESSON_FAILS[lessonId][key].why, tip: LESSON_FAILS[lessonId][key].tip });

/** Ends the lesson as failed (the first way counts). */
export function failLesson(state: LessonState, key: string): void {
  if (!state.fail && !state.done) state.fail = failOf(state.id, key);
}

/**
 * Asks the instructor for a line. A cue is asked once per `onceKey`, or again after `againS`.
 * @param state the lesson (its cues grow)
 * @param idea the line
 * @param isUrgent it cuts in at once (a stage of the lesson, said in time to act on)
 * @param againS s before the same idea may be asked again (0: once in the run)
 */
export function say(state: LessonState, idea: CueIdea, isUrgent = false, againS = 0): void {
  const key = 'said-' + idea, last = state.mem[key];
  if (last !== undefined && (againS <= 0 || state.t - last < againS)) return;
  state.mem[key] = state.t;
  state.cues.push({ idea, isUrgent });
}

/**
 * Counts a time a condition holds in a row.
 * @param state the lesson
 * @param key the counter's name in mem
 * @param isOn whether it holds now
 * @param dt the step, s
 * @returns the s it has held in a row
 */
export function holdFor(state: LessonState, key: string, isOn: boolean, dt: number): number {
  state.mem[key] = isOn ? (state.mem[key] ?? 0) + dt : 0;
  return state.mem[key];
}

/** @returns the angle between the car's nose and its travel, rad (0 under 2 m/s) */
export function slipOf(sample: LessonSample): number {
  const speed = Math.hypot(sample.vx, sample.vy);
  if (speed < 2) return 0;
  const across = sample.vx * Math.sin(sample.heading) - sample.vy * Math.cos(sample.heading);
  const along = sample.vx * Math.cos(sample.heading) + sample.vy * Math.sin(sample.heading);
  return Math.abs(Math.atan2(across, along));
}

/** @returns the car's speed, m/s */
export const speedOf = (sample: LessonSample): number => Math.hypot(sample.vx, sample.vy);

/** @returns the signed turn from angle `fromRad` to angle `toRad`, rad, in -pi..pi */
export const turnBetween = (fromRad: number, toRad: number): number => {
  const turn = toRad - fromRad;
  return turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
};

/** @returns how many of the lesson's cones, from index `first`, are knocked */
export const conesDown = (sample: LessonSample, first = 0): number =>
  sample.knocked.slice(first).filter(Boolean).length;
