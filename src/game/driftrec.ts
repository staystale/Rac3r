// game/driftrec.ts - THE DRIFT RUN RECORDER (?driftrec, with ?drift, ?driftevent and ?report=1;
// docs/specs/drift.md, drift round 6 step 1): while YOUR qualifying run is live it samples the car
// every SAMPLE_S of sim time, and at the run's end posts the trace ONCE through the phone report
// (ui/report.ts, kind "trace") for tools/drifttrace.mjs and, later, the AI that learns from you.
// Sampled by SIM TIME, not by course metre: a run costs the same however fast it goes, a car that
// stands still still shows (the stop rule), and every sample carries the course distance s, so a
// reader can resample per metre. Read-only: it never changes the car, the judge or the run.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from '../world/state.ts';
import { splitOf } from '../ai/driftJudge.ts';
import { shared } from './state.ts';
import type { DriftRun, RunReading } from '../ai/driftRun.ts';
import type { CarInput } from '../vehicle.ts';
import type { SubtrackHit } from '../world/types.ts';

// the recorder's format version (tools/drifttrace.mjs reads it)
export const REC_VERSION = 1;
// s of sim time between samples
const SAMPLE_S = 0.1;
// the columns of one sample, in order (also in every post, so a reader needs no table)
export const REC_COLS = ['t', 's', 'lat', 'x', 'y', 'head', 'speed', 'beta', 'yaw', 'angle',
  'steer', 'throttle', 'brake', 'hand', 'gear', 'rpm', 'line', 'angleP', 'style', 'deduct'];

/** What a sample reads of the car (a vehicle.ts Car has them). */
interface RecCar { x: number; y: number; vx: number; vy: number; heading: number; yawRate: number;
  gear: number; rpm: number; spec: { id?: string; name?: string }; levels?: unknown }

/** The run being recorded. */
interface Recording { rows: number[][]; nextT: number }

let rec: Recording | null = null;

/** @returns the recorder is on (the switches, and the report is going) */
export const driftRecOn = (): boolean => FIX.driftrec && FIX.drift && FIX.driftevent
  && !!shared.reporter;

/** Starts a recording: your run begins (game/driftqual.ts beginRun). */
export function driftRecStart(): void {
  rec = driftRecOn() ? { rows: [], nextT: 0 } : null;
}

/** @returns the value rounded to `places` decimals */
const rnd = (value: number, places: number): number => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

/**
 * Samples your run, one physics step, after the judge has read it (game/driftqual.ts
 * stepDriftRun): a row every SAMPLE_S, and one at the run's end.
 * @param run the run (read only)
 * @param car the car
 * @param inp this step's input
 * @param hit the nearest point on the course (the judge's read)
 * @param read the judge's reading of the car this step
 */
export function driftRecStep(run: DriftRun, car: RecCar, inp: CarInput, hit: SubtrackHit,
  read: RunReading): void {
  if (!rec || (run.t < rec.nextT && !run.end)) return;
  rec.nextT = Math.max(rec.nextT + SAMPLE_S, run.t);
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  const beta = Math.atan2(-car.vx * sinH + car.vy * cosH,
    Math.max(1, car.vx * cosH + car.vy * sinH));
  const split = run.event ? splitOf(run.score.judge, run.event) : null;
  const lateral = hit.side === 'left' ? hit.dist : -hit.dist;
  rec.rows.push([rnd(run.t, 2), rnd(read.along, 1), rnd(lateral, 2),
    rnd(car.x, 1), rnd(car.y, 1), rnd(car.heading, 3), rnd(read.speedMs, 2), rnd(beta, 3),
    rnd(car.yawRate, 2), rnd(read.angle, 3), rnd(inp.steer, 2), rnd(inp.throttle, 2),
    rnd(inp.brake, 2), rnd(Number(inp.handbrake), 2), car.gear, Math.round(car.rpm),
    split ? split.line : 0, split ? split.angle : 0, split ? split.style : 0,
    split ? split.deduct : 0]);
}

/**
 * Posts the finished run's trace, once, and drops the recording.
 * @param run the finished run
 * @param car your car
 * @param pass the run's number minus one (0 or 1)
 * @param lapM the lap's length, m
 */
export function driftRecEnd(run: DriftRun, car: RecCar, pass: number, lapM: number): void {
  const taken = rec;
  rec = null;
  if (!taken || !taken.rows.length || !shared.reporter) return;
  shared.reporter.trace({
    v: REC_VERSION, level: LEVEL.id, car: car.spec.id ?? null, name: car.spec.name ?? null,
    levels: car.levels ?? null, run: pass + 1, end: run.end, points: run.points,
    split: run.split, lapM: rnd(lapM, 1), durS: rnd(run.t, 2), dtS: SAMPLE_S,
    cols: REC_COLS, rows: taken.rows,
  });
}
