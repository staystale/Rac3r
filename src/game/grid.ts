// grid.ts — AI cars: liveries, the starting grid and spawning.
import { fillForRace } from './fuel.ts';
import { hwLevel } from './state.ts';
import { lcg } from "../core/random.ts";
import { makeCar, reset } from '../vehicle.ts';
import { GRAVITY, ROSTER, PALETTE, applyLivery, applyTyre, tyreOf } from '../cars.ts';
import { rimColour } from '../carpaint.ts';
import { SPOKES } from '../render/wheelface.ts';
import { HW_SLOT_STEP_M, hwGrid } from '../highwayrace.ts';
import { isOrganised } from '../world/levels/category.ts';
import { FIX } from '../core/fixes.ts';
import { createAIDriver } from '../ai/circuit.ts';
import { aiTraits } from '../ai/traits.ts';
import { tuneOf } from '../ai/tune.ts';
import { carGrip, lineRun, planGrips } from '../ai/line.ts';
import { lineTimes, planTimeAt } from '../ai/lineplan.ts';
import { LEVEL } from "../world/state.ts";
import { splitLineDist } from "../world/splitstart.ts";
import { onTrack, querySubtrack } from "../world/tyrewall.ts";
import { START_STEP, ROLL_BACK } from './order.ts';
import { shared, game } from './state.ts';
import { STAGE_PLAN_RATIO } from '../raceflow.ts';
import { racerCount } from './racercount.ts';
import { takeHeldSeed } from './fieldahead.ts';
import { layStageTracks } from './stagetracks.ts';
import { prefillStageSplits } from './stagepos.ts';
import type { GameCar } from './state.ts';
import type { CarLevels } from '../carlevels.ts';
import type { Point } from '../world/types.ts';
import { isTowing, layGridByLength, playerSlot, slotBackM } from './gridlen.ts';
import { TRAILER_CHOICES, attachTrailer, isTractorId, rigExtents, towTipPoint, type Tractor }
  from '../physics/trailer.ts';
import { canBeRival, classMates, buildClassAt, carNameAt, fieldHasBuilds } from '../carclass.ts';
import { levelsOf, faultMods, levelMods, rallyLevels, stockLevels } from '../carlevels.ts';
import { noteRaceBuild } from '../ui/reportrace.ts';
import { limitedBuildFor } from './testlimits.ts';
import { levelSpecOf } from '../levelspec.ts';
import { looksOf } from '../upgradelooks.ts';
import { raceTyreOf, planGripOf } from '../racegrip.ts';
import { resolveBuild, roadIdOf } from '../raceversions.ts';

import { stockToughness } from '../carchassis.ts';
import { aiBuildFor, carsByDriver } from './aiupgrades.ts';
import { conditionTyreFitter } from '../ai/tyrechoice.ts';
import { armStageTiming, ratioAtStart, stageTimingNow } from '../ai/stagetiming.ts';
import { driftDealOn, driftFieldIds, fitDriftBuild, resetFieldBest } from './driftdeal.ts';
import { dealDriverNames, giveDriverName } from './gridnames.ts';
import { dealLooks, uniqueModels } from './gridlook.ts';
import { liveriesOf, sceneOf, typeOfSkill } from '../rivallooks.ts';
import type { RivalLivery, RivalLook } from '../rivallooks.ts';
import { climbOfSkill } from '../story/careerramp.ts';
import { rankAt } from '../story/ranks.ts';

// AI CARS — stage 1 (user: up to 5 opponents, FULL CONTACT, the SAME car as the player
// in different colours + numbers). Each is { car, drv }: a real car stepped by the same physics on
// the same fixed step, driven by the autodriver for now (stage 2 makes them race). ?ai=N (0-5) puts
// N on the grid behind the player on a circuit; they respawn on RESTART, level change and car
// change.
export const AI_LIVERIES = [['#c8302c', '#7e1d1a'], ['#2b56b5', '#14306e'], ['#e2c13a', '#8a6d12'],
  ['#2f7d4f', '#174a2c'], ['#7a3fa0', '#43205a'],
  // five more, so ten cars all differ (cars.ts PALETTE)
  ['#e86fa8', '#8a2f5e'], ['#3fb6c9', '#1d6a76'], ['#f0f0ea', '#5a5f69'], ['#e0603a', '#8a3414'],
  ['#9bc53d', '#4a6a14'],
  // ten more for a 20-car field (owner 11-03: 20 liveries), two-tone from the paint palette
  ['#a9aeb6', '#5a5f69'], ['#16181d', '#e2c13a'], ['#7a1d22', '#3d0e11'], ['#f2a900', '#16181d'],
  ['#1f4d2e', '#9bc53d'], ['#1d3f9a', '#f0f0ea'], ['#f0f0ea', '#c8342a'], ['#3fb6c9', '#16181d'],
  ['#8a4fc0', '#f2a900'], ['#c8302c', '#f0f0ea']];
