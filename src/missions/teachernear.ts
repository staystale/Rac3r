// missions/teachernear.ts - WHAT THE TEACHER SAYS WHEN A LEARNER HAS IT HALF RIGHT: nearly in the
// box, a little past it, a wheel off the road. Each is said once a run, as a reminder
// (missions/examinerwatch.ts), and only in a lesson: THE TEST has no coaching. No game imports:
// the node tools read this file too.
import type { Mission, MissionBox } from './types.ts';
import type { Wordings } from './wording.ts';

/** One thing half right: its name (said once a run) and the words. */
export interface NearLine { id: string; words: Wordings }

/** What the teacher reads of the run and the car. */
export interface NearRun {
  share: number;   // the share of the car in a stop goal's box
  off: number;   // s a wheel has been off the road
  steps: { index: number; share: number };   // the step in hand and the share of the car in its box
}

// the share of the car in the box from which it is nearly in; s a wheel is off before he says so
// (the rule fails it at 1 s); m/s: slower than this the car has stopped
const NEARLY_SHARE = 0.3, OFF_S = 0.3, STOPPED_MPS = 0.15;

/** The teacher's lines for what is half right. */
export const TEACHER_NEAR: Record<'short' | 'past' | 'road', NearLine> = {
  short: { id: 'near-short', words: ['NEARLY IN. ROLL FORWARD GENTLY, THEN STOP.',
    'GOOD, NEARLY THERE. A LITTLE GAS, THEN BRAKE IN THE BOX.'] },
  past: { id: 'near-past', words: ['JUST PAST THE BOX. HOLD R AND ROLL BACK INTO IT.',
    'A LITTLE TOO FAR. HOLD R AND CREEP BACK INTO THE BOX.'] },
  road: { id: 'near-road', words: ['A WHEEL IS OFF THE ROAD. STEER BACK GENTLY.',
    'YOU HAVE A WHEEL OFF THE ROAD. EASE OFF, AND STEER BACK.'] },
};

/** @returns the box the car is to stop in now, or null */
function stopBoxOf(mission: Mission, run: NearRun):
  { box: MissionBox; share: number; minShare: number } | null {
  const { goal } = mission;
  if (goal.kind === 'stop') return { box: goal.box, share: run.share, minShare: goal.minShare };
  const step = goal.kind === 'steps' ? goal.steps[run.steps.index] : undefined;
  if (step?.kind !== 'reach' || !step.stillS) return null;
  return { box: step.box, share: run.steps.share, minShare: step.minShare };
}

/**
 * What the learner has half right now.
 * @param mission the mission (only a teacher's lesson has lines)
 * @param run the run's numbers
 * @param car the car: its place, m, and its speed, m/s
 * @returns the line, or null when there is nothing to say
 */
export function teacherNear(mission: Mission, run: NearRun,
  car: { x: number; y: number; speedMps: number }): NearLine | null {
  if (!mission.teacher) return null;
  if (run.off > OFF_S) return TEACHER_NEAR.road;
  const stop = stopBoxOf(mission, run);
  if (!stop || car.speedMps > STOPPED_MPS) return null;
  if (stop.share < NEARLY_SHARE || stop.share >= stop.minShare) return null;
  const { box } = stop, cos = Math.cos(box.heading), sin = Math.sin(box.heading);
  const along = (car.x - box.x) * cos + (car.y - box.y) * sin;
  const across = (car.y - box.y) * cos - (car.x - box.x) * sin;
  // (beside the box: rolling on or back does not put it in)
  if (Math.abs(across) > Math.abs(along)) return null;
  return along > 0 ? TEACHER_NEAR.past : TEACHER_NEAR.short;
}
