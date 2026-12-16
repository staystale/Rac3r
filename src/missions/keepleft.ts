// missions/keepleft.ts - KEEPING LEFT IS TESTED (?tcexaminer, rules.keepLeft; the test, tc5). The
// side is read from the road graph the roaming learners drive on (missions/roadside.ts): the
// car's middle is left of the road's centre line (right) or over it.
//   - the car's middle over the centre line for more than minorS seconds in a row: ONE MINOR
//     fault for that spell (listed on the sheet);
//   - the WHOLE car on the wrong side (its middle more than half its width over) for more than
//     failS seconds in a row, or the wrong way along a one-way road or round a roundabout for
//     more than wrongWayS: FAILED, YOU DROVE ON THE WRONG SIDE OF THE ROAD.
// Not judged: in a junction's zone (a turn across the road is right there), under SLOW_MPS or
// reversing (a park, a hill start), while a learner's shove carries the car (?tcfault), and while
// OVERTAKING A STOPPED CAR: a parked or standing car in the car's own half of the road, from
// BEHIND_M behind the car to AHEAD_M ahead, lets it pass over the line, for at most OVERTAKE_MAX_S
// seconds on the wrong side in a row (a longer spell is judged like any other).
import { leftOfLine, roadSideAt } from './roadside.ts';
import type { RoadSide } from './roadside.ts';
import type { Level } from '../world/types.ts';

// m/s: slower than this the car is manoeuvring, not driving along the road
const SLOW_MPS = 1.5;
// m: a stopped car blocks the car's half of the road from this far behind to this far ahead, and
// when its middle is this far to the left of the centre line and no further than the carriageway
// (a parked car in a bay beyond the carriageway does not block it)
const BEHIND_M = 8, AHEAD_M = 30, BLOCK_FROM_M = 0.2, CARRIAGEWAY_M = 4, BLOCK_EDGE_M = 0.4;
// s: the longest spell over the line an overtake excuses
const OVERTAKE_MAX_S = 8;

/** What the rule keeps over a run. */
export interface KeepState {
  overS: number; overCounted: boolean; minorTops: number[];
  wrongS: number; wrongMax: number; wrongWayS: number; wrongWayMax: number;
  wrongWayRound: boolean; overtakeS: number;
  // the last reading, for the tools: m left of the centre line, and whether it was judged
  left: number; judged: boolean;
}

/** @returns a fresh state */
export const newKeepState = (): KeepState => ({ overS: 0, overCounted: false, minorTops: [],
  wrongS: 0, wrongMax: 0, wrongWayS: 0, wrongWayMax: 0, wrongWayRound: false, overtakeS: 0,
  left: 0, judged: false });

/** What the rule reads of the car. */
export interface KeepCar { x: number; y: number; vx: number; vy: number; heading: number;
  halfWidthM: number }

/**
 * Is a stopped car in the way, in the half of the road the car should keep to.
 * @param side the car's place on the road
 * @param car the car
 * @param stopped the stopped cars' places
 * @param speedMps the car's speed, m/s
 * @returns true when one blocks
 */
function isBlocked(side: RoadSide, car: KeepCar, stopped: { x: number; y: number }[],
  speedMps: number): boolean {
  const edge = Math.min(side.halfWidthM, CARRIAGEWAY_M) - BLOCK_EDGE_M;
  return stopped.some((other) => {
    const along = ((other.x - car.x) * car.vx + (other.y - car.y) * car.vy) / speedMps;
    if (along < -BEHIND_M || along > AHEAD_M) return false;
    const left = leftOfLine(side, other.x, other.y);
    return left > BLOCK_FROM_M && left < edge;
  });
}

/**
 * Counts the spell over the centre line, one minor fault for each that lasts over minorS.
 * @param state the state
 * @param isOver the car's middle is over the line (and judged)
 * @param dt the step, s
 * @param minorS the spell that is a minor, s
 */
function countOver(state: KeepState, isOver: boolean, dt: number, minorS: number): void {
  if (!isOver) {
    state.overS = 0;
    state.overCounted = false;
    return;
  }
  state.overS += dt;
  if (state.overS <= minorS) return;
  if (!state.overCounted) {
    state.overCounted = true;
    state.minorTops.push(state.overS);
  } else state.minorTops[state.minorTops.length - 1] = state.overS;
}

/**
 * The side of the road: over the centre line (a minor when it lasts), the whole car over it (a
 * fail when it lasts), the overtaking of a stopped car excused.
 * @param state the state
 * @param side the car's place on the road
 * @param car the car
 * @param stopped the stopped cars' places
 * @param dt the step, s
 * @param minorS the spell over the line that is a minor, s
 */