// GRID (requirement: starting grid position should vary randomly but bias toward the front n back
// with difficulty): the player's slot is drawn with weights exp(GRID_BIAS[diff] x slot / n) —
// Mobile leans to the FRONT, Real to the BACK, Realish is even.
export const GRID_BIAS = [-2.2, -1.1, 0, 1.1, 2.2];
// an AI's third part and rims, by its slot - the field all differ (the rims: stock,
// chrome, gold, black, white in turn; the third a palette colour well away from the body's)
const AI_RIMS = ['', 'chrome', 'gold', '#16181d', '#f0f0ea'];
const aiPaintParts = (slot: number) => ({
  third: PALETTE[(slot * 7 + 4) % PALETTE.length], spokes: SPOKES[slot % SPOKES.length],
  ...(AI_RIMS[slot % AI_RIMS.length] ? { rim: rimColour(AI_RIMS[slot % AI_RIMS.length]) } : {}),
});

export function drawGridSlot(count: number) {
  if (!count) return 0;
  // (a split start: you on the start line's half, your rival alongside on the other)
  if (LEVEL.splitStart) return 0;
  // (the menu race: any slot, even odds)
  if (shared.mode === 'menu') return Math.floor(Math.random() * (count + 1));
  const weights = [];
  for (let slot = 0; slot <= count; slot++)
    weights.push(Math.exp(GRID_BIAS[shared.aiDiff] * slot / count));
  let pick = Math.random() * weights.reduce((sum, weight) => sum + weight, 0);
  for (let slot = 0; slot <= count; slot++) {
    pick -= weights[slot];
    if (pick <= 0) return slot;
  }
  return count;
}
// slot 0 = pole (the spawn, or the rolling-start pole), slot k = the staggered grid behind it RALLY
// STAGE (LEVEL.stage): single file back from the spawn along the road, STAGE_GAP_M apart; later
// starters queue here, STAGE_GAP_S apart in time REAL START INTERVALS (requirement: it's like a
// normal race rather than starting IN BETWEEN other opponents on a rally stage TIME-WISE): cars
// STAGE_GAP_S apart; you always start at the normal lights; those who started BEFORE you are
// already down the stage where their own pace would have taken them (lineRun); those AFTER you
// queue behind and go STAGE_GAP_S apart. (Was: everyone queued 6 s apart — a race in single file.)
export const STAGE_GAP_S = 30, STAGE_GAP_M = 9;
export function gridPos(slot: number) {
  // the highway: 2 wide in the right-hand lanes (highwayrace.js)
  if (LEVEL.endless) {
    return hwGrid(hwLevel(), slot, slotBackM(slot, HW_SLOT_STEP_M));
  }
  if (LEVEL.splitStart) return splitGridPos(slot);
  if (LEVEL.startLine) return startLineGridPos(slot, LEVEL.startLine);
  const sub = LEVEL.subtrack!, spawn = LEVEL.spawn,
    offLap = querySubtrack(sub, spawn.x, spawn.y).dist > sub.width / 2;
  if (LEVEL.stage && slot > 0) {
    const spawnDist = querySubtrack(sub, spawn.x, spawn.y).trackDist,
      dist = ((spawnDist - slot * STAGE_GAP_M) % sub.totalDist + sub.totalDist) % sub.totalDist;
    // (a place past the run-up's start - on the ghost segment back to the stop zone - carried
    // straight back from that start instead)
    const ghost = sub.ghost;
    if (ghost && dist > ghost.d0 && dist < ghost.d1) {
      const runStart = onTrack(sub, ghost.d1, 0, {}), back = ghost.d1 - dist;
      return { x: runStart.x - Math.cos(runStart.rot) * back,
        y: runStart.y - Math.sin(runStart.rot) * back, h: runStart.rot };
    }
    const point = onTrack(sub, dist, 0, {});
    return { x: point.x, y: point.y, h: point.rot };
  }
  // A REAL 2-WIDE STAGGERED GRID (requirement: grid starts are wonky / place the player too close
  // to other cars / not in a grid formation). MEASURED (tools/gridcheck, 5 AI): slots were
  // OUT OF ORDER (slot 2 at 4.5 m back, slot 1 at 9 m), pole sat on the CENTRELINE with its
  // neighbours 1.0-1.6 m away (box to box), and on the Test Track the player's pole was the spawn
  // while the rest counted back from totalDist - 15 -> the player overlapped AI 5 (-0.07 m). Now:
  // every slot, pole included, counts back from the SPAWN's own road distance, GRID_STEP m per
  // slot, alternating columns GRID_LAT m either side of the centre (narrower on a narrow road).
  const back = LEVEL.rollingStart ? ROLL_BACK : 0;
  const side = gridColumn(slot), backDist = back + slotBackM(slot, GRID_STEP);
  if (offLap) {
    // the spawn is OFF the lap (Slidden Hill's RX start straight): the grid runs straight back from
    // it along its heading
    if (slot === 0 && !back) return { x: spawn.x - Math.sin(spawn.heading) * side,
      y: spawn.y + Math.cos(spawn.heading) * side, h: spawn.heading };
    const cosH = Math.cos(spawn.heading), sinH = Math.sin(spawn.heading);
    return { x: spawn.x - cosH * backDist - sinH * side, y: spawn.y - sinH * backDist + cosH * side,
      h: spawn.heading };
  }
  const spawnDist = querySubtrack(sub, spawn.x, spawn.y).trackDist,
    dist = (((spawnDist - backDist) % sub.totalDist) + sub.totalDist) % sub.totalDist;
  const point = onTrack(sub, dist, side, {});
  return { x: point.x, y: point.y, h: point.rot };
}
// THE SPLIT START (Level.splitStart, the Race of Champions' stadiums, owner 11-11: "cars on
// separate track halves and timed, 1 full lap"): the path crosses itself, its two lanes side by
// side, so the line alongside the start line lies on the path's other half. Slots alternate
// halves - pole (yours) on the start line's, slot 1 alongside on the other, then each half's grid
// back from its own line; each car counts its laps from its line (GameCar._origin), so a lap is
// the same whole path for every car and the race is on time.

