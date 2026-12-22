// missions/signals.ts - SIGNALLING IS JUDGED (?tcexaminer; THE TEST's `watch.spots`, missions/
// types.ts SignalSpot). UK test practice: signal in good time before a turn, a roundabout exit,
// pulling up and moving off, and signal the way you are going. A minor fault for each manoeuvre
// not signalled (or signalled the wrong way), one per manoeuvre, never per frame.
//   - the indicator's ON spells are kept as episodes (a side, from when to when);
//   - SOFT (the owner 12-21: "still wanted, but softer; you won't fail for getting them wrong"):
//     a turn, an exit or a pull-up is signalled when its side was on at ANY time from the car
//     coming within APPROACH_M of its place until the manoeuvre is done (its gate crossed, or
//     the car within REACHED_M of the place), so a lamp the wheel cancelled half way round counts;
//     moving off is judged when the car has moved MOVED_M from where it stood, looking back
//     LOOKBACK_S;
//   - NO SIGNAL is a minor (kept); the other side only (a WRONG signal) is advice, never counted
//     (state.advice); a RIGHT signal on the way to a roundabout is never wrong (the UK rule for
//     going right), so a roundabout exit with only that is advice too;
//   - the engine never fails the test on signal minors alone (engine.ts brokenLaterRule).
// Read-only on the game; the engine feeds it the car's state every sim step.
import type { SignalSpot } from './types.ts';

// m: a turn is judged when the car first comes this near its place; moving off, when it has moved
// this far from where it stood
const APPROACH_M = 60, REACHED_M = 6, MOVED_M = 2;
// s: moving off looks this far back; a manoeuvre never seen near (a cut corner) looks this far back
const LOOKBACK_S = 8, LATE_LOOKBACK_S = 10;
// m: a reminder is due when the car is this near a turn (about 5 s of driving at 30 km/h; the
// signal is judged at ZONE_M, so the rest is the time to act)
export const REMIND_M = 42;
// m/s: a car slower than this is standing (moving off is about to start)
const STANDING_MPS = 0.6;

/** One spell of an indicator being on. */
interface Episode { side: number; start: number; end: number | null; used: boolean }

/** What the judge keeps over a run: faults are minors, advice is only shown. */
export interface SignalState {
  episodes: Episode[]; judged: Set<string>; faults: string[]; advice: string[];
  entered: Map<string, number>; lastIndex: number; standX: number; standY: number;
}

/** What the judge reads of the car and the run, every sim step. */
export interface SignalCar {
  t: number; indicator: number; x: number; y: number; speedMps: number; stepIndex: number;
  // the hill step's state: 0 waiting for the stop, 1 pulling away, and where it stood
  hillPhase: number; hillX: number; hillY: number;
  // it is dark (world/daylight.ts headlightsWanted) and the car's lights are off
  needsLights?: boolean;
}

/** @returns a fresh state */
export const newSignalState = (): SignalState => ({ episodes: [], judged: new Set(), faults: [],
  advice: [], entered: new Map(), lastIndex: 0, standX: 0, standY: 0 });

/**
 * Keeps the indicator's spells.
 * @param state the state (changed)
 * @param car the car
 */
function trackEpisodes(state: SignalState, car: SignalCar): void {
  const open = state.episodes.find((one) => one.end === null);
  if (open && open.side === car.indicator) return;
  if (open) open.end = car.t;
  if (car.indicator) state.episodes.push({ side: car.indicator, start: car.t, end: null,
    used: false });
}

/** @returns a side was on at some time since `from` (s) */
const sawSide = (state: SignalState, side: number, from: number): boolean =>
  state.episodes.some((one) => one.side === side && (one.end === null || one.end >= from));

/**
 * Judges a manoeuvre once it is done: a minor when no signal was given, advice when only the other
 * side was.
 * @param state the state (changed)
 * @param spot the manoeuvre
 * @param from the time the window of the signal opened, s
 */