function judgeSides(state: KeepState, side: RoadSide, car: KeepCar,
  stopped: { x: number; y: number }[], dt: number, minorS: number): void {
  state.left = side.left;
  // (a roundabout or a one-way road has no left half, but the ring is painted with a centre line)
  const hasSides = !side.isRound && (!side.isOneWay || side.isRing);
  let isOver = hasSides && side.left < 0, isWrong = hasSides && side.left < -car.halfWidthM;
  const speedMps = Math.hypot(car.vx, car.vy);
  if (isOver && state.overtakeS <= OVERTAKE_MAX_S && isBlocked(side, car, stopped, speedMps)) {
    state.overtakeS += dt;
    isOver = false;
    isWrong = false;
  } else if (!isOver) state.overtakeS = 0;
  countOver(state, isOver, dt, minorS);
  state.wrongS = isWrong ? state.wrongS + dt : 0;
  state.wrongMax = Math.max(state.wrongMax, state.wrongS);
}

/**
 * Counts the time going the wrong way along a one-way road or round a roundabout.
 * @param state the state
 * @param side the car's place on the road, or null (not judged)
 * @param dt the step, s
 * @param limitS the spell that fails, s
 */
function countWrongWay(state: KeepState, side: RoadSide | null, dt: number,
  limitS: number): void {
  state.wrongWayS = side && side.isAgainst ? state.wrongWayS + dt : 0;
  state.wrongWayMax = Math.max(state.wrongWayMax, state.wrongWayS);
  if (side && side.isAgainst && state.wrongWayS > limitS) state.wrongWayRound = side.isRound;
}

/** @returns whether the car is driving along a road (not manoeuvring, reversing or shoved) */
function isJudged(car: KeepCar, speedMps: number, isCarried: boolean): boolean {
  const along = car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading);
  return speedMps >= SLOW_MPS && along >= 0 && !isCarried;
}

/**
 * One sim step of keeping left.
 * @param state the state (changed)
 * @param level the level
 * @param car the car
 * @param stopped the parked and standing cars' places
 * @param dt the step, s
 * @param rules the rule's numbers
 * @param isCarried true while a learner's shove carries the car (not judged)
 */
export function stepKeepLeft(state: KeepState, level: Level, car: KeepCar,
  stopped: { x: number; y: number }[], dt: number,
  rules: { minorS: number; failS: number; wrongWayS: number }, isCarried: boolean): void {
  const speedMps = Math.hypot(car.vx, car.vy);
  const side = isJudged(car, speedMps, isCarried)
    ? roadSideAt(level, car.x, car.y, car.vx / speedMps, car.vy / speedMps) : null;
  state.judged = !!side && !side.isAtJunction;
  // (round a roundabout the way is judged even in its junction zone: it is all junctions)
  countWrongWay(state, side && (!side.isAtJunction || side.isRound) ? side : null, dt,
    rules.wrongWayS);
  if (!side || side.isAtJunction) {
    countOver(state, false, dt, rules.minorS);
    state.wrongS = 0;
    state.overtakeS = 0;
    return;
  }
  judgeSides(state, side, car, stopped, dt, rules.minorS);
}

/**
 * Has the car broken the keeping-left rule that fails.
 * @param state the state
 * @param rules the rule's numbers
 * @returns true when it has
 */
export const keepFailed = (state: KeepState, rules: { failS: number; wrongWayS: number }):
  boolean => state.wrongMax > rules.failS || state.wrongWayMax > rules.wrongWayS;

/**
 * The sheet's words for a spell over the line.
 * @param state the state
 * @returns one text for each minor fault
 */
export const keepMinorTexts = (state: KeepState): string[] => state.minorTops.map((top) =>
  'OVER THE CENTRE LINE (' + top.toFixed(1) + ' S)');

/**
 * The sheet's line for the rule when it failed the run.
 * @param state the state
 * @param rules the rule's numbers
 * @returns the value
 */
export const keepFailValue = (state: KeepState, rules: { failS: number }): string =>
  state.wrongWayMax > 0 && state.wrongMax <= rules.failS
    ? (state.wrongWayRound ? 'WRONG WAY ROUND A ROUNDABOUT' : 'WRONG WAY ALONG A ONE-WAY ROAD')
    : 'WRONG SIDE ' + state.wrongMax.toFixed(1) + ' S (MAX ' + rules.failS + ' S)';
