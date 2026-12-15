// game/driftsim.ts - THE AI'S SOLO RUNS, SIMULATED (?driftevent, docs/specs/drift.md section 8):
// one AI car alone on the lap, driven by the one AI driver with the event's drift ask, on the
// game's own car physics and ground (the same steps game/ai.ts gives an AI car, less what needs
// another car: no other car is on the track), and judged by the same rules as the player's run
// (ai/driftRun.ts). It is stepped in slices (a time budget a frame), so the board can stay alive
// while a field is run.
import { clampWorld } from "../world/crossings.ts";
import { applyGround } from "../world/wear.ts";
import { LEVEL } from "../world/state.ts";
import { hit, repair } from "../damage.ts";
import { PHYSICS_STEP_SECONDS, reset, step } from "../vehicle.ts";
import { rolling, tripCheck } from "../roll.ts";
import { stepTipping } from "../physics/tip.ts";
import { createAIDriver } from "../ai/circuit.ts";
import { finishRun, newRun, readDriftCar, stepRun } from "../ai/driftRun.ts";
import { splitOf } from "../ai/driftJudge.ts";
import { driftPush, noteFieldBest } from "./driftdeal.ts";
import type { DriftEvent } from "../world/driftevent.ts";
import { game } from "./state.ts";
import type { DriftRun, RunReading } from "../ai/driftRun.ts";
import type { AiEntry } from "./state.ts";
import type { SubtrackHit } from "../world/types.ts";

// the seed step between one AI's runs (a prime): its driver's seeded wander differs run to run, so
// the best of two runs is a choice between two drives, not one drive twice
const RUN_SEED_STEP = 104729;
// the step's clock reads (performance.now) once in this many steps, so the budget costs little
const CLOCK_EVERY = 64;

/** One AI run in progress. */
export interface AiRun {
  entry: AiEntry;
  run: DriftRun;
  drv: AiEntry['drv'];
  read: RunReading;
  hit: SubtrackHit;
  ask: DriftEvent;     // the event's ask for this driver (its push is the driver's own)
  bend: number;        // bends passed (the push is read once a bend)
}

// each AI's best earlier run (its own target)
export const OWN_BEST = new WeakMap<AiEntry, number>();

/**
 * Starts an AI car's run: the car mended and on the start, a driver of its own skill whose seed is
 * its run's.
 * @param entry the AI (its car and driver)
 * @param runIndex 0 for its first run, 1 for its second
 * @returns the run
 */
export function startAiRun(entry: AiEntry, runIndex: number): AiRun {
  const car = entry.car, spawn = LEVEL.spawn;
  repair(car);
  reset(car, spawn.x, spawn.y, spawn.heading);
  const traits = entry.drv.traits;
  const seed = (traits.seed + runIndex * RUN_SEED_STEP) % 2147483647 || 1;
  const drv = runIndex ? createAIDriver(LEVEL, { ...traits, seed }) : entry.drv;
  drv.relocate();
  return { entry, run: newRun(), drv,
    read: { angle: 0, speedMs: 0, along: 0, lateral: 0, edgeM: 0, spun: false },
    hit: { dist: Infinity, side: 'left', trackDist: 0, seg: null },
    ask: { ...LEVEL.drift!, push: 0 }, bend: 0 };
}

/**
 * One physics step of an AI run: the fence and the ground, the driver, the car, the judge.
 * @param aiRun the run
 */
export function stepAiRun(aiRun: AiRun): void {
  const car = aiRun.entry.car, dt = PHYSICS_STEP_SECONDS;
  const event = LEVEL.drift!, sub = LEVEL.subtrack!;
  if (moveAiCar(car, aiRun.drv, aiRun.ask, dt)) {
    finishRun(aiRun.run, 'spin');
    return;
  }
  readDriftCar(car, sub, aiRun.hit, aiRun.read);
  stepRun(aiRun.run, event, aiRun.read, sub.totalDist, dt);
  readPush(aiRun, event);
}

/**
 * One physics step of an AI car on its own: the fence and the ground, the driver (no other car is
 * in its way), the car.
 * @param car the car
 * @param drv its driver
 * @param ask the event's ask for it
 * @param dt the step, s
 * @returns true when the car has rolled over
 */
export function moveAiCar(car: AiEntry['car'], drv: AiEntry['drv'], ask: DriftEvent,
  dt: number): boolean {
  const velX = car.vx, velY = car.vy;
  car.absOn = !!game.car.absOn && !!(car.spec.aids && car.spec.aids.abs);
  car.tcsOn = !!game.car.tcsOn && !!(car.spec.aids && car.spec.aids.tcs);
  clampWorld(car, dt);
  hit(car, velX, velY);
  applyGround(car, dt);
  const want = drv.drive(car, dt, { cars: [], lap: 1, laps: 1, drift: ask });
  step(car, want, dt);
  tripCheck(car, dt);
  stepTipping(car, dt);
  return rolling(car);
}

/**
 * Once a bend (the judge's stage pointer has passed another bend): the driver's push from its
 * score against its target.
 * @param aiRun the run
 * @param event the event
 */
export function readPush(aiRun: AiRun, event: DriftEvent): void {
  const judge = aiRun.run.score.judge, bend = judge.stage >> 1;
  if (bend === aiRun.bend) return;
  aiRun.bend = bend;
  const total = splitOf(judge, event).total;
  const bends = (event.zones ?? []).length, own = OWN_BEST.get(aiRun.entry) ?? 0;
  aiRun.ask.push = driftPush(total, bend, bends, own);
}

/**
 * A run has ended: its points join the field's best and the driver's own.
 * @param aiRun the run
 */
function noteEnd(aiRun: AiRun): void {
  const points = aiRun.run.points;
  noteFieldBest(points);
  OWN_BEST.set(aiRun.entry, Math.max(points, OWN_BEST.get(aiRun.entry) ?? 0));
}

/**
 * Steps an AI run until it ends or the budget is spent.
 * @param aiRun the run
 * @param budgetMs the most wall time to take, ms
 * @returns true when the run has ended
 */
export function stepAiRunFor(aiRun: AiRun, budgetMs: number): boolean {
  const startMs = performance.now();
  try {
    for (let count = 0; !aiRun.run.end; count++) {
      stepAiRun(aiRun);
      const isSlice = count % CLOCK_EVERY === CLOCK_EVERY - 1;
      if (isSlice && performance.now() - startMs > budgetMs) break;
    }
  } catch {
    finishRun(aiRun.run, 'error');
  }
  if (aiRun.run.end) noteEnd(aiRun);
  return !!aiRun.run.end;
}