/**
 * The lap an AI's start fuel is filled to - its planned stop.
 * @param drv the AI's driver
 * @returns the lap, or undefined
 */
const startFuelLap = (drv: { stopLap: (laps: number) => number }) => drv.stopLap(
  shared.raceLaps || 0);
/**
 * A split start's car's own line: the start line's (0) for even slots, the other half's for odd.
 * @param slot the grid slot
 * @returns its road m
 */
export function splitOrigin(slot: number): number {
  return slot % 2 ? splitLineDist(LEVEL.subtrack!) : 0;
}
/**
 * A split start's grid slot: its half's grid, back from its own line as far as the spawn is back
 * from the start line, a staggered row per two slots.
 * @param slot the grid slot
 * @returns the position and heading
 */
function splitGridPos(slot: number) {
  const sub = LEVEL.subtrack!, spawn = LEVEL.spawn, row = Math.floor(slot / 2);
  const spawnDist = querySubtrack(sub, spawn.x, spawn.y).trackDist;
  const dist = splitOrigin(slot) + spawnDist - row * GRID_STEP;
  const point = onTrack(sub, ((dist % sub.totalDist) + sub.totalDist) % sub.totalDist,
    gridColumn(row), {});
  return { x: point.x, y: point.y, h: point.rot };
}
// A START LANE'S GRID (Level.startLine, a venue's rallycross start lane): the same two-abreast
// grid as every level's (GRID_STEP m a slot, the columns gridColumn either side), laid back along
// the lane's own line from the pole, as a circuit's along its road: a lane may bend. The room
// behind the pole is the venue's (world/venuejoker.ts, VenueSpec.startLane gridRoomM): 21 cars
// need 140 m.
// m either way along the lane over which a slot's heading is read (a 2 m step of the lane's line
// turns a few degrees: a slot's heading from one step alone swung 0.4 rad slot to slot)
const START_HEADING_M = 4;
/**
 * A point a distance back along a line, on along its last step past its end.
 * @param line the line, its front first
 * @param backM m back from its first point (0 or more)
 * @returns the point
 */
function pointBack(line: Point[], backM: number): Point {
  let left = Math.max(0, backM), index = 0;
  const stepM = (i: number) => Math.hypot(line[i + 1][0] - line[i][0], line[i + 1][1] - line[i][1]);
  while (index < line.length - 2 && left > stepM(index)) {
    left -= stepM(index);
    index++;
  }
  const [frontX, frontY] = line[index], [backX, backY] = line[Math.min(index + 1, line.length - 1)];
  const len = Math.hypot(backX - frontX, backY - frontY) || 1;
  return [frontX + (backX - frontX) / len * left, frontY + (backY - frontY) / len * left];
}
/**
 * A grid slot on a start lane's line.
 * @param slot the slot, 0 = pole
 * @param line the lane behind the pole, the pole's point first
 * @returns the position and heading
 */
function startLineGridPos(slot: number, line: Point[]) {
  const backM = slotBackM(slot, GRID_STEP), across = gridColumn(slot);
  const [x, y] = pointBack(line, backM);
  const [aheadX, aheadY] = pointBack(line, backM - START_HEADING_M);
  const [behindX, behindY] = pointBack(line, backM + START_HEADING_M);
  const heading = Math.atan2(aheadY - behindY, aheadX - behindX);
  return { x: x - Math.sin(heading) * across, y: y + Math.cos(heading) * across, h: heading };
}
// GRID_STEP: one slot back (so the same column is 2 x apart: 14 m nose to nose, ~9.5 m clear);
// GRID_LAT: column offset from the centre
export const GRID_STEP = 7, GRID_LAT = 3.2;
/**
 * A grid slot's column: its offset across the road from the centreline (narrower on a narrow
 * road), alternating sides slot by slot.
 * @param slot the slot, 0 = pole
 * @returns the offset, m (along the road's normal)
 */
