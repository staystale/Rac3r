// game/tandemsim.ts - ONE RUN OF A TANDEM BATTLE (?driftevent, docs/specs/drift.md section 12): two
// cars on the lap, the LEAD judged as a qualifying run, the CHASE on proximity, line and angle
// (ai/tandemJudge.ts). An AI chaser is the one AI driver with a FOLLOWING TARGET: the event's ask
// carries a speed scale (DriftEvent.pace) that holds it at a gap behind the lead and an angle that
// matches the lead's; no second driver. The same judging serves a run in the world (the player on
// one side; game/tandem.ts steps it) and a run computed in the background (both cars AI, stepped
// here in slices with the game's own car physics and contacts).
import { LEVEL } from "../world/state.ts";
import { querySubtrackInto } from "../world/tyrewall.ts";
import { onTrackSmooth } from "../world/tyrewall.ts";
import { repair } from "../damage.ts";
import { hit } from "../damage.ts";
import { PHYSICS_STEP_SECONDS, reset } from "../vehicle.ts";
import { carContacts } from "../contact.ts";
import { createAIDriver } from "../ai/circuit.ts";
import { finishRun, newRun, readDriftCar, stepRun } from "../ai/driftRun.ts";
import { splitOf, WEIGHTS } from "../ai/driftJudge.ts";
import { STALLED_MS, TARGET_GAP_M, chaseSplit, chaseStep, lapGapOf, newChaseJudge }
  from "../ai/tandemJudge.ts";
import { moveAiCar, readPush } from "./driftsim.ts";
import type { DriftRun, RunReading } from "../ai/driftRun.ts";
import type { DriftEvent } from "../world/driftevent.ts";
import type { ChaseJudge, ChaseSplit, Mark } from "../ai/tandemJudge.ts";
import type { AiRun } from "./driftsim.ts";
import type { AiEntry, GameCar } from "./state.ts";
import type { SubtrackHit } from "../world/types.ts";

// the seed step between one AI's runs (a prime), as game/driftsim.ts
const RUN_SEED_STEP = 104729;
// the step's clock reads (performance.now) once in this many steps
const CLOCK_EVERY = 64;
// m: where the chase starts behind the lead's start spot
export const START_GAP_M = 12;
// the chase's speed scale: the gap's share, the gap's rate's share, the limits; under the near
// gap (m) it eases off hard (never ram)
const PACE = { kGap: 0.045, kRate: 0.05, min: 0.5, max: 1.2, nearM: 5, nearPace: 0.6 };
// the chase's brake: from this gap (m), by the closing speed (m/s) and the gap short of it, at most
const BRAKE = { nearM: 8, kRate: 0.12, kGap: 0.05, max: 0.5 };
// the chase's asked angle: the lead's, times this, within these shares of the event's
const ANGLE = { follow: 1.1, min: 0.6, max: 1.1 };

/** One car of a pair: the run it is judged on and what it reads. */
export interface Side {
  car: GameCar;
  entry: AiEntry | null;   // null: the player's car
  run: DriftRun;
  read: RunReading;
  hit: SubtrackHit;
  drv: AiEntry['drv'] | null;
  ask: DriftEvent;
  bend: number;
}

/** One run of a battle: the lead, the chase, the chase's judge. */
export interface PairRun {
  lead: Side;
  chase: Side;
  cj: ChaseJudge;
  t: number;
  done: boolean;
  settled: boolean;        // the chase's marks are set (its run has ended)
  chaseSplit: ChaseSplit;
}

// each AI's first seed (a run's driver is seeded from it)
const BASE_SEED = new WeakMap<AiEntry, number>();

/**
 * A side of a pair.
 * @param car the car
 * @param entry its AI, or null for the player's car
 * @param runIndex the AI's run counter (seeds its driver)
 * @returns the side
 */
