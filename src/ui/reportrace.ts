// ui/reportrace.ts - WHAT THE RACE REPORT SAYS (?racereport, with ?report=1; ui/racerecord.ts keeps
// the notebook): once a race is on, each sim step watches every driver; at the results (or when the
// race is left, or the page is) one post holds the RIVALS slider's stop, the difficulty, each
// rival's rank, skill, pace, corner gain, car and levels, every car's lap times, and the rolls,
// spins, road leavings and touches. Read-only: it never changes a car.
import { FIX } from '../core/fixes.ts';
import { game, shared } from '../game/state.ts';
import type { GameCar } from '../game/state.ts';
import { LEVEL } from '../world/state.ts';
import { rolling } from '../roll.ts';
import { rankAt } from '../story/ranks.ts';
import { climbOfSkill } from '../story/careerramp.ts';
import { DIFF } from '../ai/difficulty.ts';
import type { RaceFlow } from '../raceflow.ts';
import type { CarLevels } from '../carlevels.ts';
import { armRaceRecord, isRacePending, markRacePosted, raceEvents, raceRecs, raceSerial, recOf,
  watchDriver } from './racerecord.ts';
import type { DriverInfo, DriverRec, Scene } from './racerecord.ts';

const round = (value: number) => Math.round(value * 100) / 100;
// each AI car's levels as it was built (game/grid.ts makeRacer)
const BUILDS = new WeakMap<object, CarLevels | null>();
// the race being watched, kept for a post after the game has moved on
let watchedFlow: RaceFlow | null = null;
let isRaceOn = false;

/** @returns true when the race report is switched on and the page reports */
const isReporting = (): boolean => FIX.racereport && !!shared.reporter;

/**
 * Notes the levels an AI car was built at.
 * @param car the AI car
 * @param levels its levels (null: its stock)
 */
export function noteRaceBuild(car: object, levels: CarLevels | null): void {
  if (FIX.racereport) BUILDS.set(car, levels);
}

/**
 * The place of a car in the race now: one more than the cars further round the lap.
 * @param car the car
 * @returns 1 = the front
 */
function placeOf(car: object): number {
  const key = (each: GameCar) => each._prog ?? -1e6;
  const mine = key(car as GameCar);
  let place = 1;
  if (game.car !== car && key(game.car) > mine) place++;
  for (const entry of game.ai) if (entry.car !== car && key(entry.car) > mine) place++;
  return place;
}

const SCENE: Scene = { now: 0, lapLength: 1, placeOf };

/** A rival's final dials, as the report reads them. */
type Dials = { skill: number; pace: number; cornerGain?: number };

/**
 * A rival's ranks: the one it was dealt (the climb point in the field's kinds, before its personal
 * spread; else the skill's) and the one its final skill reads as.
 * @param car the rival's car
 * @param traits its final dials
 * @returns the dealt rank and point, and the rank by skill
 */
function ranksOf(car: GameCar, traits: Dials | undefined) {
  const dealt = shared.aiTune?.kinds?.[car._dealIx ?? -1]?.own?.along ?? null;
  const bySkill = traits ? rankAt(climbOfSkill(shared.aiDiff, traits.skill)) : null;
  return { rank: dealt === null ? bySkill : rankAt(dealt),
    dealt: dealt === null ? null : round(dealt), rankSkill: bySkill };
}

/**
 * A driver's facts for the report.
 * @param car the car
 * @param driver 0 for you, then the rivals in the order dealt
 * @returns the facts
 */
function describe(car: GameCar, driver: number): DriverInfo {
  const spec = car.spec as { id?: string; name?: string };
  const entry = game.ai.find((each) => each.car === car);
  const traits = entry?.drv.traits as Dials | undefined;
  const levels = driver === 0 ? game.car.levels : BUILDS.get(car);
  return { id: driver, name: driver === 0 ? 'YOU' : car.driverName ?? null,
    car: spec.id ? spec.id.split('#')[0] : null, carName: spec.name ?? null,
    ...ranksOf(car, traits),
    skill: traits ? round(traits.skill) : null, pace: traits ? round(traits.pace) : null,
    cornerGain: traits?.cornerGain ?? null, levels: levels ? { ...levels } : null };
}

/**
 * Watches every driver for one sim step (game/order.ts stepOrder), from the green flag.
 * @param cars you, then the rivals
 */
export function stepRaceWatch(cars: GameCar[]): void {
  const flow = game.flow;
  if (!isReporting() || !flow || !('entries' in flow) || flow.state === 'done'
    || !game.start.green) return;
  watchedFlow = flow as RaceFlow;
  isRaceOn = true;
  SCENE.now = flow.t;
  SCENE.lapLength = LEVEL.subtrack ? LEVEL.subtrack.totalDist : 1;
  for (let i = 0; i < cars.length; i++) {
    const car = cars[i];
    const rec = recOf(car, () => describe(car, i === 0 ? 0 : (car._dealIx ?? i - 1) + 1));
    watchDriver(rec, car, rolling(car as never), SCENE);
  }
}

/**
 * One driver's line of the post.
 * @param rec the driver's record
 * @returns the facts, with its lap times
 */
function driverLine(rec: DriverRec) {
  const entry = watchedFlow?.entries.find((each) => each.car === rec.car);
  return { ...rec.info, laps: (entry?.laps ?? []).map(round), touches: rec.touches,
    spins: rec.spins, offs: rec.offs, rolls: rec.rolls };
}

/**
 * The race's report, for the results post (or a partial one).
 * @param isFinal the race ran to its end
 * @returns the report, or undefined when the switch is off or nothing was watched
 */
export function raceInfo(isFinal: boolean) {
  if (!isReporting() || !isRaceOn) return undefined;
  const { rolls, spins, offs } = raceEvents();
  if (isFinal) markRacePosted();
  return { race: raceSerial(), partial: !isFinal, t: round(watchedFlow?.t ?? 0),
    stop: shared.aiTune?.stop ?? null,
    difficulty: { index: shared.aiDiff, name: DIFF[shared.aiDiff]?.[0] ?? null },
    drivers: [...raceRecs()].map(driverLine), rolls, spins, offs };
}

/**
 * Posts what there is of a race that was left (the page hidden, the menu, a new race).
 * @param isMenuOnly post only when the game is in the menu (the per-frame check)
 */
export function sendRacePartial(isMenuOnly = false): void {
  if (!isReporting() || !isRacePending() || (isMenuOnly && shared.mode !== 'menu')) return;
  const info = raceInfo(false);
  markRacePosted();
  if (info) shared.reporter!.results({ partial: true, race: info, rows: [] });
}

/** A new race begins: what is left of the last one is posted, the notebook cleared. */
export function beginRaceReport(): void {
  if (!isReporting()) return;
  sendRacePartial();
  armRaceRecord();
  watchedFlow = null;
  isRaceOn = false;
}
