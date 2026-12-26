// game/opentrack.ts - OPEN TRACK (?opentrack; owner 12-25): a track day's traffic, for a Story
// TRACK
// DAY and the ARDS test. No lights, no grid, no countdown: the class's cars are already lapping,
// spread round the lap at speed, when you appear; you start in a pit box (a track with no pit lane:
// at rest at the roadside, clear of any car) and drive out when you like. The AI drive a track day,
// not a race (openTuneOf: tidy, no fighting). Each pits after about OPEN_LAPS_MEAN laps by its own
// pit driving (ai/driverPits.ts, asked through the fuel hook: openPitCtx) and is swapped IN ITS BOX
// for another car and driver of the class, which drives out; a track with no pit lane swaps a car
// in place, only far out of your view. No places, no result: the callers show neither.
import { lcg } from '../core/random.ts';
import { reset } from '../vehicle.ts';
import { placeInFormation } from '../ai/formation.ts';
import { branchesOf, looseBandOf, nearestIdx, planBrakeOf, profileOf, racingLine }
  from '../ai/line.ts';
import { tuneOf } from '../ai/tune.ts';
import { catOf } from '../world/levels/category.ts';
import { onTrackSmooth } from '../world/tyrewall.ts';
import { LEVEL } from '../world/state.ts';
import { dealFieldAgain, makeRacer } from './grid.ts';
import { stepPitJoins } from './pitjoin.ts';
import { shared, game } from './state.ts';
import type { AiCar } from '../ai/types.ts';
import type { PitCtx, PitState } from '../ai/driverPits.ts';
import { fitFreshTyreTemps } from '../world/pitlane.ts';
import type { PitLevel } from '../world/pitlane.ts';
import type { Level } from '../world/types.ts';
import type { AiTune } from '../ai/tune.ts';
import type { AiEntry, GameCar } from './state.ts';

/** What a run did, for the tools. */
export const OPEN_STATS = { swaps: 0, swapsInPlace: 0, swapsSeen: 0 };

// the laps a car drives before it pits, and the spread either side (seeded, per car)
const OPEN_LAPS_MEAN = 3, OPEN_LAPS_SPREAD = 0.5;
// the laps the AI think the event has: never the last, so a stop is always allowed
const OPEN_LAPS = 99;
// m of track per car, and the least and most cars
const METRES_PER_CAR = 150, LEAST_CARS = 6, MOST_CARS = 10;
// the track kinds that get open track (menu/tracks.ts categories): circuits, rallycross, ovals
const OPEN_KINDS = new Set(['circuits', 'rx', 'ovals']);
// the share of its plan speed a car is placed at on the lap
const PLACE_SPEED_SHARE = 0.85;
// m of track kept clear of cars each side of where you start
const CLEAR_START_M = 90;
// s a car in its box stays in view of you before it is swapped anyway; m a car in place must be
// from you (and off screen) to be swapped
const SEEN_WAIT_S = 3, FAR_M = 150;

/**
 * Whether a level is of a kind that gets open track: a circuit, rallycross or oval (not a stage,
 * hill climb, drift or test ground, nor the stadium trucks). The menu asks this: a venue's lap is
 * built only when it is entered.
 * @param level the level
 * @returns true when it is
 */
export function isOpenTrackLevel(level: Level): boolean {
  return OPEN_KINDS.has(catOf(level)) && !level.id.startsWith('sst-');
}

/** @returns this session is an open track one on a level with a lap */
export const isOpenTrackRun = (): boolean => !!shared.openTrack && !!LEVEL.subtrack
  && !LEVEL.stage && !LEVEL.endless;

/**
 * How many cars the track day holds: one a METRES_PER_CAR of lap, LEAST_CARS to MOST_CARS, and
 * leaving boxes free for them to pit in.
 * @param level the level
 * @returns the AI cars
 */
export function openFieldSize(level: Level): number {
  const lap = level.subtrack?.totalDist ?? 0, boxes = (level as PitLevel).pits?.boxes.length;
  const wanted = Math.max(LEAST_CARS, Math.min(MOST_CARS, Math.round(lap / METRES_PER_CAR)));
  return boxes === undefined ? wanted : Math.min(wanted, Math.max(1, boxes - 2));
}

/**
 * The AI dials of a track day: the race's own for the difficulty (its pace, line and spread as a
 * race deals them), calm drivers: little risk, aggression and defence, few mistakes.
 * @param diff the difficulty, 0..4
 * @returns the dials
 */
export function openTuneOf(diff: number): AiTune {
  return { ...tuneOf(diff), risk: 0.3, aggression: 0.1, defence: 0.1, mistakes: 0.4 };
}

/**
 * The pit stops the AI are asked for: a car whose time has come stops (the fuel hook says SHORT),
 * with nothing to fill.
 * @returns the race's stops, as ai/driverPits.ts reads them
 */
export function openPitCtx(): PitCtx {
  return { on: true, compulsory: false,
    fuel: { short: (car: AiCar) => isDue(car as unknown as GameCar), topUp: () => 0 } };
}