export function gridColumn(slot: number) {
  const lat = Math.max(1.6, Math.min(GRID_LAT, LEVEL.subtrack!.width / 2 - 1.8));
  return slot % 2 ? lat : -lat;
}
/**
 * A championship round's pool (several classes) without the player's exact model; the whole
 * pool when nothing else is left.
 * @param pool the event's cars (roster ids and build keys)
 * @param base the player's model
 * @returns the cars the field is dealt from
 */
function eventPool(pool: string[], base: string): string[] {
  const others = pool.filter((each) => roadIdOf(each) !== roadIdOf(base));
  return others.length ? others : pool;
}
/**
 * Cars dealt from a pool, the whole pool shuffled over and over until there are enough.
 * @param pool the cars
 * @param count how many
 * @param seed the deal's seed
 * @returns the cars
 */
function dealCars(pool: string[], count: number, seed: number): string[] {
  const rnd = lcg(seed >>> 0), out: string[] = [];
  while (out.length < count) {
    const deck = pool.slice();
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    out.push(...deck);
  }
  return out.slice(0, count);
}
export function aiCarIds(count: number, seed: number) {
  const base = String(game.car.spec.id).split('#')[0],
    myCar = ROSTER.find((entry) => entry.id === base);
  // (a same-car field of a car that is never a rival is dealt from its class instead)
  if (!myCar || !myCar.cls || (shared.aiCarMode !== 'class' && canBeRival(base))) {
    return Array(count).fill(base);
  }
  // your class only (carclass.ts), never borrowed from another; a one-car class is a one-make
  // field (the class your levels put your car in)
  const dealable = (ids: string[]) => ids.filter(canBeRival);
  const whole = shared.aiPool ? eventPool(shared.aiPool, base)
    : classMates(base, game.car.levels, game.car.build);
  const pool = dealable(whole).length ? dealable(whole) : whole;
  const dealt = dealCars(pool, count, seed);
  // (?frontrunners: the quicker models of the pool, one each, never your own model)
  const front = shared.aiFront;
  if (front) {
    const quick = dealable(front.quick).filter((each) => roadIdOf(each) !== roadIdOf(base));
    front.slots.forEach((slot, order) => {
      if (quick.length && slot < count) dealt[slot] = quick[front.pick[order] % quick.length];
    });
  }
  // (?moreevents: a model repeats only once every model of the pool is on the grid)
  const field = FIX.moreevents && shared.aiPool ? uniqueModels(dealt, pool, front?.slots ?? [])
    : dealt;
  return front ? carsByDriver(field, front) : field;
}
/**
 * RACE NUMBERS (owner 11-01): each AI a different number 2-99, never the one on
 * your car, dealt at random each event (TEST MODE; Story will keep a driver's number), painted on
 * the car and shown on the scoreboard.
 * @param count how many AI
 * @param seed the spawn's seed
 * @returns the numbers, by AI
 */
function aiNumbers(count: number, seed: number) {
  const mine = (game.car.spec.num || 0) | 0, rnd = lcg((seed * 7 + 3) >>> 0);
  const deck = [];
  for (let num = 2; num <= 99; num++) if (num !== mine) deck.push(num);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count);
}
// (?challenges: the numbers the card told)
const numbersOf = (count: number, seed: number) => shared.aiFront?.nums ?? aiNumbers(count, seed);
// What a stage AI really drives against its plan (ai/lineplan.ts), measured with
// tools/scratch/dc-projerr.mjs on cars that drove from the line to the end (Croatia Crumble and
// Whaanga at MOBILE, GAME and REAL): 1.03-1.07, mean 1.05 (1.12 was the pre-aiwide figure);
// the skill spread keeps cars with equal plans (the pace cap) apart: a skill-1
// driver 2 % under it, a skill-0 one 2 % over (the plan's pace holds the rest of the skill)
const SKILL_SPREAD = 0.04;

/**
 * The skill part of a stage driver's ratio: a better driver runs under the field's, a worse
 * one over.
 * @param skill its skill, 0..1
 * @returns the factor on the field's ratio
 */
function skillFactor(skill: number): number {
  return 1 + SKILL_SPREAD * (0.5 - skill);
}

/**
 * The driven / planned time a stage driver is expected to run at, from its skill.
 * @param skill its skill, 0..1
 * @param order how many cars start before it
 * @returns the factor on its plan
 */
function drivenRatio(skill: number, order: number): number {
  // (?stagetiming: the ratio measured for the stage's conditions - ai/stagetiming.ts)
  const timing = stageTimingNow();
  return (timing ? ratioAtStart(timing, order) : STAGE_PLAN_RATIO) * skillFactor(skill);
}

