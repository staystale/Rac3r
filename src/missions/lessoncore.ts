// missions/lessoncore.ts - WHAT THE REBUILT LESSONS' READERS SHARE (?advlessons2): the counters,
// the cue asker, the ways a lesson fails (each with the tip the next try opens with) and the
// reading of the car's slide. PURE: numbers only are imported (the node check runs the readers).
import { FIX } from '../core/fixes.ts';
import { NUM } from './advanced.ts';
import type { LessonSample, LessonState } from './advanced.ts';
import type { CueIdea } from './instructorlines.ts';
import type { LessonId } from './advanced.ts';

/** One way a lesson fails: the rule broken, its figure (the card and the sheet show both). */
interface FailWay { why: string; limit?: string; tip: CueIdea }

const DEG_PER_RAD = 180 / Math.PI;
/** m/s in a mile an hour. */
export const MPS_PER_MPH = 0.44704;

// the ways the engine's own rules end any lesson
const TOUCH_FAILS: Record<string, FailWay> = {
  contact: { why: 'YOU HIT SOMETHING', tip: 'lesTipHit' },
  reset: { why: 'YOU USED RESET', tip: 'lesTipReset' },
  rolled: { why: 'YOU ROLLED IT', tip: 'lesTipRolled' },
  // (?clearlessons: every lesson ends at once outside its area, missions/lessonarea.ts)
  ...(FIX.clearlessons ? { area: { why: 'YOU LEFT THE AREA', tip: 'lesTipArea' as const } } : {}),
};

/**
 * ALL THE WAYS A REBUILT LESSON FAILS: the rule in plain words with its limit from the numbers
 * the reader judges by, and the tip the next try opens with when nothing nearer was seen.
 */
export const LESSON_FAILS: Record<LessonId, Record<string, FailWay>> = {
  adv1: { early: { why: 'YOU BRAKED BEFORE THE LINE', tip: 'lesTipEarly' },
    slow: { why: 'TOO SLOW AT THE LINE', limit: 'MIN ' + Math.round(NUM.L1_LINE_MPS / MPS_PER_MPH)
      + ' MPH', tip: FIX.lessonpath ? 'lesTipPathSlow' : 'lesTipSlow' },
    late: { why: 'THE BRAKE CAME TOO LATE', limit: 'MAX ' + NUM.REACT_S + ' S AFTER THE LINE',
      tip: 'lesTipLate' },
    cone: { why: FIX.clearlessons ? 'YOU HIT A CONE' : FIX.lessonpath ? 'YOU HIT THE CONES'
      : 'YOU HIT THE CONE', tip: FIX.lessonpath
      ? 'lesTipPathCone' : 'lesTipCone' },
    ...(FIX.lessonpath ? { path: { why: 'YOU LEFT THE PATH', tip: 'lesTipPath' as const } } : {}),
    barrier: { why: 'YOU WENT PAST THE BARRIER', tip: 'lesTipBarrier' },
    spin: { why: 'YOU SPUN', tip: 'lesTipSpun' },
    notcaught: { why: 'THE SLIDE WAS NOT CAUGHT', limit: 'MAX ' + NUM.SKID_LONG_S + ' S',
      tip: 'lesTipCaught' }, ...TOUCH_FAILS },
  adv2: { way: { why: 'THE WRONG WAY ROUND', tip: 'lesTipWay' },
    spun: { why: 'YOU SPUN TOO FAR', limit: 'MAX ' + Math.round(NUM.L2_MAX_RAD * DEG_PER_RAD)
      + ' DEG', tip: 'lesTipTooFar' },
    out: { why: 'NOT OUT OF THE GATE', limit: 'MAX ' + NUM.L2_OUT_S + ' S FROM THE PULL',
      tip: 'lesTipOut' },
    nose: { why: 'NOT OUT NOSE FIRST', limit: 'MAX ' + Math.round(NUM.L2_OUT_RAD * DEG_PER_RAD)
      + ' DEG OFF', tip: 'lesTipNose' },
    time: { why: 'OUT OF TIME', limit: 'MAX ' + NUM.L2_TIME_S + ' S', tip: 'lesTipHbTime' },
    cones: { why: 'TOO MANY CONES DOWN', limit: 'MAX ' + NUM.L2_CONES_MAX, tip: 'lesTipHbCone' },
    ...TOUCH_FAILS },
  adv3: { spin: { why: 'YOU SPUN', limit: 'MAX ' + NUM.DRIFT_SPIN_S + ' S', tip: 'lesTipLost' },
    lost: { why: 'YOU STOPPED', limit: 'MAX ' + NUM.L3_STALL_S + ' S', tip: 'lesTipStall' },
    cones: { why: 'TOO MANY CONES DOWN', limit: 'MAX ' + NUM.L3_CONES_MAX,
      tip: 'lesTipDriftCone' },
    short: { why: 'THE SLIDE WAS NOT HELD LONG ENOUGH', limit: 'MIN ' + NUM.DRIFT_CHAIN_S + ' S',
      tip: 'lesTipShort' },
    time: { why: 'OUT OF TIME', limit: 'MAX ' + NUM.DRIFT_TIMEOUT_S + ' S',
      tip: 'lesTipDriftTime' }, ...TOUCH_FAILS },
  adv4: { lights: { why: 'LIGHTS OFF', limit: 'ON BY ' + NUM.LIGHTS_S + ' S', tip: 'lesTipLights' },
    time: { why: 'OUT OF TIME', limit: 'MAX ' + NUM.L4_TIME_S + ' S',
      tip: FIX.clearlessons ? 'lesLapTime' : 'lesTipTime' },
    cones: { why: 'TOO MANY CONES DOWN', limit: 'MAX ' + NUM.L4_CONES_MAX,
      tip: 'lesTipNightCone' },
    lost: { why: 'OFF THE ROUTE', limit: 'MAX ' + NUM.L4_LOST_M + ' M', tip: 'lesTipRoute' },
    box: { why: 'PAST THE BOX', limit: 'MAX ' + NUM.L4_PAST_BOX_M + ' M', tip: 'lesTipBox' },
    ...TOUCH_FAILS },
};

