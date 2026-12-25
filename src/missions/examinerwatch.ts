// missions/examinerwatch.ts - WHAT THE EXAMINER SAYS NOW (?tcexaminer): the mission's direction
// line, or when the car has taken a wrong turn the words that bring it back, or a reminder.
//   - DIRECTIONS keep priority: a line is DUE for DUE_S after it first shows, and nothing else
//     takes the box then; after that it stands, and a reminder may take the box for a while;
//   - A WRONG TURN: the car further than the route's offM from the way of the step in hand for
//     offS seconds is lost: the examiner says to turn round and go back, instead of the
//     direction, until the car is near the way again (no fault: a real examiner redirects);
//   - REMEMBER TO SIGNAL: once per manoeuvre, when a manoeuvre of the route is near and no
//     indicator is on (missions/signals.ts); WATCH YOUR SPEED: once per spell over the limit.
// Run every sim step by the engine; the box shows `say`.
import { examinerPick } from './examiner.ts';
import { remindSpot } from './signals.ts';
import type { SignalCar, SignalState } from './signals.ts';
import type { ExaminerLine, ExaminerRoute } from './types.ts';

// s: a line is due this long from when it first shows; a reminder is shown this long
const DUE_S = 2, REMIND_S = 4;
// m: back within this share of offM, a lost car is on the way again
const BACK_SHARE = 0.6;
export const SIGNAL_SAY = 'REMEMBER TO SIGNAL.';
export const SPEED_SAY = 'WATCH YOUR SPEED.';

/** What the examiner keeps over a run. */
export interface ExaminerState {
  say: string | null;
  shownAt: Map<number, number>;   // when each direction line first showed, run s
  offS: number; isLost: boolean; lastIndex: number;
  reminded: Set<string>;
  stepAt: number;   // run s the step in hand came in hand
  reminder: { text: string; until: number; spotId: string } | null;
  speedWarned: boolean;
}

/** @returns a fresh state */
export const newExaminerState = (): ExaminerState => ({ say: null, shownAt: new Map(), offS: 0,
  isLost: false, lastIndex: 0, stepAt: 0, reminded: new Set(), reminder: null,
  speedWarned: false });

/** @returns the distance from a place to a polyline, m */
export function distToPath(path: [number, number][], x: number, y: number): number {
  let best = Infinity;
  for (let i = 0; i + 1 < path.length; i++) {
    const startX = path[i][0], startY = path[i][1];
    const deltaX = path[i + 1][0] - startX, deltaY = path[i + 1][1] - startY;
    const lenSq = deltaX ** 2 + deltaY ** 2;
    const along = lenSq > 0 ? Math.max(0, Math.min(1,
      ((x - startX) * deltaX + (y - startY) * deltaY) / lenSq)) : 0;
    best = Math.min(best, Math.hypot(x - startX - along * deltaX, y - startY - along * deltaY));
  }
  return best;
}

/**
 * Is the car lost: away from the way of the step in hand for long enough.
 * @param state the state (changed)
 * @param route the mission's way
 * @param car the car
 * @param dt the step, s
 */
function updateLost(state: ExaminerState, route: ExaminerRoute, car: SignalCar, dt: number): void {
  if (car.stepIndex !== state.lastIndex) {
    state.lastIndex = car.stepIndex;
    state.stepAt = car.t;
    state.offS = 0;
    state.isLost = false;
  }
  const leg = route.legs[car.stepIndex];
  if (!leg) return;
  const away = distToPath(leg, car.x, car.y);
  if (away > route.offM) state.offS += dt;
  else if (away < route.offM * BACK_SHARE) state.offS = 0;
  if (state.offS >= route.offS) state.isLost = true;
  else if (state.offS === 0) state.isLost = false;
}

/** @returns the reminder that is wanted now (not yet given), or null */
function wantedReminder(state: ExaminerState, route: ExaminerRoute, signals: SignalState,
  car: SignalCar, spell: { over: boolean; isTold: boolean }):
  { text: string; spotId: string } | null {
  if (spell.over && !state.speedWarned) return { text: SPEED_SAY, spotId: 'speed' };
  const spot = remindSpot(signals, route.spots, car);
  // (a turn is reminded only once he has said where it is)
  if (!spot || state.reminded.has(spot.id) || (spot.how === 'near' && !spell.isTold)) return null;
  return { text: SIGNAL_SAY, spotId: spot.id };
}

/**
 * Starts, keeps or drops the reminder.
 * @param state the state (changed)
 * @param want the reminder wanted now
 * @param canStart a reminder may take the box now (no direction is due)
 * @param car the car
 * @param spellOver the car is in a spell over the limit
 */
function updateReminder(state: ExaminerState, want: { text: string; spotId: string } | null,
  canStart: boolean, car: SignalCar, spellOver: boolean): void {
  if (!spellOver) state.speedWarned = false;
  const live = state.reminder;
  if (live && (car.t >= live.until || (live.spotId === 'speed' ? !spellOver
    : car.indicator !== 0))) state.reminder = null;
  if (state.reminder || !want || !canStart) return;
  state.reminder = { text: want.text, until: car.t + REMIND_S, spotId: want.spotId };
  if (want.spotId === 'speed') state.speedWarned = true;
  else state.reminded.add(want.spotId);
}

/**
 * One sim step: what the box says now.
 * @param state the state (changed)
 * @param lines the mission's direction lines
 * @param route the mission's way and signal spots
 * @param signals the signal judge's state
 * @param car the car
 * @param spell { over: in a spell over the limit, dt: the step, s, help: what the step in hand
 * still wants of the car, when it is nearly done (steps.ts) }
 */
export function stepExaminer(state: ExaminerState, lines: ExaminerLine[], route: ExaminerRoute,
  signals: SignalState, car: SignalCar, spell: { over: boolean; dt: number; help?: string | null }):
  void {
  updateLost(state, route, car, spell.dt);
  const pick = examinerPick(lines, car.stepIndex, car.t, car, car.t - state.stepAt);
  if (pick >= 0 && !state.shownAt.has(pick)) state.shownAt.set(pick, car.t);
  const isDue = pick >= 0 && car.t - (state.shownAt.get(pick) as number) < DUE_S;
  if (state.isLost) {
    state.reminder = null;
    state.say = route.lost;
    return;
  }
  updateReminder(state, wantedReminder(state, route, signals, car,
    { over: spell.over, isTold: pick >= 0 && !!lines[pick].at }), !isDue, car, spell.over);
  if (isDue) state.say = lines[pick].say;
  // (a bay nearly parked: which of its conditions is not met yet)
  else if (spell.help) state.say = spell.help;
  else state.say = state.reminder ? state.reminder.text : pick >= 0 ? lines[pick].say : null;
}