/**
 * Places a rally stage's AI car by its start, relative to yours (rel < 0 started before you,
 * > 0 queues behind you): ahead, where its own pace has it 4 s before your green, already
 * driving - or home where that is past the finish (its predicted time x its driven ratio its
 * result); behind, in the queue.
 * @param car the car
 * @param pace its driver's pace
 * @param rel its slot relative to yours
 * @returns 'home' (not on the road) or 'road'
 */
function placeStageCar(car: GameCar, pace: number, rel: number,
  skill = 0.5): 'home' | 'road' {
  car._slot = rel;
  car._predT = lineRun(LEVEL, car.spec, pace, Infinity, LEVEL.stage!.finish).t;
  const homeAt = car._predT;
  const headS = -rel * STAGE_GAP_S - 4 * START_STEP;
  // (its own measured driven / planned ratio, by its skill, for all of: placed at its driven pace,
  // not the prediction's; its result at home; its fallback projection)
  const driven = drivenRatio(skill, rel + shared.gridSlot);
  // (home where its placement is past the finish)
  const home = rel < 0 && homeAt * driven <= headS;
  // a car with no run to read (home before your green, not started, under 5 % of the stage when
  // it ends) is projected from its plan x its driven ratio; no flat spread - the skill is in the
  // ratio and the pace
  car._projK = driven;
  car._skillK = skillFactor(skill);
  // (its plan for the projection: the total before any spread, and the plan to a distance)
  car._predRaw = homeAt;
  const plan = lineTimes(LEVEL, car.spec, pace, LEVEL.stage!.finish);
  car._predAt = (dist) => planTimeAt(plan, dist);
  if (home) {
    car._stageStart = rel * STAGE_GAP_S;
    car._stageTime = car._predT * driven;
    // (its splits over the whole stage, scaled to its result: game/stagepos.ts)
    prefillStageSplits(car, pace, LEVEL.stage!.finish, driven);
    return 'home';
  }
  if (rel < 0) {
    const run = lineRun(LEVEL, car.spec, pace, headS / driven);
    reset(car, run.x, run.y, run.h);
    car.vx = Math.cos(run.h) * run.v;
    car.vy = Math.sin(run.h) * run.v;
    car._stageStart = rel * STAGE_GAP_S;
    car._prog = run.dist;
    car._lastQ = run.dist;
    prefillStageSplits(car, pace, run.dist, driven);
  } else {
    const pos = gridPos(rel);
    reset(car, pos.x, pos.y, pos.h);
    // (timed from its own green, k x STAGE_GAP_S after yours)
    car._stageStart = rel * STAGE_GAP_S;
  }
  return 'road';
}

/**
 * An AI car at its stock build (none when it races upgraded): QUALITY's faults and its toughness.
 * @param car the AI car
 * @param carId its roster id
 * @param levels its race levels, or null at stock
 */
function stockBuild(car: GameCar, carId: string, levels: CarLevels | null) {
  if (levels) return;
  // the AI's random faults by QUALITY, as yours (their stock level: AI levels, step 5)
  Object.assign(car.mods, faultMods(levelsOf(carId)));
  // each AI car takes a hit by its own build (carchassis.ts; their stock levels)
  car.mods.damageTaken = stockToughness(carId);
}

/**
 * ?racegrip: an AI build at its race levels runs its series' race tyre (racegrip.ts), and plans its
 * speed for the grip it has - the suspension's and the tyre's over its road car's measured one.
 * @param car the AI car
 * @param entry its dealt entry (a build key, or its roster id: the car's first version)
 * @param levels the levels it races at
 * @param build its race build's levels
 */
function fitRaceTyre(car: GameCar, entry: string, levels: CarLevels, build: CarLevels) {
  const tyreId = raceTyreOf(entry);
  if (!tyreId || levels.suspension < build.suspension) return;
  applyTyre(car.spec, tyreId);
  car.spec.planGrip = planGripOf(car.mods.gripLat || 1, tyreOf(tyreId));
}

/**
 * An AI road version in a rally class (your levels put you there) runs its rally
 * build - at its race levels when the event has a spec, else the build itself, with
 * its mods and QUALITY's faults - with the rally box, its looks and its spec-tagged name. Before
 * its fuel is filled (BODY's weight is the fuel's base).
 * @param car the AI car
 * @param carId its roster id
 * @param entry its dealt entry: a build key (the race version it runs), or its roster id
 * @param isRallyField whether this field is a rally class you race in at your rally levels
 * @param raced its race levels, or null
 * @returns the levels it races at (null: its stock)
 */