/** @returns the laps the AI are told the event has */
export const openLaps = (): number => OPEN_LAPS;

/**
 * Whether a car's time to pit has come.
 * @param car the car
 * @returns true once it has driven its laps
 */
function isDue(car: GameCar): boolean {
  return car._otAt !== undefined && (car._prog ?? -Infinity) >= car._otAt;
}

// the serial of the next swap (seeds its car) and the run's seed
let serial = 0, runSeed = 1;

/**
 * Sets a car's time to pit once its progress is known: about OPEN_LAPS_MEAN laps from now.
 * @param car the car
 * @param total the lap, m
 */
function setDue(car: GameCar, total: number): void {
  const rnd = lcg((runSeed * 31 + (car._dealIx ?? 0) * 977 + serial * 7919) >>> 0);
  rnd();
  car._otAt = (car._prog as number)
    + (OPEN_LAPS_MEAN + (rnd() - 0.5) * 2 * OPEN_LAPS_SPREAD) * total;
}

/**
 * Where each AI car is put: spread round the lap, staggered across it, keeping clear of where
 * you start.
 * @param count the cars
 * @param total the lap, m
 * @param clearD the lap distance you start at, m (-1: none)
 * @returns the lap distance of each, m
 */
function spreadDistances(count: number, total: number, clearD: number): number[] {
  const rnd = lcg((runSeed * 17 + 5) >>> 0), out: number[] = [];
  const phase = rnd() * total / count;
  for (let i = 0; i < count; i++) {
    let dist = phase + (i + (rnd() - 0.5) * 0.3) * total / count;
    if (clearD >= 0) {
      const gap = (((dist - clearD) % total) + total) % total;
      if (gap < CLEAR_START_M) dist += CLEAR_START_M;
      else if (gap > total - CLEAR_START_M) dist -= CLEAR_START_M;
    }
    out.push(((dist % total) + total) % total);
  }
  return out;
}

/**
 * The line and branches a driver drives (its own band on loose ground: ai/circuit.ts).
 * @param entry the AI entry
 * @returns the racing line and the branches
 */
function pathsOf(entry: AiEntry) {
  const line = racingLine(LEVEL, looseBandOf(LEVEL, entry.drv.traits.skill));
  return { line, branches: branchesOf(LEVEL, line) };
}

/**
 * Puts one AI car on the lap at a distance, rolling at a share of its plan's speed.
 * @param entry the AI entry
 * @param dist the lap distance, m
 * @param side m off the centreline
 */
function placeOnLap(entry: AiEntry, dist: number, side: number): void {
  const sub = LEVEL.subtrack!, pose = onTrackSmooth(sub, dist, side);
  const { drv, car } = entry, { line } = pathsOf(entry);
  const plan = profileOf(line, car.spec as never, line, planBrakeOf(line, drv.traits),
    drv.traits.paceK);
  const speed = Math.max(8, plan[nearestIdx(line.pts, pose.x, pose.y)] * PLACE_SPEED_SHARE);
  placeInFormation(car, pose, speed);
}

/**
 * Puts you where an open track starts you: in the pit lane's last box (the one by its exit), else
 * at rest at the roadside in the widest gap between the cars.
 * @param dists the AI cars' lap distances, m
 * @returns the lap distance you start at, m (-1: the pit lane's, not on the lap)
 */
function placePlayer(dists: number[]): number {
  const level = LEVEL as PitLevel, pits = level.pits, sub = LEVEL.subtrack!;
  if (pits) {
    const box = pits.boxes[pits.boxes.length - 1];
    reset(game.car, box.x, box.y, box.heading);
    return -1;
  }
  const sorted = [...dists].sort((first, second) => first - second);
  let best = 0, bestGap = -1;
  sorted.forEach((dist, i) => {
    const next = i + 1 < sorted.length ? sorted[i + 1] : sorted[0] + sub.totalDist;
    if (next - dist > bestGap) { bestGap = next - dist; best = dist + (next - dist) / 2; }
  });
  const edge = sub.width / 2 - game.car.spec.wid / 2 - 0.5;
  const pose = onTrackSmooth(sub, best, edge);
  reset(game.car, pose.x, pose.y, pose.h);
  return best;
}

/**
 * Lays an open track field once spawnAI has dealt it: every AI car spread round the lap at speed,
 * you in a box or at the roadside.
 */
export function layOpenTrack(): void {
  serial = 0;
  OPEN_STATS.swaps = 0;
  OPEN_STATS.swapsInPlace = 0;
  OPEN_STATS.swapsSeen = 0;
  runSeed = (shared.dealSeed ?? 0) || 1 + Math.floor(Math.random() * 1e6);
  const total = LEVEL.subtrack!.totalDist, count = game.ai.length;
  const startD = (LEVEL as PitLevel).pits?.exitD ?? -1;
  const dists = spreadDistances(count, total, startD);
  game.ai.forEach((entry, i) => placeOnLap(entry, dists[i], i % 2 ? 1.2 : -1.2));
  placePlayer(dists);
  // (a lent car, the ARDS test's, waits ready to go: its tyres off their blankets, as a pit stop's)
  if (shared.testDrive) fitFreshTyreTemps(game.car);
}

