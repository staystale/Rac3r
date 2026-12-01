// ai/driverPits.ts - THE AI'S PIT STOPS (?pitstops step 2; owner 11-15: "AI: the same rules, a
// short skill-based delay for the menu"). Each lap, ~220 m before the pit lane's branch (the
// joker's way: ai/line.ts branches.pit), a driver decides whether to stop: the compulsory stop
// (a dry F1 race: fresh tyres) on its planned lap - drawn from laps 2 .. the last but one - or
// worn tyres or damage past its own limits (the more aggressive, the more it puts up with). On
// the pit lane the limiter (60 km/h), then it brakes into ITS box (its grid slot's) and stands
// there for its "menu" (1.5 s for the best driver .. 4 s) and the work (world/pitlane.ts
// pitWorkTime: the same as yours), with fresh tyres and the damage repaired; then on along the
// lane and back to the line.
import { GRAVITY } from "../cars.ts";
import { K_BRAKE, carGrip, nearestIdx } from "./line.ts";
import { repair } from "../damage.ts";
import { PIT_LIMIT_V, fitFreshTyreTemps, onPitLane, pitWorkTime } from "../world/pitlane.ts";
import type { PitBox, PitLevel } from "../world/pitlane.ts";
import type { AiCar, DriveCtx, JokerCtx } from "./types.ts";
import type { Drv, AiPath } from "./driverCtx.ts";
import { FIX } from "../core/fixes.ts";
import { jokerThreats, spreadLap } from "./driverJoker.ts";
import { boxBeyond, heldBox, holdBox, nearEnough, previewBox, releaseBox }
  from "./driverPitPick.ts";
import type { PickCar } from "./driverPitPick.ts";

// m before the branch the stop is decided, and from the switch point the driver turns in
const DECIDE_M = 220, TURN_IN_M = 3;
// the share of the field's damage / tyre wear past which a driver stops anyway (an aggressive one
// later: + the aggression x these)
const DAMAGE_STOP = 0.3, DAMAGE_STOP_AGGR = 0.3, WEAR_STOP = 0.7, WEAR_STOP_AGGR = 0.2;
// s: its "menu" - the best driver's and the slowest's
const MENU_TOP_S = 1.5, MENU_WEAK_S = 4;
// m from its box it counts as there, and the m/s under which it has stopped
const AT_BOX_M = 1.2, STOPPED_V = 0.5;
// the share of the car's full braking it plans to stop in its box with
const BOX_BRAKE = 0.5;
// s added at the finish when a compulsory stop was not made
const MISSED_STOP_S = 30;
// m before its box it turns across from the fast lane, over the m its aim moves
// across in (the car's own steering makes the diagonal), and the m after it back; m across from
// its box's middle it counts as in it (a box 2.6 m wide); m behind and m/s a car on the fast lane
// holds it in its box (60 km/h covers 25 m in 1.5 s); m off the fast lane's middle a car counts
// as on it
const WEAVE_M = 14, TURN_M = 4, WEAVE_OUT_M = 12, IN_BOX_ACROSS_M = 0.5,
  CLEAR_BEHIND_M = 25, CLEAR_MOVING_V = 1, ON_FAST_M = 1.6;
// the share of its box's place across it aims for while crossing (past the middle); m/s it
// crosses at (11 km/h); m along either side of its box's middle it counts as in it (5 m long)
const OVER_AIM = 1.25, WEAVE_V = 3, IN_BOX_ALONG_M = 1.8;
// ?pitpick: m off its box's middle across within which a car brakes to stop at its box (stopped
// then near enough: ai/driverPitPick.ts nearEnough)
const PICK_ACROSS_M = 0.9;

/**
 * The deceleration a driver plans its stop in its box with, m/s2: BOX_BRAKE of its plan's braking
 * (from before the turn in as well - approachCap).
 * @param car the car
 * @returns m/s2
 */
const boxDecel = (car: AiCar) => BOX_BRAKE * K_BRAKE * carGrip(car.spec).brakeG * GRAVITY;