function rallyBuild(car: GameCar, carId: string, entry: string, isRallyField: boolean,
  raced: CarLevels | null): CarLevels | null {
  const build = isRallyField ? rallyLevels(entry) : null;
  if (!build) return raced;
  const levels = raced ?? build;
  if (!raced) {
    Object.assign(car.mods, levelMods(entry, levels));
    Object.assign(car.mods, faultMods(levels));
  }
  Object.assign(car.spec, levelSpecOf(entry, levels));
  fitRaceTyre(car, entry, levels, build);
  car.spec.looks = looksOf(carId, levels);
  car.build = resolveBuild(entry);
  const row = ROSTER.find((each) => each.id === carId);
  if (row) car.spec.name = carNameAt(row, levels, car.build ?? undefined);
  return levels;
}

// the share of its trailer's tip point (m/s2) a towing AI rig's corner speed plan may use
const RIG_TIP_SHARE = 0.45;

/**
 * A tractor of the field tows a trailer of its own random type (fieldTrailers;
 * game/rigstep.ts), hitched where it stands, and plans its corners for that trailer: its plan's
 * lateral grip is held to RIG_TIP_SHARE of the trailer's tip point (the AI's confidence aiK,
 * ai/line.ts planGrips).
 * @param car the AI car, placed
 * @param carId its roster id
 * @param choice its trailer (TRAILER_CHOICES id; none: it tows nothing)
 */
function towFieldTrailer(car: GameCar, carId: string, choice: string | undefined): void {
  if (!isTractorId(carId) || !isTowing(game.car) || !choice) return;
  const rig = car as unknown as Tractor;
  rig.trailerChoice = choice;
  attachTrailer(rig);
  const tipMs2 = towTipPoint(car) ?? Infinity;
  const plannedMs2 = planGrips(car.spec, undefined, 1).kCorner * carGrip(car.spec).gripG
    * GRAVITY;
  const aiK = (car.spec.aiK || 1) * Math.min(1, RIG_TIP_SHARE * tipMs2 / plannedMs2);
  car.spec = { ...car.spec, aiK };
}

// the trailers a player can pick (the garage's TRAILER row but WITHOUT)
const TOWABLE = TRAILER_CHOICES.filter((choice) => choice.id !== 'none').map((choice) => choice.id);

/**
 * The trailer each tractor of the field tows, drawn from the garage's TRAILER row (not
 * WITHOUT) by the race's seed, so the same seed gives the same trailers. A car, or no towing
 * rig of yours, has none.
 * @param ids the field's roster ids
 * @param seed the spawn's seed
 * @param towing the player tows
 * @returns each AI's trailer id, undefined where it tows nothing
 */
function fieldTrailers(ids: string[], seed: number, towing: boolean): (string | undefined)[] {
  const rnd = lcg((seed * 11 + 5) >>> 0);
  return ids.map((carId) => !towing || !isTractorId(carId) ? undefined
    : TOWABLE[Math.floor(rnd() * TOWABLE.length)]);
}

/**
 * The grid length each field tractor takes (its own trailer's), none for the rest.
 * @param ids the field's roster ids
 * @param trailers each AI's trailer (fieldTrailers)
 * @returns the extents by AI, or undefined with no rig in the field
 */
function aiRigExtents(ids: string[], trailers: (string | undefined)[]) {
  if (!trailers.some(Boolean)) return undefined;
  return ids.map((carId, i) => {
    if (!trailers[i]) return undefined;
    const tractor = makeCar(carId.split('#')[0]) as Tractor;
    tractor.trailerChoice = trailers[i];
    return rigExtents(tractor, true);
  });
}

/** @returns the ids the field is dealt: a drift event's series, else VS AI's (driftdeal.ts) */
const dealtIds = (count: number, seed: number): string[] => driftDealOn()
  ? driftFieldIds(count, seed ^ 0x5bd1e995) : aiCarIds(count, seed);

/** @returns the field is raced at its builds (your levels' class, ?buildlist, a drift event) */
function fieldAtBuilds(): boolean {
  const yours = game.car.levels;
  // (?buildlist: the version picked decides, not the levels)
  const byLevels = !!yours && !!buildClassAt(game.car.spec.id, yours);
  const isPicked = game.car.build === undefined ? byLevels : !!game.car.build;
  return isPicked || fieldHasBuilds(game.car.spec.id) || driftDealOn();
}

/** Your series car, left at its stock levels, is fitted at its drift build. */
function fitPlayerDrift() {
  if (!driftDealOn()) return;
  resetFieldBest();
  const carId = String(game.car.spec.id).split('#')[0];
  const levels = fitDriftBuild(game.car as never, carId);
  if (!levels) return;
  (game.car as { _massMod0?: number })._massMod0 = game.car.mods.mass;
  game.car.spec.looks = looksOf(carId, levels);
}
/** @returns the seed the field is dealt from: a championship round's, else a random one */
const dealSeedNow = (): number => takeHeldSeed() ?? shared.dealSeed
  ?? 1 + Math.floor(Math.random() * 1e6);
/**
 * Your start slot: a Story stage event's fixed one (from its event, season and round:
 * story/eventrun.ts gridSlotOf), else the draw.
 * @param count the rivals
 * @returns the slot, 0 = first
 */