function newSide(car: GameCar, entry: AiEntry | null, runIndex: number): Side {
  let drv: Side['drv'] = null;
  if (entry) {
    const traits = entry.drv.traits;
    const base = BASE_SEED.get(entry) ?? traits.seed;
    BASE_SEED.set(entry, base);
    const seed = (base + runIndex * RUN_SEED_STEP) % 2147483647 || 1;
    drv = createAIDriver(LEVEL, { ...traits, seed });
    entry.drv = drv;
  }
  return { car, entry, run: newRun(), drv,
    read: { angle: 0, speedMs: 0, along: 0, lateral: 0, edgeM: 0, spun: false },
    hit: { dist: Infinity, side: 'left', trackDist: 0, seg: null },
    ask: { ...LEVEL.drift!, push: 0, pace: 1 }, bend: 0 };
}

/**
 * Puts the lead on the start spot and the chase behind it, both mended, on the road's own heading.
 * @param pair the pair
 */
export function placePair(pair: PairRun): void {
  const sub = LEVEL.subtrack!, spawn = LEVEL.spawn;
  const spot: SubtrackHit = { dist: 0, side: 'left', trackDist: 0 };
  querySubtrackInto(sub, spawn.x, spawn.y, spot);
  const off = spot.side === 'left' ? spot.dist : -spot.dist;
  for (const side of [pair.lead, pair.chase]) repair(side.car);
  reset(pair.lead.car, spawn.x, spawn.y, spawn.heading);
  const back = onTrackSmooth(sub, spot.trackDist - START_GAP_M, off);
  reset(pair.chase.car, back.x, back.y, back.h);
  for (const side of [pair.lead, pair.chase]) side.drv?.relocate();
}

/**
 * A new run of a battle.
 * @param leadCar the lead's car
 * @param leadEntry its AI (null: yours)
 * @param chaseCar the chase's car
 * @param chaseEntry its AI (null: yours)
 * @param runIndex the AI's run counter
 * @returns the pair (not yet placed)
 */
export function newPair(leadCar: GameCar, leadEntry: AiEntry | null, chaseCar: GameCar,
  chaseEntry: AiEntry | null, runIndex: number): PairRun {
  return { lead: newSide(leadCar, leadEntry, runIndex), chase: newSide(chaseCar, chaseEntry,
    runIndex + 1), cj: newChaseJudge(LEVEL.subtrack!.totalDist), t: 0, done: false,
  settled: false, chaseSplit: { prox: 0, line: 0, angle: 0, style: 0, deduct: 0, total: 0 } };
}

/** @returns a side's car as the chase judge reads it */
function markOf(side: Side): Mark {
  return { x: side.car.x, y: side.car.y, along: side.read.along, lateral: side.read.lateral,
    angle: side.read.angle, len: side.car.spec.len,
    stalled: side.read.speedMs < STALLED_MS || side.read.spun };
}

/**
 * The chase's ask for the next step: the speed scale that holds the target gap (faster when far
 * or falling back, slower when near or closing, never to ram) and the lead's angle.
 * @param pair the pair
 */
export function askChase(pair: PairRun): void {
  const { lead, chase, cj } = pair, ask = chase.ask, event = LEVEL.drift!;
  const gap = lapGapOf(lead.read.along, chase.read.along, cj.lap);
  const rate = lead.read.speedMs - chase.read.speedMs;
  let pace = 1 + PACE.kGap * (gap - TARGET_GAP_M) + PACE.kRate * rate;
  pace = Math.max(PACE.min, Math.min(PACE.max, pace));
  if (gap < PACE.nearM) pace = Math.min(pace, PACE.nearPace);
  ask.pace = pace;
  // (too close and closing: lift and brake, harder the closer and the faster it closes)
  const closing = Math.max(0, -rate);
  ask.brake = gap < BRAKE.nearM && closing > 0 ? Math.min(BRAKE.max, BRAKE.kRate * closing
    + BRAKE.kGap * (BRAKE.nearM - gap)) : 0;
  ask.angle = Math.max(ANGLE.min * event.angle, Math.min(ANGLE.max * event.angle,
    ANGLE.follow * cj.leadAngle));
}