/**
 * On the lap with its stop wanted, the speed from which it can still stop in its box
 * (the m to the switch point and on down the branch to the box), on the lane's own box curve.
 * MEASURED (tools/scratch/_pitainode.mjs, Dieatona): the branch leaves the line at ~250 km/h with
 * the box ~150 m down it; braking for the box only once on the branch, every AI ran past its box
 * at ~100 km/h, stuck at the lane's end and was put back - no stop made. (TRIED: the whole plan's
 * braking, on the lane too - the cars came in too fast to stop on the box: stops 117 -> 94 of 132.)
 * @param car the car
 * @param pit the stop's state
 * @param lane the pit lane and its branch
 * @param lane.pits the pit lane
 * @param lane.branch the branch
 * @param toSwitch m to the switch point
 * @param cars the other cars (?pitpick: the boxes they hold)
 * @returns the cap, m/s (Infinity with no stop wanted)
 */
function approachCap(car: AiCar, pit: PitState, lane: { pits: NonNullable<PitLevel['pits']>;
  branch: AiPath }, toSwitch: number, cars: AiCar[]): number {
  if (!pit.want) return Infinity;
  const { pits, branch } = lane;
  // (?pitpick: the box it would take now - ai/driverPitPick.ts)
  if (FIX.pitpick) {
    if (previewBox(car as PickCar, pit, lane, cars) < 0) return Infinity;
    return Math.sqrt(2 * boxDecel(car) * (toSwitch + pit.boxI * branch.sp));
  }
  const box = boxOf(car, pits);
  if (pit.boxI < 0) pit.boxI = nearestIdx(branch.pts, box.x, box.y);
  return Math.sqrt(2 * boxDecel(car) * (toSwitch + pit.boxI * branch.sp));
}

/**
 * A car's box (its grid slot's).
 * @param car the car
 * @param pits the pit lane
 * @returns the box
 */
const boxOf = (car: AiCar, pits: NonNullable<PitLevel['pits']>) => pits.boxes[Math.min(
  pits.boxes.length - 1, Math.max(0, (car as { _pitBox?: number })._pitBox ?? 0))];

/** A car standing in its box (its stop's work or waiting to pull out). */
type BoxedCar = AiCar & { _inBox?: boolean };

/** One driver's pit stops: its planned lap, the lap decided, the stop wanted, made, its phase. */
export interface PitState {
  plan: number; decLap: number; want: boolean; done: boolean;
  phase: 'race' | 'lane' | 'stopped' | 'out'; until: number; boxI: number;
}

/** What the game tells the driver about the race's stops. */
export interface PitCtx {
  on: boolean; compulsory: boolean;
  // (game/fuel.ts aiFuel) whether it must stop for fuel this lap; at the box, the refuel
  // (its s)
  fuel?: { short: (car: AiCar) => boolean; topUp: (car: AiCar) => number;
    needsStop?: (car: AiCar) => boolean };
}

// this step's fuel calls (pitStep sets it for workAtBox)
let fuelNow: PitCtx['fuel'];

/**
 * The car's mean tyre wear and damage, 0..1.
 * @param car the car
 * @returns wear and damage
 */
function carWear(car: AiCar): { wear: number; damage: number } {
  const mean = (list: number[] | undefined) => (list && list.length
    ? list.reduce((all, one) => all + one, 0) / list.length : 0);
  return { wear: mean((car as { tyreWear?: number[] }).tyreWear),
    damage: mean((car as { dmg?: number[] }).dmg) };
}

/**
 * Decides once a lap whether this lap is a stop.
 * @param drv the driver
 * @param car the car
 * @param pit the stop's state
 * @param race the race's stops, its lap and length
 * @param race.rules what the game says (compulsory)
 * @param race.lap the lap
 * @param race.laps the race's laps
 */
function decidePit(drv: Drv, car: AiCar, pit: PitState, race: { rules: PitCtx; lap: number;
  laps: number; cars: AiCar[] }) {
  const { lap, laps, rules } = race, aggr = drv.traits.aggression;
  pit.decLap = lap;
  if (lap >= laps) { pit.want = false; return; }
  const { wear, damage } = carWear(car);
  pit.want = (FIX.pittiming ? stopTimed(drv, car, pit, race)
    : rules.compulsory && !pit.done && lap >= pit.plan)
    || damage > DAMAGE_STOP + DAMAGE_STOP_AGGR * aggr || wear > WEAR_STOP + WEAR_STOP_AGGR * aggr
    || !!rules.fuel?.short(car);
}

