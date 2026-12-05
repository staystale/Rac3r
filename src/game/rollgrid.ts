// game/rollgrid.ts - THE ROLLING GRID CARRIED AS ONE (?rollgrid; owner 12-02: "the pole position
// can pull away first ... I asked that all grid positions are fixed and they all roll together as
// one grid, so no one has an advantage, no matter power of car"; "every car should be released at
// the same instant on all starts", 12-05). MEASURED before (tools/scratch/_rollspeed.mjs): each car
// DROVE to its slot, so the cars behind settled 1.6-2.8 m short and slower, and the green
// waited for the pole to reach the line. Now one formation MARKER moves along the road on a fixed
// curve from the start's clock (a circuit: the pace builds at ROLL_ACCEL to ROLL_PACE; the
// highway: a flying start at the pace), every car - yours too - is PLACED on its slot behind it
// each step, not driven, the green's time is known from the start (the marker reaching the line),
// and at it all are let go on the same physics step.
import { FIX } from '../core/fixes.ts';
import { placeInFormation } from '../ai/formation.ts';
import { roadPoseInto } from '../highway.ts';
import { HW_LINE_M, HW_ROLL_PACE, hwPoleS, hwSlot } from '../highwayrace.ts';
import { LEVEL } from '../world/state.ts';
import { onTrackSmooth, querySubtrack } from '../world/tyrewall.ts';
import { GRID_STEP, gridColumn } from './grid.ts';
import { slotBackM } from './gridlen.ts';
import { shared, game, hwLevel } from './state.ts';
import type { GameStart } from './state.ts';

// where the marker is now, and the highway's pose and slot places (reused: no allocation per step)
const MARK = { s: 0, speed: 0 };
const ROAD_POSE = { x: 0, y: 0, h: 0 };
const HW_PLACES: { columnM: number; backM: number }[] = [];

/**
 * The marker's place at a time on its fixed curve: speed rising at markerAccel to markerPace, then
 * the pace held (an infinite accel: a flying start, at the pace from t 0).
 * @param start the start (markerS0, markerPace, markerAccel)
 * @param time s on the start's clock
 * @returns road m and m/s (shared: read before the next call)
 */
export function markerAt(start: GameStart, time: number) {
  const pace = start.markerPace!, accel = start.markerAccel!,
    rise = Number.isFinite(accel) ? pace / accel : 0;
  if (time < rise) {
    MARK.speed = accel * time;
    MARK.s = start.markerS0! + 0.5 * accel * time * time;
  } else {
    MARK.speed = pace;
    MARK.s = start.markerS0! + 0.5 * pace * rise + pace * (time - rise);
  }
  return MARK;
}

/**
 * How long the marker takes to cover a distance on its curve.
 * @param distM m to go
 * @param pace the marker's pace, m/s
 * @param accel its build-up, m/s2 (Infinity: at the pace from the start)
 * @returns s
 */
export function markerTimeTo(distM: number, pace: number, accel: number) {
  const rise = Number.isFinite(accel) ? pace / accel : 0, riseM = 0.5 * pace * rise;
  return distM <= riseM ? Math.sqrt(2 * distM / accel) : rise + (distM - riseM) / pace;
}

/**
 * Whether this start is carried as one: ?rollgrid on a circuit's plain rolling start (no split
 * start, start line, rally stage, or a spawn off the lap).
 * @returns true when the marker can carry the grid
 */
function carriesCircuit() {
  const sub = LEVEL.subtrack;
  return !!sub && !LEVEL.endless && !!LEVEL.rollingStart && !LEVEL.stage && !LEVEL.splitStart
    && !LEVEL.startLine && querySubtrack(sub, LEVEL.spawn.x, LEVEL.spawn.y).dist <= sub.width / 2;
}

/**
 * Sets the marker up at armStart and returns the green's time (the marker, the pole, at the line).
 * @param start the new start (markerS0 / markerPace / markerAccel set here)
 * @param back m behind the spawn the pole's slot lies (game/order.ts ROLL_BACK)
 * @param pace the formation's pace, m/s
 * @param accel its build-up, m/s2
 * @returns the green's time, s, or null (not carried: the old start)
 */
export function armRollGrid(start: GameStart, back: number, pace: number, accel: number) {
  if (!FIX.rollgrid) return null;
  if (LEVEL.endless) return armHighway(start);
  if (!carriesCircuit()) return null;
  const sub = LEVEL.subtrack!, total = sub.totalDist,
    spawnD = querySubtrack(sub, LEVEL.spawn.x, LEVEL.spawn.y).trackDist,
    poleD = ((spawnD - back - slotBackM(0, GRID_STEP)) % total + total) % total;
  start.markerS0 = poleD;
  start.markerPace = pace;
  start.markerAccel = accel;
  // (the lap's line is trackDist 0: from the pole's place forward to the wrap)
  return markerTimeTo(total - poleD, pace, accel);
}

/**
 * The highway's flying start: the marker runs at HW_ROLL_PACE from t 0 (the field is carried
 * already at speed), from the pole's grid place to a line HW_LINE_M m up the road (?rollspeed's).
 * @param start the new start
 * @returns the green's time, s
 */
function armHighway(start: GameStart) {
  start.markerS0 = hwPoleS(hwLevel());
  start.markerPace = HW_ROLL_PACE;
  start.markerAccel = Infinity;
  HW_PLACES.length = 0;
  return markerTimeTo(HW_LINE_M, HW_ROLL_PACE, Infinity);
}

/**
 * Places the whole field on its slots behind the marker for this physics step, or - on the step
 * the green comes - none: every car is released on the SAME step. Sets game.start.placed, which
 * stepCarPhysics and stepAIPhysics read to skip driving a placed car.
 * @param dt the step, s
 */
export function placeField(dt: number) {
  const start = game.start;
  start.placed = false;
  if (!start.on || !start.rolling || start.markerS0 === undefined || start.green) return;
  // (the time at the END of this step - stepStart adds dt after the player's physics)
  const time = start.t + dt;
  if (time >= start.tGreen) return;
  start.placed = true;
  const mark = markerAt(start, time);
  placeSlot(game.car, shared.gridSlot || 0, mark.s, mark.speed);
  for (const entry of game.ai) placeSlot(entry.car, entry.car._slot || 0, mark.s, mark.speed);
}

/**
 * Places one car on its slot behind the marker.
 * @param car the car
 * @param slot its grid slot (0 = pole)
 * @param markS the marker's road distance, m
 * @param speed the marker's speed, m/s
 */
function placeSlot(car: typeof game.car, slot: number, markS: number, speed: number) {
  if (LEVEL.endless) {
    const level = hwLevel(), place = HW_PLACES[slot] ??= hwSlot(level, slot);
    placeInFormation(car, roadPoseInto(level, markS - place.backM, place.columnM, ROAD_POSE),
      speed);
    return;
  }
  placeInFormation(car, onTrackSmooth(LEVEL.subtrack!, markS - slotBackM(slot, GRID_STEP),
    gridColumn(slot)), speed);
}
