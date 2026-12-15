// ai/driftRun.ts - ONE SOLO RUN OF A DRIFT EVENT'S QUALIFYING (?driftevent, docs/specs/drift.md
// section 8): the rules that end a run and the score it gives, the same code for the player and for
// every AI. Pure but for the one read of the car (readDriftCar); the score is the scorer's own
// (ai/driftScore.ts).
import { querySubtrackInto } from "../world/tyrewall.ts";
import { newDriftScore, scoreStep } from "./driftScore.ts";
import { splitOf } from "./driftJudge.ts";
import type { Split } from "./driftJudge.ts";
import type { DriftScore } from "./driftScore.ts";
import type { DriftEvent } from "../world/driftevent.ts";
import type { Subtrack, SubtrackHit } from "../world/types.ts";

// THE RULES that end a run (a mutable object so a tool can try other numbers):
// - spin: the heading spinRad (rad, 70 deg) off the travel at over spinMs m/s, held spinS s (a
//   swing is not a spin: 0.4 s ended 9 of 16 AI runs, 1.5 s does not)
// - stop: under stopMs m/s for stopS s from the green
// - off the course: the car's middle more than offM m past the road edge (3.5 m: at the armco) for
//   offS s
// MEASURED (tools/scratch/cv-qualsim.mjs, 8 AI x 2 runs on Ebisoo against the real armco): see
// docs/specs/drift.md section 8
export const RULES = { spinRad: 1.22, spinMs: 3, spinS: 1.5, stopMs: 1, stopS: 8, offM: 3.5,
  offS: 1 };
// the longest a run may take, s (the slowest lap measured: 89 s, docs/specs/drift.md section 6)
export const RUN_MAX_S = 150;

/** Why a run ended. */
export type RunEnd = 'finished' | 'spin' | 'stop' | 'off' | 'reset' | 'time' | 'error';

/** One run in progress, or its result. */
export interface DriftRun {
  score: DriftScore;
  t: number;            // s since the green
  progressM: number;    // m driven along the lap from the start (backward counts less)
  lastAlong: number;    // m, the lap distance last step (NaN: none yet)
  finishM: number;      // m of progress that ends the run (set at its first step)
  spinS: number;        // s the car has been spun, in a row
  stillS: number;       // s under RULES.stopMs, in a row
  offS: number;         // s past the edge, in a row
  end: RunEnd | null;   // why it ended (null: still running)
  points: number;       // the run's points: the judges' total (of 100) when finished, else 0
  split: Split | null;  // line / angle / style / deductions of a finished run (ai/driftJudge.ts)
  event: DriftEvent | null; // the event it is judged by (set at its first step)
}

/**
 * A new run.
 * @returns the run
 */
export function newRun(): DriftRun {
  return { score: newDriftScore(), t: 0, progressM: 0, lastAlong: NaN, finishM: Infinity,
    spinS: 0, stillS: 0, offS: 0, end: null, points: 0, split: null, event: null };
}

/** What a run reads of a car this step. */
export interface RunReading {
  angle: number;       // rad, + into the bend (ai/driftScore.ts DriftReading)
  speedMs: number;
  along: number;       // m, the lap distance
  lateral: number;     // m off the road's middle, + toward the bend's inside
  edgeM: number;       // m the car's middle is past the road's edge (negative: on the road)
  spun: boolean;       // the heading is RULES.spinRad off the travel at over spinMs m/s
}

/** The car fields a reading needs (a vehicle.ts Car has them). */
export interface ReadCar { x: number; y: number; vx: number; vy: number; heading: number;
  yawRate: number }

/**
 * Reads a car on the lap: the drift angle (+ into the bend, the sign of its yaw), the speed, where
 * it is on the lap and off the middle, how far past the road edge and whether it is spun.
 * @param car the car
 * @param sub the lap
 * @param hit a hit to write into (reused: no allocation per step)
 * @param out the reading to fill
 * @returns out
 */
export function readDriftCar(car: ReadCar, sub: Subtrack, hit: SubtrackHit,
  out: RunReading): RunReading {
  querySubtrackInto(sub, car.x, car.y, hit);
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const speed = Math.hypot(car.vx, car.vy);
  const along = car.vx * cosH + car.vy * sinH;
  const beta = Math.atan2(-car.vx * sinH + car.vy * cosH, Math.max(1, along));
  const side = Math.sign(car.yawRate) || 1;
  const travel = Math.atan2(car.vy, car.vx), diff = car.heading - travel;
  const off = Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)));
  out.angle = -side * beta;
  out.speedMs = speed;
  out.along = hit.trackDist;
  out.lateral = side * (hit.side === 'left' ? hit.dist : -hit.dist);
  out.edgeM = hit.dist - sub.width / 2;
  out.spun = off > RULES.spinRad && speed > RULES.spinMs;
  return out;
}

/**
 * Counts a time that a condition holds in a row.
 * @param held the time so far, s
 * @param isTrue the condition now
 * @param dt the step, s
 * @returns the new time
 */
const held = (heldS: number, isTrue: boolean, dt: number): number => (isTrue ? heldS + dt : 0);

/**
 * Advances a run by one step: scores it, moves its progress and ends it on a rule.
 * @param run the run (changed; nothing happens once it has ended)
 * @param event the event's ask
 * @param read the car now
 * @param lapM the lap's length, m
 * @param dt the step, s
 */
export function stepRun(run: DriftRun, event: DriftEvent, read: RunReading, lapM: number,
  dt: number): void {
  if (run.end) return;
  run.event ??= event;
  run.t += dt;
  scoreStep(run.score, event, { angle: read.angle, speedMs: read.speedMs, along: read.along,
    lateral: read.lateral, lap: lapM, spun: read.spun, edgeM: read.edgeM }, dt,
  event.clipLateral ?? 0);
  if (!Number.isFinite(run.lastAlong)) {
    // from the start spot through the line, one lap, to the line again
    run.finishM = lapM + ((lapM - read.along) % lapM);
  } else {
    let delta = read.along - run.lastAlong;
    delta -= Math.round(delta / lapM) * lapM;
    run.progressM += delta;
  }
  run.lastAlong = read.along;
  run.spinS = held(run.spinS, read.spun, dt);
  run.stillS = held(run.stillS, read.speedMs < RULES.stopMs, dt);
  run.offS = held(run.offS, read.edgeM > RULES.offM, dt);
  if (run.progressM >= run.finishM) finishRun(run, 'finished');
  else if (run.spinS >= RULES.spinS) finishRun(run, 'spin');
  else if (run.stillS >= RULES.stopS) finishRun(run, 'stop');
  else if (run.offS >= RULES.offS) finishRun(run, 'off');
  else if (run.t >= RUN_MAX_S) finishRun(run, 'time');
}

/**
 * Ends a run: its points are the score when it finished, else none.
 * @param run the run
 * @param why why it ended
 */
export function finishRun(run: DriftRun, why: RunEnd): void {
  if (run.end) return;
  run.end = why;
  run.split = why === 'finished' && run.event ? splitOf(run.score.judge, run.event) : null;
  run.points = run.split ? run.split.total : 0;
}