const startSlotOf = (count: number): number => shared.fixedSlot != null
  ? Math.max(0, Math.min(count, shared.fixedSlot)) : drawGridSlot(count);
// s of headway an open track's driver keeps behind the car it follows
const OPEN_HEADWAY_S = 0.5;

/** A dealt field: what makeRacer builds each car from. */
export interface FieldDeal {
  count: number; seed: number; dealt: string[]; ids: string[]; nums: number[];
  driverNames: ReturnType<typeof dealDriverNames>; rallyField: boolean;
  fitTyre: ReturnType<typeof conditionTyreFitter>;
  looks: number[];   // each car's livery (AI_LIVERIES index)
  liveries: RivalLivery[];   // ?rivallooks: each car's paint and stickers, else none
}

/**
 * The liveries of a field: each slot's own, and with ?moreevents a repeated model apart in colour.
 * @param ids the road ids of the field
 * @returns the livery index by slot
 */
const looksOfField = (ids: string[]): number[] => FIX.moreevents
  ? dealLooks(ids, AI_LIVERIES.map((each) => each[0])) : ids.map((model, slot) => slot);

/**
 * How good a rival is, for its car's look: as the event says, else from its skill.
 * @param i its place in the field
 * @param count the field's size
 * @param seed the deal's seed
 * @returns the type
 */
export const rivalTypeOf = (i: number, count: number, seed: number): RivalLook => {
  const dealt = shared.aiTypes?.[i];
  if (FIX.ranklooks) {
    // (?ranklooks: a rank; where none was dealt, the one its skill stands at on the climb)
    if (dealt) return dealt === 'rookie' ? 'ROOKIE' : dealt === 'amateur' ? 'AMATEUR'
      : dealt === 'pro' ? 'PRO' : dealt;
    return rankAt(climbOfSkill(shared.aiDiff, aiTraits(shared.aiDiff, i, count, seed,
      shared.aiTune || tuneOf(shared.aiDiff)).skill));
  }
  return dealt ?? typeOfSkill(aiTraits(shared.aiDiff, i, count, seed,
    shared.aiTune || tuneOf(shared.aiDiff)).skill);
};

/**
 * The rivals' liveries (?rivallooks): for each driver, how good it is and where it races. A track
 * day is no race: its drivers wear no sponsors, as on the road.
 * @param ids the road ids of the field
 * @param names the drivers
 * @param seed the deal's seed
 * @returns the livery by slot (none with the switch off)
 */
const liveriesOfField = (ids: string[], names: string[], seed: number): RivalLivery[] =>
  // (?challenges: the looks the card showed)
  shared.aiFront?.liveries ?? (FIX.rivallooks ? liveriesOf(ids.map((carId, i) => ({ carId,
    name: names[i], type: rivalTypeOf(i, ids.length, seed),
    scene: shared.openTrack && !FIX.ranklooks ? 'street' : sceneOf(LEVEL) })),
    String(game.car.spec.paint)) : []);

/**
 * Deals a field again from a seed (the open track's swap: a fresh car and driver of the class).
 * @param count the field's size
 * @param seed the seed
 * @returns the deal
 */
export function dealFieldAgain(count: number, seed: number): FieldDeal {
  const dealt = dealtIds(count, seed), driverNames = dealDriverNames(count, seed);
  return { count, seed, dealt, ids: dealt.map(roadIdOf), nums: numbersOf(count, seed),
    driverNames, rallyField: fieldAtBuilds(),
    fitTyre: conditionTyreFitter(), looks: looksOfField(dealt.map(roadIdOf)),
    liveries: liveriesOfField(dealt.map(roadIdOf), driverNames, seed) };
}

/**
 * Builds one AI racer of a deal: its car (paint, number, name, levels, fuel, tyres) and driver.
 * @param deal the dealt field
 * @param i the car's place in the field
 * @returns the car and its driver
 */
