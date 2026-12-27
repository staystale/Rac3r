// missions/teachernear.ts - WHAT THE TEACHER SAYS WHEN A LEARNER HAS IT HALF RIGHT: nearly in the
// box, a little past it, a wheel off the road. Each is said once a run, as a reminder
// (missions/examinerwatch.ts), and only in a lesson: THE TEST has no coaching.
// ?praise: AND WHAT GOES WELL, in both: a stretch of road driven without a fault, said the same way
// but last of all, and only where no direction is near.
// The node tools read this file too.
import { FIX } from '../core/fixes.ts';
import { game } from '../game/state.ts';
import { directionNear } from './examiner.ts';
import type { Mission, MissionBox } from './types.ts';
import type { Wordings } from './wording.ts';

/** One thing half right: its name (said once a run) and the words. */
export interface NearLine { id: string; words: Wordings }

/** What the teacher reads of the run and the car. */
export interface NearRun {
  share: number;   // the share of the car in a stop goal's box
  off: number;   // s a wheel has been off the road
  // the step in hand and the share of the car in its box
  steps: { index: number; share: number; advice?: { size: number } };
  // ?praise: s over the limit so far, the side of the road, the faults, and the stretch in hand
  slow?: number; keep?: { overS: number; wrongWayS: number; minorTops: number[] };
  signals?: { faults: string[] }; exam?: { stretch: Stretch; reminded: Set<string> };
}

/** ?praise: the stretch of road driven without a fault so far. */
export interface Stretch { cleanM: number; faults: number; slowS: number; atS: number;
  saidS: number }

/** @returns a fresh stretch */
export const newStretch = (): Stretch => ({ cleanM: 0, faults: 0, slowS: 0, atS: 0,
  saidS: -Infinity });

/** What is read of the car: its place, m, its speed, m/s, the run's clock, s, and the step. */
export interface NearRunCar { x: number; y: number; speedMps: number; t?: number;
  stepIndex?: number }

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

// ?praise, the road: m driven without a fault, m/s that counts as driving along, praises in a run,
// s between two, and s that must be clear of the next direction (the words and a breath)
const CLEAN_M = 150, DRIVING_MPS = 5, ROAD_PRAISES = 2, PRAISE_GAP_S = 60, CLEAR_S = 4.5;
const PRAISE = 'praise-';

/** The words for a stretch of road well driven, by who is in the car. */
export const ROAD_PRAISE: Record<'teacher' | 'examiner', Wordings> = {
  teacher: ["LOVELY DRIVING. I'VE STOPPED GRIPPING THE DOOR.",
    'VERY TIDY DRIVING. MY KNEES HAVE FINALLY RELAXED.',
    'NICE AND STEADY. I COULD GET USED TO THIS.'],
  examiner: ['GOOD, STEADY DRIVING. MY PEN IS GETTING COLD.',
    'NICELY DRIVEN. NOTHING NEW TO WRITE DOWN. HOW DULL.',
    'TIDY DRIVING. CARRY ON. I AM RUNNING OUT OF FROWNS.'],
};

/** @returns whether a reminder's name is praise: it gives way to everything else */
export const isPraise = (spotId: string | undefined): boolean => !!spotId?.startsWith(PRAISE);

/**
 * Lengthens the clean stretch by one step, or starts it again at a fault.
 * @param stretch the stretch (changed)
 * @param run the run's numbers
 * @param runS the run's clock, s
 * @param speedMps the car's speed
 */
function keepStretch(stretch: Stretch, run: NearRun, runS: number, speedMps: number): void {
  const { keep, signals, slow: slowS = 0 } = run;
  // (each is a minor fault in THE TEST: a light touch, the wrong side, no signal, a poor park)
  const faults = (game.car?.dmgTouches || 0) + (keep ? keep.minorTops.length : 0)
    + (signals ? signals.faults.length : 0) + (run.steps.advice?.size || 0);
  const isOnWrongSide = !!keep && (keep.overS > 0 || keep.wrongWayS > 0);
  const isClean = !run.off && !isOnWrongSide && slowS === stretch.slowS
    && faults === stretch.faults;
  stretch.cleanM = isClean ? stretch.cleanM + speedMps * (runS - stretch.atS) : 0;
  Object.assign(stretch, { atS: runS, slowS, faults });
}

/**
 * ?praise: a stretch of road without a fault, when it may be said now.
 * @param mission the mission (one with a road and a speed rule)
 * @param run the run's numbers (its stretch is kept up here)
 * @param car the car
 * @returns the praise, or null
 */
function roadPraise(mission: Mission, run: NearRun, car: NearRunCar): NearLine | null {
  const { rules, examiner } = mission, { exam } = run, { t: runS = 0, stepIndex = 0 } = car;
  if (!FIX.praise || !exam || !examiner || !rules.road || !rules.speed) return null;
  const { stretch } = exam;
  keepStretch(stretch, run, runS, car.speedMps);
  if (stretch.cleanM < CLEAN_M || car.speedMps < DRIVING_MPS
    || runS - stretch.saidS < PRAISE_GAP_S) return null;
  const said = [...exam.reminded].filter(isPraise).length;
  if (said >= ROAD_PRAISES
    || directionNear(examiner, stepIndex, car, CLEAR_S)) return null;
  return { id: PRAISE + 'road-' + (said + 1),
    words: ROAD_PRAISE[mission.teacher ? 'teacher' : 'examiner'] };
}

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
 * What the learner has half right now, else what goes well (?praise).
 * @param mission the mission (only a teacher's lesson has lines for what is half right)
 * @param run the run's numbers
 * @param car the car: its place, m, and its speed, m/s
 * @returns the line, or null when there is nothing to say
 */
export function teacherNear(mission: Mission, run: NearRun,
  car: NearRunCar): NearLine | null {
  const praise = roadPraise(mission, run, car);
  return (mission.teacher ? halfRight(mission, run, car) : null) ?? praise;
}

/** @returns the teacher's line for what is half right, or null */
function halfRight(mission: Mission, run: NearRun, car: NearRunCar): NearLine | null {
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
