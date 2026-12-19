// missions/signals.ts - SIGNALLING IS JUDGED (?tcexaminer; THE TEST's `watch.spots`, missions/
// types.ts SignalSpot). UK test practice: signal in good time before a turn, a roundabout exit,
// pulling up and moving off, and signal the way you are going. A minor fault for each manoeuvre
// not signalled (or signalled the wrong way), one per manoeuvre, never per frame.
//   - the indicator's ON spells are kept as episodes (a side, from when to when);
//   - a turn, an exit or a pull-up is judged when the car FIRST comes within ZONE_M of its place
//     (about two seconds before it, in a town), or, if it cut the corner, when its step is done;
//     moving off is judged when the car has moved MOVED_M from where it stood;
//   - it is signalled when the right side is on at that moment, or went off within LOOKBACK_S
//     (the wheel cancels the lamp as the turn is made) and was not already the answer to
//     another manoeuvre; the other side on is a WRONG signal; neither is NO signal.
// Read-only on the game; the engine feeds it the car's state every sim step.
import type { SignalSpot } from './types.ts';

// m: a turn is judged when the car first comes this near its place; moving off, when it has moved
// this far from where it stood
const ZONE_M = 12, MOVED_M = 2;
// s: a spell that ended this long ago still counts (a cut corner is judged later, when its gate is
// crossed, so it looks further back)
const LOOKBACK_S = 6, LATE_LOOKBACK_S = 10;
// m: a reminder is due when the car is this near a turn (about 5 s of driving at 30 km/h; the
// signal is judged at ZONE_M, so the rest is the time to act)
export const REMIND_M = 42;
// m/s: a car slower than this is standing (moving off is about to start)
const STANDING_MPS = 0.6;

/** One spell of an indicator being on. */
interface Episode { side: number; start: number; end: number | null; used: boolean }

/** What the judge keeps over a run. */
export interface SignalState {
  episodes: Episode[]; judged: Set<string>; faults: string[];
  lastIndex: number; standX: number; standY: number;
}

/** What the judge reads of the car and the run, every sim step. */
export interface SignalCar {
  t: number; indicator: number; x: number; y: number; speedMps: number; stepIndex: number;
  // the hill step's state: 0 waiting for the stop, 1 pulling away, and where it stood
  hillPhase: number; hillX: number; hillY: number;
}

/** @returns a fresh state */
export const newSignalState = (): SignalState => ({ episodes: [], judged: new Set(), faults: [],
  lastIndex: 0, standX: 0, standY: 0 });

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

/**
 * Whether a manoeuvre was signalled now: 'ok' (the right side on, or just off and not spent),
 * 'wrong' (the other side), or 'none'.
 * @param state the state (a spell that answered is spent)
 * @param spot the manoeuvre
 * @param car the car
 * @param lookbackS how far back a spell that has ended still counts, s
 * @returns the verdict
 */
function verdictOf(state: SignalState, spot: SignalSpot, car: SignalCar, lookbackS: number):
  'ok' | 'wrong' | 'none' {
  const open = state.episodes.find((one) => one.end === null);
  if (open && open.side === spot.side) return 'ok';
  const recent = state.episodes.filter((one) => one.end !== null && !one.used
    && (one.end as number) >= car.t - lookbackS);
  const right = recent.reverse().find((one) => one.side === spot.side);
  if (right) {
    right.used = true;
    return 'ok';
  }
  return open || recent.length ? 'wrong' : 'none';
}

/**
 * Judges a manoeuvre: a minor fault when it was not signalled.
 * @param state the state (changed)
 * @param spot the manoeuvre
 * @param car the car
 * @param lookbackS how far back a spell that has ended still counts, s
 */
function judge(state: SignalState, spot: SignalSpot, car: SignalCar, lookbackS: number): void {
  state.judged.add(spot.id);
  const verdict = verdictOf(state, spot, car, lookbackS);
  if (verdict === 'none') state.faults.push('NO SIGNAL BEFORE ' + spot.what);
  else if (verdict === 'wrong') state.faults.push('WRONG SIGNAL BEFORE ' + spot.what);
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
 * Judges the spots that are due this step.
 * @param state the state (changed)
 * @param spots the mission's spots
 * @param car the car
 */
function judgeDue(state: SignalState, spots: SignalSpot[], car: SignalCar): void {
  for (const spot of spots) {
    if (state.judged.has(spot.id) || car.stepIndex < spot.step) continue;
    const moving = spot.how !== 'near';
    const passed = car.stepIndex > spot.step + (spot.how === 'step' ? 1 : 0);
    if (passed) judge(state, spot, car, LATE_LOOKBACK_S);
    else if (!moving && car.stepIndex === spot.step
      && distTo(car, spot.at[0], spot.at[1]) <= ZONE_M) judge(state, spot, car, LOOKBACK_S);
    else if (moving) {
      const from = standingPlace(spot, state, car);
      if (from && distTo(car, from.x, from.y) >= MOVED_M) judge(state, spot, car, LOOKBACK_S);
    }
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