export function makeRacer(deal: FieldDeal, i: number) {
  const { count, seed, dealt, ids, nums, driverNames, rallyField, fitTyre, looks } = deal;
  const car = makeCar(ids[i]) as GameCar, look = looks[i] % AI_LIVERIES.length;
  const [paint, trim] = AI_LIVERIES[look];
  // own sprite (cached by id), same physics
  car.spec = { ...car.spec, id: car.spec.id + '#' + (i + 2), paint, trim, ...aiPaintParts(look) };
  car.num = nums[i];
  // (?hwnonum: off an organised event - the highway - no race number is worn, as the player's)
  car.spec.num = FIX.hwnonum && !isOrganised(LEVEL) ? 0 : nums[i];
  giveDriverName(car, driverNames[i]);
  // the field from the AI DRIVERS dials (the difficulty's preset unless moved)
  const tune = shared.aiTune || tuneOf(shared.aiDiff);
  const traits = aiTraits(shared.aiDiff, i, count, seed, tune);
  // (?opentrack: a track day's driver keeps a headway behind the car it follows)
  if (shared.openTrack) traits.followGap = OPEN_HEADWAY_S;
  if (deal.liveries[i]) applyLivery(car.spec, { ...deal.liveries[i], num: car.spec.num });
  const drv = createAIDriver(LEVEL, traits);
  // (its own levels when the race's event has a spec, before its fuel -
  // game/aiupgrades.ts; a road version in a rally class at its rally build)
  // (?testlimits: a Test field built up to the setup's limits, else as the event gives it)
  const raced = limitedBuildFor(car, ids[i], seed, i) ?? aiBuildFor(car, ids[i], seed, i);
  const levels = rallyBuild(car, ids[i], dealt[i], rallyField, raced);
  noteRaceBuild(car, levels ?? stockLevels(ids[i]));
  // (the start fuel to its planned stop lap - ai/driverPits.ts plannedStopLap)
  fillForRace(car, startFuelLap(drv));
  car.mods.power *= drv.traits.power ?? 1;
  stockBuild(car, ids[i], levels);
  fitTyre(car.spec, car.mods, drv.traits.skill, seed + i);
  car._jokers = 0;
  car._prog = undefined;
  car._stageStart = undefined;
  car._dealIx = i;
  return { car, drv };
}

/**
 * Each rival's place in the line of rivals on the grid: the race's own (shared.aiLine; only where
 * they stand, everything else stays by the dealt field), else as dealt. A stage's cars leave in
 * the order dealt.
 * @param count the rivals
 * @returns the places, 0 = the front one
 */
function lineOf(count: number): number[] {
  const line = LEVEL.stage ? null : shared.aiLine;
  return line?.length === count ? line : Array.from({ length: count }, (unused, i) => i);
}

/**
 * A list by rival put in the order the rivals stand in.
 * @param list one entry a rival
 * @param line each rival's place
 * @returns one entry a place
 */
function inLine<Entry>(list: Entry[], line: number[]): Entry[] {
  const out = list.slice();
  line.forEach((place, i) => { out[place] = list[i]; });
  return out;
}

export function spawnAI(count: number = racerCount()) {
  game.ai = [];
  game.aiDone = [];
  game.poleCar = null;
  const sub = LEVEL.subtrack!;
  layGridByLength({ front: 0, rear: 0 }, [], 0, GRID_STEP);
  if (!sub || !count) {
    shared.gridSlot = 0;
    return;
  }
  shared.gridSlot = startSlotOf(count);
  fitPlayerDrift();
  // (the field's entries are roster ids and build keys: the cars are their road ids)
  const seed = dealSeedNow(), dealt = dealtIds(count, seed),
    ids = dealt.map(roadIdOf), nums = numbersOf(count, seed),
    driverNames = dealDriverNames(count, seed);
  // (your levels put your road version in its rally class; ?buildlist: or your class has builds)
  const rallyField = fieldAtBuilds();
  // (a towing rig at the back, each slot as long as its car - game/gridlen.ts)
  const towing = isTowing(game.car);
  shared.gridSlot = playerSlot(count, shared.gridSlot, towing);
  const trailers = fieldTrailers(ids, seed, towing);
  const line = lineOf(count), rigs = aiRigExtents(ids, trailers);
  layGridByLength(rigExtents(game.car as Tractor, towing), inLine(ids, line), shared.gridSlot,
    GRID_STEP, rigs && inLine(rigs, line));
  // (?aityres: the ground and the temperature each driver judges its tyres on)
  const fitTyre = conditionTyreFitter();
  // (?stagetiming: after the field's tyres, whose numbers its ratio follows)
  armStageTiming();
  const deal: FieldDeal = { count, seed, dealt, ids, nums, driverNames, rallyField, fitTyre,
    looks: looksOfField(ids), liveries: liveriesOfField(ids, driverNames, seed) };
  for (let i = 0; i < count; i++) {
    const { car, drv } = makeRacer(deal, i);
    const slot = line[i] < shared.gridSlot ? line[i] : line[i] + 1;
    if (LEVEL.stage) {
      car._traits = drv.traits;
      if (placeStageCar(car, drv.traits.pace, slot - shared.gridSlot,
        drv.traits.skill) === 'home') {
        game.aiDone!.push(car);
        continue;
      }
    } else {
      const pos = gridPos(slot);
      reset(car, pos.x, pos.y, pos.h);
      towFieldTrailer(car, ids[i], trailers[i]);
      car._slot = slot;
      car._origin = LEVEL.splitStart ? splitOrigin(slot) : undefined;
      if (slot === 0) game.poleCar = car;
    }
    game.ai.push({ car, drv, inGate: false });
  }
  // (the tracks of the cars already through - game/stagetracks.ts)
  if (LEVEL.stage) game.stageTracksMs = layStageTracks();
}
