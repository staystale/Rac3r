// game/laprec.ts - THE LAP RECORDER (?laprec=1, with ?report=1; a DEV TOOL for a test link, never
// part of the game): in TEST MODE on a circuit each lap, on the lap timer's own clock (the one
// game/ghostrun.ts runs ghosts on), is sampled TAPE_HZ times a second (game/laptape.ts). A lap
// that ends clean - no reset, no wall or car hit - is kept on the device with its facts
// (game/lapstore.ts) to be sent from the pause menu. Read-only: it reads the car, the input and
// the lap timer, and writes only its own tape, so the same inputs give the same run with it on.
import { FIX } from '../core/fixes.ts';
import { STEER_FEEL } from '../core/steerfeel.ts';
import { LEVEL } from '../world/state.ts';
import { WEATHER } from '../world/weather.ts';
import { PHYSICS_STEP_SECONDS } from '../vehicle.ts';
import type { CarInput } from '../vehicle.ts';
import { onLane } from './order.ts';
import { nearestPointIndex } from './nearestpoint.ts';
import { game, shared } from './state.ts';
import { TAPE_HZ, TAPE_MAX_S, TAPE_VERSION, newLapTape, pushSample, packTape } from './laptape.ts';
import type { LapTape } from './laptape.ts';
import { keepLap, lapKey } from './lapstore.ts';
import type { Subtrack } from '../world/types.ts';

/** The lap being recorded. */
interface Recording {
  lap: number; tape: LapTape; facts: Record<string, unknown>; clean: boolean;
  hits: number; touches: number; prev: { x: number; y: number } | null; offSamples: number;
}

let rec: Recording | null = null;

/** @returns the recorder is on: its switch, the report going, TEST MODE */
export const lapRecOn = (): boolean => FIX.laprec && !!shared.reporter && !!game.testMode;

/** @returns this session has a lap to record: a circuit with its timer, not a stage or highway */
const hasLaps = (): boolean => shared.mode === 'session' && !!LEVEL.subtrack && !LEVEL.endless
  && !LEVEL.stage;

/**
 * Whether a point is off the track: beyond half the road's width from its centreline (not on a
 * joker, start or pit lane).
 * @param sub the lap
 * @param x world x, m
 * @param y world y, m
 * @returns it is off
 */
function isOffTrack(sub: Subtrack, x: number, y: number): boolean {
  const near = nearestPointIndex(sub, x, y);
  if (near.index < 0) return false;
  const point = sub.pts[near.index];
  const side = (x - point.x) * point.nx + (y - point.y) * point.ny;
  return Math.abs(side) > sub.width / 2 && !onLane(x, y);
}

/**
 * Which wheels are off the track now, one bit each (front left, front right, rear left, rear
 * right), from the wheel places the wear step keeps.
 * @returns the bits
 */
function wheelsOffMask(): number {
  const wheels = game.car.prevWheels, sub = LEVEL.subtrack!;
  let mask = 0;
  if (!wheels) return mask;
  for (let i = 0; i < 4 && i < wheels.length; i++)
    if (isOffTrack(sub, wheels[i].x, wheels[i].y)) mask |= 1 << i;
  return mask;
}

const round = (value: number, places: number): number => {
  const scale = 10 ** places;
  return Math.round(value * scale) / scale;
};

/**
 * What a lap's header says, taken as the lap starts.
 * @param lapNumber the lap's number on the timer
 * @returns the facts
 */
function lapFacts(lapNumber: number): Record<string, unknown> {
  const car = game.car;
  return {
    level: LEVEL.id, dir: (LEVEL as { ghostDir?: string }).ghostDir ?? '',
    car: String(car.spec.id), build: car.build ?? '', levels: car.levels ?? null,
    // a lap from a standstill is the first one after the grid; the rest are flying
    flying: lapNumber > 1,
    tyre: { id: car.spec.tyre?.id ?? 'pre-spun',
      wear: (car.tyreWear ?? []).map((worn) => round(worn, 3)),
      tempC: car.tyreT.map((temp) => round(temp, 1)) },
    weather: { kind: WEATHER.kind, trackC: round(WEATHER.trackC, 1),
      airC: round(WEATHER.tempC, 1) },
    aids: { abs: !!car.absOn, tcs: !!car.tcsOn, auto: !!car.autoBox,
      steer: { ...STEER_FEEL } },
    diff: shared.aiDiff, ai: shared.aiCount,
  };
}

/**
 * Starts recording a lap.
 * @param lapNumber the lap's number on the timer
 * @returns the recording
 */
function beginLap(lapNumber: number): Recording {
  return { lap: lapNumber, tape: newLapTape(), facts: lapFacts(lapNumber), clean: true,
    hits: game.car.dmgHits ?? 0, touches: game.car.dmgTouches ?? 0, prev: null, offSamples: 0 };
}

/**
 * A finished lap: kept on the device when it is clean and fits.
 * @param done the recording
 * @param time the lap's time, s
 */
function endLap(done: Recording, time: number): void {
  const count = done.tape.x.length;
  if (!done.clean || done.tape.bad || !(time > 0) || count / TAPE_HZ > TAPE_MAX_S) return;
  const tape = packTape(done.tape);
  if (!tape) return;
  const facts = done.facts as { level: string; car: string; build: string };
  keepLap({ ...done.facts, v: TAPE_VERSION, id: Math.random().toString(36).slice(2, 10),
    key: lapKey(facts.level, facts.car, facts.build), time: round(time, 3), clean: true,
    offSamples: done.offSamples, tape });
}

/**
 * Marks the lap unclean on a reset (the car jumped further than it can drive in a step) or a
 * hit (a wall or a car: the damage counters moved).
 * @param now the recording
 */
function judgeClean(now: Recording): void {
  const car = game.car, speed = Math.hypot(car.vx, car.vy);
  if (now.prev && Math.hypot(car.x - now.prev.x, car.y - now.prev.y)
    > speed * PHYSICS_STEP_SECONDS * 3 + 1) now.clean = false;
  now.prev = { x: car.x, y: car.y };
  if ((car.dmgHits ?? 0) > now.hits || (car.dmgTouches ?? 0) > now.touches) now.clean = false;
}

/**
 * Adds the samples the lap's clock has reached to the recording.
 * @param now the recording
 * @param inp this step's input
 * @param clock the lap's clock, s
 */
function sampleLap(now: Recording, inp: CarInput, clock: number): void {
  const car = game.car;
  while (now.tape.x.length <= clock * TAPE_HZ) {
    const off = wheelsOffMask();
    if (off === 15) now.offSamples++;
    pushSample(now.tape, { x: car.x, y: car.y, heading: car.heading, vx: car.vx, vy: car.vy,
      yawRate: car.yawRate, steer: inp.steer, throttle: inp.throttle, brake: inp.brake,
      handbrake: !!inp.handbrake, gear: car.gear, wheelsOff: off });
  }
}

/**
 * One sim step: starts a lap's recording at the timer's lap, ends the last one at the line.
 * @param inp this step's input
 */
export function stepLapRec(inp: CarInput): void {
  const lap = shared.lapState;
  if (!lapRecOn() || !hasLaps() || !lap.started) {
    rec = null;
    return;
  }
  if (!rec || lap.lap !== rec.lap) {
    if (rec && lap.lastTime != null) endLap(rec, lap.lastTime);
    rec = beginLap(lap.lap);
  }
  judgeClean(rec);
  sampleLap(rec, inp, lap.lapTime);
}