/**
 * ?pittiming: the stop due (the compulsory one, or fuel that will not reach the end) on its
 * planned lap - or a lap early, as the joker is taken: stuck behind a car (the more aggressive
 * the likelier)
 * or a rival close behind that has stopped already (the more defensive) - ai/driverJoker.ts.
 * @param drv the driver
 * @param car the car
 * @param pit the stop
 * @param race the race's stops, its lap, the other cars
 * @param race.rules what the game says
 * @param race.lap the lap
 * @param race.cars the other cars
 * @returns stop this lap
 */
function stopTimed(drv: Drv, car: AiCar, pit: PitState, race: { rules: PitCtx; lap: number;
  cars: AiCar[] }): boolean {
  const { rules, lap } = race;
  const due = (rules.compulsory && !pit.done) || !!rules.fuel?.needsStop?.(car);
  if (!due || lap < pit.plan - 1) return false;
  if (lap >= pit.plan) return true;
  const { ahead, coverIt } = jokerThreats(drv, { ...race, self: car } as unknown as JokerCtx,
    (other) => !!(other as AiCar & { _pitDone?: boolean })._pitDone);
  const { aggression, defence } = drv.traits;
  return (ahead && drv.rnd() < 0.2 + 0.5 * aggression)
    || (coverIt && drv.rnd() < 0.2 + 0.5 * defence);
}

/**
 * At the box: the work done on the car (fresh tyres; the damage repaired), and its time.
 * @param drv the driver
 * @param car the car
 * @param pit the stop's state
 */
function workAtBox(drv: Drv, car: AiCar, pit: PitState) {
  const { damage } = carWear(car);
  const menu = MENU_WEAK_S - (MENU_WEAK_S - MENU_TOP_S) * Math.max(0, Math.min(1,
    drv.traits.skill));
  // (to the end, its time overlapping the tyres)
  const refuelS = fuelNow ? fuelNow.topUp(car) : 0;
  pit.until = drv.state.t + menu + pitWorkTime(true, damage > 0, damage, refuelS);
  (car as { tyreWear?: number[] }).tyreWear = [0, 0, 0, 0];
  if (damage > 0) repair(car as Parameters<typeof repair>[0]);
  pit.done = true;
  pit.phase = 'stopped';
  // (?pittiming: a rival may cover it - stopTimed)
  if (FIX.pittiming) (car as AiCar & { _pitDone?: boolean })._pitDone = true;
}

/**
 * The stop's state for a driver (made on the first call).
 * @param drv the driver
 * @param laps the race's laps
 * @returns the state
 */
function pitStateOf(drv: Drv, laps: number): PitState {
  const state = drv.state as { pit?: PitState };
  // (?pittiming: the joker's spread over lap 1 to the last but one - ai/driverJoker.ts)
  state.pit ??= { plan: FIX.pittiming ? spreadLap(drv.rnd(), 1, Math.max(1, laps - 1))
    : 2 + Math.floor(drv.rnd() * Math.max(1, laps - 2)), decLap: -1,
  want: false, done: false, phase: 'race', until: 0, boxI: -1 };
  return state.pit;
}

/**
 * ?pittiming: a driver's planned stop lap, drawn at the grid (its start fuel follows it - game/
 * fuel.ts fillForRace).
 * @param drv the driver
 * @param laps the race's laps
 * @returns the lap
 */
export const plannedStopLap = (drv: Drv, laps: number) => pitStateOf(drv, laps).plan;

/**
 * The pit stop's step for a driver: on the lap - the decision and the turn in at the branch; on
 * the pit lane - the limiter, the stop in its box, the wait. The speed cap, and the place across
 * the path its box asks for (m, 0 when none).
 * @param drv the driver
 * @param car the car
 * @param ctx what the game tells it (ctx.pits: the race's stops)
 * @param where its path, point on it, lap and the race's laps
 * @param where.path its path
 * @param where.nearIdx its point
 * @param where.lap the lap
 * @param where.laps the race's laps
 * @returns the cap (m/s), the place across (m) and whether that is a move (the
 * weave into its box - steered for at once, not as a soft rejoin)
 */