/**
 * Builds a fresh car and driver of the class to take an AI entry's place, carrying over where it
 * is, its speed and (in the pits) the stop it is in, so it drives out as the old one would have.
 * @param entry the entry
 */
function swapRacer(entry: AiEntry): void {
  const old = entry.car, oldDrv = entry.drv, index = old._dealIx ?? 0;
  serial++;
  const others = new Set(game.ai.filter((each) => each !== entry).map((each) =>
    String(each.car.spec.id).split('#')[0]));
  let deal = dealFieldAgain(game.ai.length, runSeed * 131 + serial * 7919);
  for (let tries = 1; tries < 5 && others.has(deal.ids[index]); tries++) {
    deal = dealFieldAgain(game.ai.length, runSeed * 131 + serial * 7919 + tries * 104729);
  }
  const used = new Set([game.car.num, ...game.ai.map((each) => each.car.num)]);
  let num = deal.nums[index];
  while (used.has(num)) num = num % 98 + 2;
  deal.nums[index] = num;
  const { car, drv } = makeRacer(deal, index);
  placeInFormation(car, { x: old.x, y: old.y, h: old.heading }, Math.hypot(old.vx, old.vy));
  car._prog = old._prog;
  car._lastQ = old._lastQ;
  car._slot = old._slot;
  car._otFresh = true;
  setDue(car, LEVEL.subtrack!.totalDist);
  const pit = (oldDrv.state as { pit?: PitState }).pit;
  drv.state.t = oldDrv.state.t;
  if (pit) {
    (car as { _pitPick?: number })._pitPick = (old as { _pitPick?: number })._pitPick;
    (car as { _inBox?: boolean })._inBox = (old as { _inBox?: boolean })._inBox;
    (drv.state as { pit?: PitState }).pit = { ...pit };
    const onLane = oldDrv.state.path === pathsOf(entry).branches.pit;
    drv.state.path = onLane ? pathsOf({ car, drv } as AiEntry).branches.pit! : drv.state.path;
    drv.state.i = oldDrv.state.i;
  }
  entry.car = car;
  entry.drv = drv;
  entry.stuckWatch = undefined;
  entry.progressFrom = undefined;
  entry.obs = undefined;
  entry.offT = 0;
  entry.beachT = 0;
}

/**
 * One car's step: its time set once it is on the lap, and a swap when it stands in its box (in
 * the pits), or when it is due and far out of view (no pit lane).
 * @param entry the AI entry
 * @param isSeen whether a point is on your screen
 * @param dt the step, s
 */
function stepEntry(entry: AiEntry, isSeen: (x: number, y: number) => boolean, dt: number): void {
  const car = entry.car, total = LEVEL.subtrack!.totalDist;
  if (car._otAt === undefined && car._prog !== undefined) setDue(car, total);
  const pit = (entry.drv.state as { pit?: PitState }).pit;
  if (pit?.phase !== 'stopped') car._otFresh = false;
  if ((car as { trailer?: unknown }).trailer) return;
  if ((LEVEL as PitLevel).pits) stepBoxSwap(entry, pit, isSeen, dt);
  else if (isDue(car) && !isSeen(car.x, car.y)
    && Math.hypot(car.x - game.car.x, car.y - game.car.y) >= FAR_M) {
    OPEN_STATS.swapsInPlace++;
    swapRacer(entry);
  }
}

/**
 * A car standing in its box is swapped; one you can see keeps its stop up to SEEN_WAIT_S longer
 * (the stop is held), then is swapped anyway.
 * @param entry the AI entry
 * @param pit its stop's state
 * @param isSeen whether a point is on your screen
 * @param dt the step, s
 */
function stepBoxSwap(entry: AiEntry, pit: PitState | undefined,
  isSeen: (x: number, y: number) => boolean, dt: number): void {
  const car = entry.car;
  if (pit?.phase !== 'stopped' || car._otFresh) return;
  const seen = isSeen(car.x, car.y);
  car._otWaitS = seen ? (car._otWaitS ?? 0) + dt : 0;
  if (seen && car._otWaitS < SEEN_WAIT_S) {
    pit.until = Math.max(pit.until, entry.drv.state.t + 0.5);
    return;
  }
  if (seen) OPEN_STATS.swapsSeen++;
  OPEN_STATS.swaps++;
  swapRacer(entry);
}

/**
 * The open track's step, once a sim step.
 * @param isSeen whether a point is on your screen
 * @param dt the step, s
 */
export function stepOpenTrack(isSeen: (x: number, y: number) => boolean, dt: number): void {
  for (const entry of game.ai) stepEntry(entry, isSeen, dt);
  stepPitJoins(LEVEL as PitLevel, dt);
}