/**
 * The lead AI's push: once a bend, its score against the field's best.
 * @param side the lead's side
 */
function askLead(side: Side): void {
  if (side.entry && !side.run.end) readPush(side as unknown as AiRun, LEVEL.drift!);
}

/**
 * One step's judging: both cars read, both runs ruled, the chase judged; the pair is done when the
 * chase's run has ended, or the lead's has on a mistake (the chase is judged as far as it got).
 * @param pair the pair (changed)
 * @param dt the step, s
 */
export function judgePair(pair: PairRun, dt: number): void {
  if (pair.done) return;
  const sub = LEVEL.subtrack!, event = LEVEL.drift!, { lead, chase } = pair;
  for (const side of [lead, chase]) {
    readDriftCar(side.car, sub, side.hit, side.read);
    stepRun(side.run, event, side.read, sub.totalDist, dt);
  }
  pair.t += dt;
  const mistake = !!lead.run.end && lead.run.end !== 'finished';
  // (the chase is judged while the lead is on its lap: not after it has finished)
  if (!lead.run.end || mistake) chaseStep(pair.cj, markOf(lead), markOf(chase), mistake, dt);
  if (mistake) finishRun(chase.run, 'finished');
  if (chase.run.end && !pair.settled) {
    pair.settled = true;
    setChaseSplit(pair);
  }
  // (both runs are judged to their end: a chase that is out leaves the lead its lap)
  if (chase.run.end && lead.run.end) pair.done = true;
  else {
    if (!chase.run.end) askChase(pair);
    askLead(lead);
  }
}

/**
 * The chase's marks now.
 * @param pair the pair
 */
export function setChaseSplit(pair: PairRun): void {
  const run = pair.chase.run, judge = run.score.judge;
  const style = run.event ? splitOf(judge, run.event).style / WEIGHTS.style : 0;
  const progress = Number.isFinite(run.finishM) ? run.progressM / run.finishM : 0;
  pair.chaseSplit = chaseSplit(pair.cj, style, judge.swings, judge.offS, progress);
}

/** @returns the chase's points: its marks when its run finished, else 0 */
export const chasePoints = (pair: PairRun): number => (pair.chase.run.end === 'finished'
  ? pair.chaseSplit.total : 0);

/**
 * One physics step of a pair of AI cars: each moved, the contact, the judging.
 * @param pair the pair
 */
export function stepPair(pair: PairRun): void {
  const dt = PHYSICS_STEP_SECONDS, cars = [pair.lead, pair.chase];
  for (const side of cars) {
    // (your car, when it is one, is not moved here: the world moves it)
    if (side.drv && moveAiCar(side.car, side.drv, side.ask, dt)) finishRun(side.run, 'spin');
  }
  const speeds = cars.map((side) => [side.car.vx, side.car.vy]);
  if (carContacts(cars.map((side) => side.car) as never)) {
    cars.forEach((side, idx) => hit(side.car, speeds[idx][0], speeds[idx][1]));
  }
  judgePair(pair, dt);
}

/**
 * Steps a pair until it is done or the budget is spent.
 * @param pair the pair
 * @param budgetMs the most wall time to take, ms
 * @returns true when the pair is done
 */
export function stepPairFor(pair: PairRun, budgetMs: number): boolean {
  const startMs = performance.now();
  try {
    for (let count = 0; !pair.done; count++) {
      stepPair(pair);
      const isSlice = count % CLOCK_EVERY === CLOCK_EVERY - 1;
      if (isSlice && performance.now() - startMs > budgetMs) break;
    }
  } catch {
    finishRun(pair.lead.run, 'error');
    finishRun(pair.chase.run, 'error');
    pair.done = true;
  }
  return pair.done;
}