export function pitStep(drv: Drv, car: AiCar, ctx: DriveCtx & { pits?: PitCtx },
  where: { path: AiPath; nearIdx: number; lap: number; laps: number }): { cap: number;
  lat: number; move?: boolean } {
  const branch = drv.branches.pit, pits = (drv.level as PitLevel).pits, rules = ctx.pits;
  const free = { cap: Infinity, lat: 0 };
  const carPen = car as AiCar & { _pitPen?: number };
  if (!branch || !pits || !rules?.on) return free;
  fuelNow = rules.fuel;
  const pit = pitStateOf(drv, where.laps), { path, nearIdx } = where;
  carPen._pitPen = rules.compulsory && !pit.done ? MISSED_STOP_S : 0;
  if (path === drv.main) {
    return onTheLap(drv, car, { pit, pits, branch, nearIdx, rules, cars: ctx.cars || [] }, where);
  }
  if (path !== branch) return free;
  return onTheFastLane(drv, car, { pit, pits, branch, nearIdx }, ctx.cars || []);
}

/**
 * On the lap: the stop decided before the pit lane's branch, braked for, and turned in for.
 * @param drv the driver
 * @param car the car
 * @param lap the stop, the pit lane, its branch, the car's point, the race's stops, the other cars
 * @param lap.pit the stop
 * @param lap.pits the pit lane
 * @param lap.branch the branch
 * @param lap.nearIdx the car's point on the line
 * @param lap.rules the race's stops
 * @param lap.cars the other cars
 * @param where the lap and the race's laps
 * @param where.lap the lap
 * @param where.laps the race's laps
 * @returns the cap (m/s) and the place across (none)
 */
function onTheLap(drv: Drv, car: AiCar, lap: { pit: PitState;
  pits: NonNullable<PitLevel['pits']>; branch: AiPath; nearIdx: number; rules: PitCtx;
  cars: AiCar[] }, where: { lap: number; laps: number }) {
  const { pit, pits, branch, nearIdx, rules, cars } = lap;
  pit.phase = 'race';
  (car as BoxedCar)._inBox = false;
  // (?pitpick: no box held off the lane)
  if (FIX.pitpick) releaseBox(car as PickCar, pit);
  const count = drv.count;
  const toSwitch = (((branch.switchI! - nearIdx) % count) + count) % count * drv.line.sp;
  if (toSwitch < DECIDE_M && pit.decLap !== where.lap) {
    decidePit(drv, car, pit, { rules, lap: where.lap, laps: where.laps, cars });
  }
  const cap = approachCap(car, pit, { pits, branch }, toSwitch, cars);
  // (?pitpick: its box taken as it turns in - none free, no stop this lap)
  if (pit.want && toSwitch <= TURN_IN_M && FIX.pitpick
    && !holdBox(car as PickCar, pit, { pits, branch }, cars)) pit.want = false;
  if (pit.want && toSwitch <= TURN_IN_M) {
    drv.state.path = branch;
    drv.state.i = 0;
    pit.want = false;
    pit.phase = 'lane';
  }
  return { cap, lat: 0 };
}

/**
 * A share eased in and out (smoothstep) - the weave across the lane.
 * @param share 0..1 (clamped)
 * @returns 0..1
 */
const eased = (share: number) => {
  const clamped = Math.max(0, Math.min(1, share));
  return clamped * clamped * (3 - 2 * clamped);
};

/**
 * A place's m across the branch at a point (+ its left).
 * @param point the branch's point
 * @param x m
 * @param y m
 * @returns m across
 */
const acrossAt = (point: { x: number; y: number; h: number }, x: number, y: number) =>
  (x - point.x) * -Math.sin(point.h) + (y - point.y) * Math.cos(point.h);

/**
 * Whether a car is coming along the fast lane behind a car in its box (within
 * CLEAR_BEHIND_M, moving) - the box's car waits for it.
 * @param branch the branch (the fast lane)
 * @param point the branch's point by the box
 * @param cars the other cars
 * @param car the car in its box (?pitpick: the box it holds)
 * @returns true while one is coming
 */
