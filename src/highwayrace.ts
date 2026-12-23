// highwayrace.js — VS AI ON THE ENDLESS HIGHWAY (requirement: VS AI on the highway = a normal
// ROLLING-START race; "an AI reaching the EDGE OF THE SCREEN ahead (what is visible differs PC /
// phone) starts a COUNTDOWN (5-10 s); if it ends and you have not caught up -> race ends, POSITIONS
// shown. You get so far ahead the AI go off screen BEHIND -> countdown; when it ends YOU WIN";
// traffic in every mode). (was hwrace.js until the phase 5 rename)
//
// ONE AI (11-04): the circuit driver (ai/circuit.ts) races the highway too - the treadmill's road
// is rebuilt every ~300 m and never closes, so its line is made again for each stretch, down the
// lanes' middle (ai/roadLine.ts), and it gap-spots through the traffic (ai/gapPick.ts) - ignore
// lanes, go fast, dodge and weave through like the player would. (The highway weaver it
// replaced was deleted.)
// THE START: a 2-wide staggered grid in the two right-hand lanes behind the spawn; every car (you
// too) is carried in its slot at the pace behind red lights (game/rollgrid.ts), GREEN as the pole
// reaches the line HW_LINE_M up the road (HW_GREEN, the old fixed time, is the headless tools').
// THE END (flow): EVERY AI ahead of you and the slowest of them OFF SCREEN -> "CATCH THEM n" for
// HW_CATCH s (back on screen = cancelled), at 0 the race ends. Every AI behind you AND off screen
// -> "PULLING AWAY n"; at 0 the race ends and you have won. Positions = how far up the road.
import { vergeBack } from './highway/vergeback.ts';
import { roadFrame, roadPose, roadSpan } from './highway.ts';
import { shoulderOff } from './highway/road.ts';
import { bayBehind } from './highway/laybys.ts';
import type { HwLevel } from './highway/hwtypes.ts';
import type { AiCar, HighwayLevel } from "./ai/types.ts";
import { endRace, order } from "./ai/hwFlow.ts";
import { stepFlow } from "./ai/hwFlowStep.ts";
import type { HwCtx, HwFlow, HwFlowArgs } from "./ai/hwFlowTypes.ts";
import type { Paint } from "./world/types.ts";

export const HW_GREEN = 6, HW_COUNT = 8;
// the highway's flying start (owner 12-02: "a real rolling start at speed"): the field is
// carried at HW_ROLL_PACE m/s (90 km/h, about the traffic's own) from t 0, the green as the pole
// reaches a line HW_LINE_M m up the road from its grid place (game/rollgrid.ts)
export const HW_ROLL_PACE = 25, HW_LINE_M = 260;
// m past the line the grid's clear road runs
const LINE_CLEAR_M = 150;
// CATCH THEM is SOFT (requirement: catch them timer should be longer on highway, also it should be
// a bit soft if you've nearly caught up drop the timer... but let them getaway if the player isnt
// trying): HW_CATCH s; while you are CLOSING on the leader (gap shrinking faster than
// CLOSE_V, smoothed over ~1 s) it refills at REFILL x; NEAR m or less past the screen it holds;
// otherwise it runs. PULLING AWAY (you winning) stays HW_COUNT (requirement: winning is ok atm).
// (hovering just past the edge holds for NEAR_T s at most: sitting there for ever is not trying
// either)
export const HW_CATCH = 15;

// every car's ROAD FRAME once per step: c._hwf = { s, off, v (along the road) }
export function hwFrames(level: HighwayLevel, cars: AiCar[]) {
  for (const car of cars) {
    const frame = roadFrame(level, car.x, car.y, car._hwf ? car._hwf.s : null);
    car._hwf = frame ? { s: frame.s, off: frame.off,
      v: car.vx * frame.dx + car.vy * frame.dy } : null;
  }
}


// THE GRID: slot 0 = pole. Two columns in the two right-hand lanes (both lanes on a dual), rows
// GRID_ROW m apart, the right-hand column GRID_STAG m further back (staggered); GRID_BACK m behind
// the spawn. hwGridSpan = the road distances it covers (to clear traffic)
const GRID_ROW = 14, GRID_STAG = 7, GRID_BACK = 12;
// m between consecutive grid slots (the right column's stagger), the step gridlen.ts lays by
export const HW_SLOT_STEP_M = GRID_STAG;
/**
 * The pole slot's road distance (the grid's front: GRID_BACK m behind the spawn).
 * @param level the highway
 * @returns road m
 */
export function hwPoleS(level: HighwayLevel) {
  return roadFrame(level, level.spawn.x, level.spawn.y, null)!.s - GRID_BACK;
}
/**
 * The GREEN LINE's road distance: where the pole reaches the line HW_LINE_M up the road as the
 * lights go green. The one start line and, a distance on, the one finish line for everyone.
 * @param level the highway
 * @returns road m
 */