function judge(state: SignalState, spot: SignalSpot, from: number): void {
  state.judged.add(spot.id);
  if (sawSide(state, spot.side, from)) return;
  // (a right signal on the way to a roundabout is the rule for going right: not a wrong signal)
  const other = sawSide(state, -spot.side, from);
  if (!other) state.faults.push('NO SIGNAL BEFORE ' + spot.what);
  else state.advice.push('SIGNAL ' + (spot.side < 0 ? 'LEFT' : 'RIGHT') + ' BEFORE ' + spot.what);
}

/** @returns how far the car is from a place, m */
const distTo = (car: SignalCar, x: number, y: number): number => Math.hypot(car.x - x, car.y - y);

/** @returns where the car stood for a moving-off spot, or null when it is not standing yet */
function standingPlace(spot: SignalSpot, state: SignalState, car: SignalCar):
  { x: number; y: number } | null {
  if (spot.how === 'hill') {
    return car.stepIndex === spot.step && car.hillPhase === 1
      ? { x: car.hillX, y: car.hillY } : null;
  }
  return car.stepIndex === spot.step + 1 ? { x: state.standX, y: state.standY } : null;
}

/**
 * Judges a turn, an exit or a pull-up: right at once when its side is seen on within APPROACH_M,
 * otherwise when the manoeuvre is done.
 * @param state the state (changed)
 * @param spot the manoeuvre
 * @param car the car
 */
function judgeNear(state: SignalState, spot: SignalSpot, car: SignalCar): void {
  const isIn = car.stepIndex === spot.step, away = distTo(car, spot.at[0], spot.at[1]);
  if (isIn && away <= APPROACH_M && !state.entered.has(spot.id)) state.entered.set(spot.id, car.t);
  const from = state.entered.get(spot.id) ?? car.t - LATE_LOOKBACK_S;
  if (sawSide(state, spot.side, from) && state.entered.has(spot.id)) state.judged.add(spot.id);
  else if (car.stepIndex > spot.step || (isIn && away <= REACHED_M)) judge(state, spot, from);
}

/**
 * Judges the spots that are due this step.
 * @param state the state (changed)
 * @param spots the mission's spots
 * @param car the car
 */
function judgeDue(state: SignalState, spots: SignalSpot[], car: SignalCar): void {
  for (const spot of spots) {
    if (state.judged.has(spot.id) || car.stepIndex < spot.step) continue;
    if (spot.how === 'near') {
      judgeNear(state, spot, car);
      continue;
    }
    const passed = car.stepIndex > spot.step + (spot.how === 'step' ? 1 : 0);
    const from = standingPlace(spot, state, car);
    if (passed) judge(state, spot, car.t - LATE_LOOKBACK_S);
    else if (from && distTo(car, from.x, from.y) >= MOVED_M) judge(state, spot, car.t - LOOKBACK_S);
  }
}

/**
 * One sim step of the judge.
 * @param state the state (changed)
 * @param spots the mission's spots
 * @param car the car
 */
export function stepSignals(state: SignalState, spots: SignalSpot[], car: SignalCar): void {
  trackEpisodes(state, car);
  if (car.stepIndex !== state.lastIndex) {
    state.lastIndex = car.stepIndex;
    state.standX = car.x;
    state.standY = car.y;
  }
  judgeDue(state, spots, car);
}

/**
 * The spot the examiner should remind about now: the one in hand that is not judged yet, with
 * no signal on, the car near it (a turn) or standing ready to move off.
 * @param state the state
 * @param spots the mission's spots
 * @param car the car
 * @returns the spot, or null
 */
export function remindSpot(state: SignalState, spots: SignalSpot[], car: SignalCar):
  SignalSpot | null {
  if (car.indicator !== 0) return null;
  for (const spot of spots) {
    if (state.judged.has(spot.id)) continue;
    if (spot.how === 'near') {
      if (car.stepIndex === spot.step && distTo(car, spot.at[0], spot.at[1]) <= REMIND_M) {
        return spot;
      }
    } else {
      const from = standingPlace(spot, state, car);
      if (from && car.speedMps < STANDING_MPS && distTo(car, from.x, from.y) < MOVED_M) {
        return spot;
      }
    }
  }
  return null;
}