function laneComing(branch: AiPath, point: { x: number; y: number; h: number }, cars: AiCar[],
  car: AiCar) {
  const cos = Math.cos(point.h), sin = Math.sin(point.h), mine = (car as PickCar)._pitPick ?? -1;
  return cars.some((other) => {
    const along = (other.x - point.x) * cos + (other.y - point.y) * sin;
    // (?pitpick: a car crossing into a box beyond mine too, not only one on the fast lane)
    return along > -CLEAR_BEHIND_M && along < branch.sp + AT_BOX_M
      && (Math.abs(acrossAt(point, other.x, other.y)) < ON_FAST_M
        || (FIX.pitpick && boxBeyond(other, mine)))
      && Math.hypot(other.vx, other.vy) > CLEAR_MOVING_V;
  });
}

/**
 * On the pit lane: the limiter on its fast lane (the branch), across into its own
 * box over the last WEAVE_M, stopped only once in the box across as well as along, the work,
 * then out when the fast lane behind is clear, back across over WEAVE_OUT_M.
 * @param drv the driver
 * @param car the car
 * @param lane the stop's state, the pit lane, its branch and its point on it
 * @param lane.pit the stop's state
 * @param lane.pits the pit lane
 * @param lane.branch the branch (the fast lane)
 * @param lane.nearIdx its point
 * @param cars the other cars
 * @returns the cap (m/s), the place across (m), and a move while crossing into the box
 */
function onTheFastLane(drv: Drv, car: AiCar, lane: { pit: PitState;
  pits: NonNullable<PitLevel['pits']>; branch: AiPath; nearIdx: number }, cars: AiCar[]):
  { cap: number; lat: number; move?: boolean } {
  const { pit, pits, branch, nearIdx } = lane;
  const cap = onPitLane(drv.level as PitLevel, car.x, car.y) ? PIT_LIMIT_V : Infinity;
  const box = FIX.pitpick ? laneBox(car as PickCar, pit, { pits, branch }, cars) : boxOf(car, pits);
  if (!box) return { cap, lat: 0 };
  if (pit.boxI < 0) pit.boxI = nearestIdx(branch.pts, box.x, box.y);
  const point = branch.pts[pit.boxI], boxLat = acrossAt(point, box.x, box.y);
  const toBox = (pit.boxI - nearIdx) * branch.sp;
  if (pit.phase === 'stopped') {
    (car as BoxedCar)._inBox = true;
    if (drv.state.t < pit.until || laneComing(branch, point, cars, car)) {
      return { cap: 0, lat: boxLat };
    }
    fitFreshTyreTemps(car as { tyreT?: number[] });
    pit.phase = 'out';
    (car as BoxedCar)._inBox = false;
  }
  if (pit.phase === 'out') {
    if (-toBox > WEAVE_OUT_M) leaveBox(car, pit);
    return { cap, lat: boxLat * (1 - eased(-toBox / WEAVE_OUT_M)) };
  }
  if (pit.phase !== 'lane') return { cap, lat: 0 };
  if (toBox < -IN_BOX_ALONG_M) {
    // (past its box and not in it: on down the lane, the stop missed - it decides again next lap;
    // ?pitpick: the next free box on)
    if (!(FIX.pitpick && holdBox(car as PickCar, pit, { pits, branch }, cars,
      ((car as PickCar)._pitPick ?? -1) + 1))) leaveBox(car, pit);
    return { cap, lat: 0 };
  }
  return turnIn(drv, car, { pit, box, cap, toBox, boxLat,
    across: acrossAt(branch.pts[nearIdx], car.x, car.y) });
}

/**
 * The stop's box given back (?pitpick) as the car goes on down the lane.
 * @param car the car
 * @param pit the stop (phase set to the race)
 */
function leaveBox(car: AiCar, pit: PitState) {
  pit.phase = 'race';
  if (FIX.pitpick) releaseBox(car as PickCar, pit);
}