export function hwGreenS(level: HighwayLevel) {
  return hwPoleS(level) + HW_LINE_M;
}
export function hwGrid(level: HighwayLevel, slot: number, lengthBackM?: number) {
  const place = hwSlot(level, slot, lengthBackM);
  const pose = roadPose(level, hwPoleS(level) - place.backM, place.columnM);
  return { x: pose.x, y: pose.y, h: pose.h };
}
// a grid slot's lane (m off the road's base line) and m behind the pole's slot - the formation
// is carried in it until the green (game/rollgrid.ts). lengthBackM is the slot's
// distance back laid by the cars' lengths (game/gridlen.ts slotBackM): the slot sits no nearer
// than that, so a rig's trailer has its own length clear (the 14 m rows were for 5 m cars)
export function hwSlot(level: HighwayLevel, slot: number, lengthBackM = 0) {
  const centres = level._hw.geo.centres, laneCount = centres.length,
    cols = laneCount >= 3 ? [laneCount - 2, laneCount - 1] : [0, Math.min(1, laneCount - 1)];
  const row = Math.floor(slot / 2), col = slot % 2;
  const rowsBackM = row * GRID_ROW + col * GRID_STAG;
  return { columnM: centres[cols[col]], backM: Math.max(rowsBackM, lengthBackM) };
}
export function hwGridSpan(level: HighwayLevel, count: number, lastBackM = 0) {
  const spawnS = roadFrame(level, level.spawn.x, level.spawn.y, null)!.s;
  const rowsBack = Math.max((Math.ceil(count / 2) + 1) * GRID_ROW, lastBackM + GRID_ROW);
  return [spawnS - GRID_BACK - rowsBack - 25,
    spawnS + HW_LINE_M + LINE_CLEAR_M];
}
// where to put a car back (crashed / stuck / rolled; owner 11-09, passed: "Resetting should start
// up in the hard shoulder only"): at road distance s on the hard shoulder - from the other
// carriageway too - facing up the road, stepped back past any car there; how many 12 m steps back
// it looks for room
const PUT_BACK_TRIES = 4;

export function hwPutBack(level: HighwayLevel, dist: number, cars: AiCar[]) {
  const { s0, s1 } = roadSpan(level);
  dist = Math.max(s0 + 60, Math.min(s1 - 60, dist));
  const off = shoulderOff(level as unknown as HwLevel);
  const free = (spot: number, across: number) => !cars.some((other) => other._hwf
    && Math.abs(other._hwf.off - across) < 2.6 && Math.abs(other._hwf.s - spot) < 8);
  // (a road without a hard shoulder: the last lay-by behind, a spot in it clear of cars)
  const bayFree = (spot: number) => free(spot, -(level._hw.geo.hw + 1.6));
  const bay = vergeBack(level as unknown as HwLevel, dist, s0 + 20, bayFree)
    ?? bayBehind(level as unknown as HwLevel, dist, bayFree, s0 + 20);
  if (bay) return roadPose(level, bay.s, bay.off);
  for (let tries = 0; tries < PUT_BACK_TRIES && cars.some((other) => other._hwf
    && Math.abs(other._hwf.off - off) < 2.6 && Math.abs(other._hwf.s - dist) < 10); tries++)
    dist = Math.max(s0 + 60, dist - 12);
  return roadPose(level, dist, off);
}

// (the RACER itself is the one AI driver, createAIDriver (ai/circuit.ts), for circuits and the
// highway; (requirement: one engine is better and cheaper).
// This file keeps only the RACE: grid, put-back, the CATCH THEM flow.)

// THE RACE: entries [{ car, player }]; visible(car) = on screen right now. flow.step(dt) after the
// green; flow.order -> your position. Results rows are raceflow.ts-shaped (+ dist / gapM) so
// menu.ts can show them; flow.highway marks the distance table.
export function createHwFlow(
  { lv, cars, visible, count = HW_COUNT, catchT = HW_CATCH, finish = null, offRoad }: HwFlowArgs) {
  // (the green line, the one start for every racer: a finish and the distances count from it)
  const sRef = hwGreenS(lv);
  const entries = cars.map(({ car, player }) => ({ car, player: !!player }));
  const flow: HwFlow = { highway: true, state: 'racing', t: 0, laps: 0, entries: entries, flags: [],
    results: null, cd: null, cdKind: null, cdHold: false, myPlace: null, runM: 0,
    finish: finish ? { ...finish, ...(finish.m ? { s: sRef + finish.m } : {}) } : null };
  const ctx: HwCtx = { flow, entries, visible, count, catchT, sRef, gapPrev: null, gapRate: 0,
    offRoad };
  clearFinishLine(lv);
  flow.order = () => order(ctx);
  flow.step = (dt: number) => {
    if (flow.finish?.s != null && !finishLine) paintFinishLine(lv, flow.finish.s);
    stepFlow(ctx, dt);
  };
  flow.end = (why?: string) => endRace(ctx, why);
  return flow;
}

// THE FINISH LINE (a distance): a chequered line across our carriageway (a single
// carriageway: the whole road) at the finish, painted once the road has grown past it - far ahead,
// out of sight; the last one is taken off when a race starts again
let finishLine: Paint | null = null;

/**
 * Takes the last race's finish line off the road.
 * @param level the highway level
 */
export function clearFinishLine(level: HighwayLevel) {
  const paint = (level as unknown as { paint: Paint[] }).paint, spot = finishLine ? paint.indexOf(
    finishLine) : -1;
  if (spot >= 0) paint.splice(spot, 1);
  finishLine = null;
}

/**
 * Paints the finish line at road distance s, once the road reaches past it.
 * @param level the highway level
 * @param dist the finish's road distance, m
 */
function paintFinishLine(level: HighwayLevel, dist: number) {
  if (roadSpan(level).s1 < dist + 10) return;
  const geo = level._hw.geo as { hw: number; ownR: number }, left = -geo.hw, right = geo.ownR,
    pose = roadPose(level, dist, (left + right) / 2);
  finishLine = { kind: 'chequered', x: pose.x, y: pose.y, len: 1.6, wid: right - left,
    rot: pose.h, tone: 1 };
  (level as unknown as { paint: Paint[] }).paint.push(finishLine);
}