// (?clearlessons: the ways the rebuilt lessons no longer have: lesson 1's slides and barrier, the
// path, lesson 4's cones and stray)
if (FIX.clearlessons) {
  for (const key of ['late', 'notcaught', 'barrier', 'spin', 'path']) delete LESSON_FAILS.adv1[key];
  for (const key of ['cones', 'lost']) delete LESSON_FAILS.adv4[key];
}

/**
 * A way of failing as the card and the end sheet write it.
 * @param lessonId the lesson
 * @param key the way
 * @param got what the run did against the limit, with its unit (the sheet's; none on the card)
 * @returns the rule, then what was done, then the limit
 */
export const failText = (lessonId: LessonId, key: string, got?: string): string => {
  const { why, limit } = LESSON_FAILS[lessonId][key];
  return [why, got, limit].filter(Boolean).join(' \u00b7 ');
};

/**
 * Ends the lesson as failed (the first way counts).
 * @param state the lesson (changed)
 * @param key the way, of LESSON_FAILS
 * @param nearTip the tip for a run that had part of it right, or null for the way's own
 * @param got what the run did against the limit, with its unit
 */
export function failLesson(state: LessonState, key: string, nearTip: CueIdea | null = null,
  got?: string): void {
  if (state.fail || state.done) return;
  const way = LESSON_FAILS[state.id][key];
  state.fail = { key, why: failText(state.id, key, got), rule: way.why, tip: nearTip ?? way.tip };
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

// s before a coaching line is asked for again while the car still shows it
const COACH_AGAIN_S = 1;

/**
 * Asks for a COACHING line (part of it is right: what is, and the one next thing), again each
 * COACH_AGAIN_S while it still holds: the instructor says it when he is free, or not at all.
 * @param state the lesson (its cues grow)
 * @param idea the line (lesNear...)
 */
export const coach = (state: LessonState, idea: CueIdea): void =>
  say(state, idea, false, COACH_AGAIN_S);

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