/**
 * ?pitpick: the box the car holds, or one taken now; none once its stop is done or missed (on to
 * the lane's end), none when none is free (the stop missed).
 * @param car the car
 * @param pit the stop
 * @param lane the pit lane and its branch
 * @param lane.pits the pit lane
 * @param lane.branch its branch
 * @param cars the other cars
 * @returns the box, or null
 */
function laneBox(car: PickCar, pit: PitState, lane: { pits: NonNullable<PitLevel['pits']>;
  branch: AiPath }, cars: AiCar[]) {
  if (pit.phase === 'race') return null;
  const box = heldBox(car, lane) ?? (holdBox(car, pit, lane, cars) ? heldBox(car, lane) : null);
  if (!box) pit.phase = 'race';
  return box;
}

/**
 * Into its box: the crossing, and the stop once in it - across and along on its middle, or
 * (?pitpick) near enough; stopped short of near enough it rolls on, to it or past it.
 * @param drv the driver
 * @param car the car
 * @param turn the stop, its box, the cap, m to it along, m it is across, m the car is across
 * @param turn.pit the stop
 * @param turn.box its box
 * @param turn.cap the lane's cap, m/s
 * @param turn.toBox m to the box along
 * @param turn.boxLat m the box is across from the fast lane
 * @param turn.across m the car is across from it
 * @returns the cap (m/s), the place across (m), and a move while crossing into the box
 */
function turnIn(drv: Drv, car: AiCar, turn: { pit: PitState; box: PitBox; cap: number;
  toBox: number; boxLat: number; across: number }) {
  const { pit, box, cap, toBox, boxLat, across } = turn;
  const weave = intoBox(car, toBox, boxLat, across, FIX.pitpick ? PICK_ACROSS_M : IN_BOX_ACROSS_M);
  const still = Math.hypot(car.vx, car.vy) < STOPPED_V;
  if (still && (FIX.pitpick ? nearEnough(car, box) : weave.inBox && toBox <= IN_BOX_ALONG_M)) {
    workAtBox(drv, car, pit);
  }
  const creep = FIX.pitpick && still && pit.phase === 'lane' ? WEAVE_V : 0;
  return { cap: Math.max(Math.min(cap, weave.cap), creep), lat: weave.lat, move: toBox < WEAVE_M };
}

/**
 * The turn into its box: down to WEAVE_V by the start of the crossing (WEAVE_M
 * before it), across at WEAVE_V (a car slowing to a stop at its box as it crossed got only a third
 * of the way over - MEASURED, Brands), then once in the box across, stopped on its middle.
 * @param car the car
 * @param toBox m to its box along
 * @param boxLat m its box is across from the fast lane
 * @param across m the car is across from it now
 * @param window m off its box's middle across it counts as in it (and brakes for it)
 * @returns the cap (m/s), the place across (m) and whether it is in the box across
 */
function intoBox(car: AiCar, toBox: number, boxLat: number, across: number, window: number) {
  const inBox = Math.abs(across - boxLat) < window, decel = boxDecel(car);
  // (aimed OVER_AIM past the box's middle until in it: the car's middle trails its front axle
  // across - MEASURED, Brands: aimed at the middle, it ran through its box 0.5-0.7 m short)
  const share = eased((WEAVE_M - toBox) / TURN_M);
  if (inBox) return { cap: Math.sqrt(2 * decel * Math.max(0, toBox)), lat: boxLat * share, inBox };
  const lat = boxLat * share * OVER_AIM;
  const toWeave = Math.max(0, toBox - WEAVE_M);
  return { cap: Math.sqrt(WEAVE_V * WEAVE_V + 2 * decel * toWeave), lat, inBox };
}

/**
 * The cars on the pit lane - the only ones a car on it reads - but those standing in
 * their boxes (off the fast lane: MEASURED, Brands - one 0.8 m off its box's middle was read as
 * stopped in the way, and the car behind stood behind it until put back).
 * @param level the level (its pit lane)
 * @param cars the other cars
 * @returns those on the pit lane
 */
export function carsOnPitLane(level: object, cars: AiCar[]): AiCar[] {
  return cars.filter((other) => onPitLane(level as PitLevel, other.x, other.y)
    && !(other as BoxedCar)._inBox);
}
