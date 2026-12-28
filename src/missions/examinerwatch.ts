// missions/examinerwatch.ts - WHAT THE EXAMINER SAYS NOW (?tcexaminer): the mission's direction
// line, or when the car has taken a wrong turn the words that bring it back, or a reminder.
//   - DIRECTIONS keep priority: a line is DUE for DUE_S after it first shows, and nothing else
//     takes the box then; after that it stands, and a reminder may take the box for a while;
//   - A WRONG TURN: the car further than the route's offM from the way of the step in hand for
//     offS seconds is lost: the examiner says to turn round and go back, instead of the
//     direction, until the car is near the way again (no fault: a real examiner redirects);
//   - REMEMBER TO SIGNAL: once per manoeuvre, when a manoeuvre of the route is near and no
//     indicator is on (missions/signals.ts); WATCH YOUR SPEED: once per spell over the limit.
//   - PRAISE (?praise, missions/teachernear.ts): last of all, once nothing is being said; anything
//     else takes the box from it at once, and the direction before it is not said again after it;
//   - ONE AT A TIME: words that take the place of others wait for the clip on air to end
//     (missions/voicehold.ts), and are dropped when they no longer hold by then; a wrong turn, a
//     wheel off the road and the speed cut in at once.
// Run every sim step by the engine; the box shows `say`.
import { examinerPick } from './examiner.ts';
import { remindSpot } from './signals.ts';
import type { SignalCar, SignalState } from './signals.ts';
import { isPraise, newStretch } from './teachernear.ts';
import type { NearLine, Stretch } from './teachernear.ts';
import type { ExaminerLine, ExaminerRoute } from './types.ts';
import { audioRandom } from '../audiorandom.ts';
import { newWordMemory, pickWording } from './wording.ts';
import type { Wordings } from './wording.ts';
import { waitsForClip } from './voicehold.ts';

// s: a line is due this long from when it first shows; a reminder is shown this long
const DUE_S = 2, REMIND_S = 4;
// s: what is half right waits until the line on show has been up this long (the longest direction
// a car can be near its box in is 3.9 s aloud, the ring lap's 4.4); it then stays this long after
// the car has moved on
const NEAR_WAIT_S = 4.5, NEAR_AFTER_S = 2;
// the reminders that cannot wait: the rule fails the run about a second later
const ROAD = 'near-road', URGENT = new Set([ROAD, 'speed']);
// m: back within this share of offM, a lost car is on the way again
const BACK_SHARE = 0.6;
// m: a car this near a direction's place is there: it does not come back after a reminder
const AT_PLACE_M = 6;
export const SIGNAL_SAY: Wordings = ['REMEMBER TO SIGNAL.', 'DO NOT FORGET TO SIGNAL.',
  'SIGNAL, PLEASE.'];
export const SPEED_SAY: Wordings = ['WATCH YOUR SPEED.', 'MIND YOUR SPEED.',
  'A LITTLE SLOWER, PLEASE.'];
// what the teacher and the examiner said, from run to run (a retry hears another wording)
const MEMORY = newWordMemory();

/** What the examiner keeps over a run. */
export interface ExaminerState {
  say: string | null;
  sayAt: number;   // run s the words on show came up
  waiting: { text: string | null; fromS: number } | null;   // the words that wait for the clip
  shownAt: Map<number, number>;   // when each direction line first showed, run s
  offS: number; isLost: boolean; lastIndex: number;
  spent: Set<number>;   // the directions that do not come back: the car was at their place
  reminded: Set<string>;
  stepAt: number;   // run s the step in hand came in hand
  reminder: { text: string; until: number; spotId: string } | null;
  speedWarned: boolean;
  // the wording in use: of each direction line (all run), of the way back while the car is lost,
  // and of each thing a bay still wants (while its step is in hand)
  // ?praise: the clean stretch, and the direction a praise followed (-1: none)
  stretch: Stretch; hushed: number;
  lineWords: Map<number, string>; lostWords: string | null; helpWords: Map<Wordings, string>;
}

/** @returns a fresh state */
export const newExaminerState = (): ExaminerState => ({ say: null, sayAt: 0, waiting: null,
  shownAt: new Map(), spent: new Set(), offS: 0, isLost: false, lastIndex: 0,
  stepAt: 0, reminded: new Set(), reminder: null, speedWarned: false,
  stretch: newStretch(), hushed: -1, lineWords: new Map(), lostWords: null, helpWords: new Map() });

/** @returns the wording in use for a key; the first ask picks it */
function heldWords<Key>(held: Map<Key, string>, key: Key, words: Wordings): string {
  let text = held.get(key);
  if (text === undefined) {
    text = pickWording(words, MEMORY, audioRandom);
    held.set(key, text);
  }
  return text;
}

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
    state.helpWords.clear();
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
  car: SignalCar, spell: { over: boolean; isTold: boolean; near?: NearLine | null }):
  { words: Wordings; spotId: string } | null {
  const { near } = spell;
  const praise = near && isPraise(near.id) ? { words: near.words, spotId: near.id } : null;
  if (near && !praise && !state.reminded.has(near.id)) {
    return { words: near.words, spotId: near.id };
  }
  if (spell.over && !state.speedWarned) return { words: SPEED_SAY, spotId: 'speed' };
  const spot = remindSpot(signals, route.spots, car);
  // (a turn is reminded only once he has said where it is)
  if (!spot || state.reminded.has(spot.id) || (spot.how === 'near' && !spell.isTold)) {
    return praise;
  }
  return { words: SIGNAL_SAY, spotId: spot.id };
}

/** @returns whether a reminder is said to its end, whatever the car's indicator does */
const isSaidOut = (spotId: string): boolean => spotId.startsWith('near-') || isPraise(spotId);

/**
 * Starts, keeps or drops the reminder.
 * @param state the state (changed)
 * @param want the reminder wanted now
 * @param canStart a reminder may take the box now (no direction is due)
 * @param car the car
 * @param spellOver the car is in a spell over the limit
 */
function updateReminder(state: ExaminerState, want: { words: Wordings; spotId: string } | null,
  canStart: boolean, car: SignalCar, spellOver: boolean): void {
  if (!spellOver) state.speedWarned = false;
  const live = state.reminder;
  // (what is half right is said to its end, whatever the car does meanwhile)
  const isDropped = live?.spotId === 'speed' ? !spellOver
    : !!live && !isSaidOut(live.spotId) && car.indicator !== 0;
  if (live && (car.t >= live.until || isDropped)) state.reminder = null;
  // (praise on show is no reason to wait)
  const isTaken = !!state.reminder && !isPraise(state.reminder.spotId);
  if (want && (want.spotId === ROAD || (canStart && !isTaken))) startReminder(state, want, car.t);
}

/** Puts a reminder in hand, and notes that it was given. */
function startReminder(state: ExaminerState, want: { words: Wordings; spotId: string },
  runS: number): void {
  state.reminder = { text: pickWording(want.words, MEMORY, audioRandom),
    until: runS + REMIND_S, spotId: want.spotId };
  if (want.spotId === 'speed') state.speedWarned = true;
  else state.reminded.add(want.spotId);
  if (isPraise(want.spotId)) state.stretch.saidS = runS;
}

/**
 * What the learner has half right, when it may be said: never over a line still being said, but for
 * a wheel off the road. While its own words are up and it still holds, they stay (the direction
 * would come back in its place).
 * @param state the state (changed)
 * @param spell near: what is half right (or goes well) now, or null; the clip on air, the bay
 * @param runS the run's clock, s
 * @returns the line that may start now, or null
 */
function nearDue(state: ExaminerState, spell: WatchSpell, runS: number): NearLine | null {
  const live = state.reminder, near = spell.near ?? null;
  // (praise waits until no clip is on air and a bay wants nothing)
  if (isPraise(near?.id)) {
    const isQuiet = !spell.airS && !spell.help;
    return isQuiet && (state.say === null || runS - state.sayAt >= NEAR_WAIT_S) ? near : null;
  }
  if (near && live?.spotId === near.id) live.until = Math.max(live.until, runS + NEAR_AFTER_S);
  return near && (URGENT.has(near.id) || runS - state.sayAt >= NEAR_WAIT_S) ? near : null;
}

/**
 * Puts the words wanted now in the box, or lets them wait for the clip on air.
 * @param state the state (changed)
 * @param text the words wanted now, or null for none
 * @param runS the run's clock, s
 * @param airS s left of the clip on air
 * @returns whether they are in the box (false: they wait)
 */
function show(state: ExaminerState, text: string | null, runS: number, airS: number): boolean {
  if (text === state.say) {
    state.waiting = null;
    return true;
  }
  if (state.waiting?.text !== text) state.waiting = { text, fromS: runS };
  if (state.say !== null && waitsForClip(airS, runS - state.waiting.fromS)) return false;
  state.waiting = null;
  state.say = text;
  state.sayAt = runS;
  return true;
}

/**
 * A reminder of the examiner's is over: the direction before it comes back, but for one whose
 * place the car has reached (a coaching line on what is half right always gives way to it).
 * @param state the state (changed)
 * @param before the reminder on show before this step, or null
 * @param pick the direction's number, or -1
 * @param place the direction's place, or undefined
 * @param car the car
 */
function endReminder(state: ExaminerState, before: ExaminerState['reminder'], pick: number,
  place: ExaminerLine['at'], car: SignalCar): void {
  if (!before || state.reminder || before.spotId.startsWith('near-') || !place) return;
  if (Math.hypot(car.x - place[0], car.y - place[1]) <= AT_PLACE_M) state.spent.add(pick);
}

/**
 * Praise started: the direction that stood before it has been said, and is not said again when the
 * praise is over, until another direction has come between.
 * @param state the state (changed)
 * @param before the reminder on show before this step, or null
 * @param pick the direction's number, or -1
 */
function noteHush(state: ExaminerState, before: ExaminerState['reminder'], pick: number): void {
  if (isPraise(state.reminder?.spotId) && before !== state.reminder) state.hushed = pick;
  else if (pick !== state.hushed) state.hushed = -1;
}

/** What stepExaminer is told beside the car. */
interface WatchSpell { over: boolean; dt: number; help?: Wordings | null; near?: NearLine | null;
  airS?: number }

/**
 * Chooses between the direction, what a bay still wants and the reminder, and shows it. What waits
 * for the clip on air keeps its whole time on show.
 * @param state the state (changed)
 * @param line the direction's words, or null
 * @param duePick the direction's number while it is due, else -1
 * @param runS the run's clock, s
 * @param spell see stepExaminer
 */
function putWords(state: ExaminerState, line: string | null, duePick: number, runS: number,
  spell: WatchSpell): void {
  const { airS = 0, help } = spell, { reminder } = state, isRoad = reminder?.spotId === ROAD;
  if (duePick >= 0 && !isRoad) {
    if (!show(state, line, runS, airS)) state.shownAt.set(duePick, runS);
  } else if (help && !isRoad) {
    // (a bay nearly parked: which of its conditions is not met yet)
    show(state, heldWords(state.helpWords, help, help), runS, airS);
  } else if (reminder) {
    const isUrgent = URGENT.has(reminder.spotId);
    if (!show(state, reminder.text, runS, isUrgent ? 0 : airS)) reminder.until += spell.dt;
  } else show(state, line, runS, airS);
}

/**
 * One sim step: what the box says now.
 * @param state the state (changed)
 * @param lines the mission's direction lines
 * @param route the mission's way and signal spots
 * @param signals the signal judge's state
 * @param car the car
 * @param spell { over: in a spell over the limit, dt: the step, s, help: what the step in hand
 * still wants of the car, when it is nearly done (steps.ts), near: what the learner has half right
 * (teachernear.ts), airS: s left of the clip on air (0: none) }
 */
export function stepExaminer(state: ExaminerState, lines: ExaminerLine[], route: ExaminerRoute,
  signals: SignalState, car: SignalCar,
  spell: WatchSpell): void {
  updateLost(state, route, car, spell.dt);
  const pick = examinerPick(lines, car.stepIndex, car.t, car, car.t - state.stepAt);
  if (pick >= 0 && !state.shownAt.has(pick)) state.shownAt.set(pick, car.t);
  const isDue = pick >= 0 && car.t - (state.shownAt.get(pick) as number) < DUE_S;
  if (state.isLost) {
    state.reminder = null;
    state.spent.clear();
    state.hushed = -1;
    state.lostWords ??= pickWording(route.lost, MEMORY, audioRandom);
    show(state, state.lostWords, car.t, 0);
    return;
  }
  state.lostWords = null;
  const before = state.reminder, near = nearDue(state, spell, car.t);
  updateReminder(state, wantedReminder(state, route, signals, car,
    { over: spell.over, isTold: pick >= 0 && !!lines[pick].at, near }),
  !isDue, car, spell.over);
  endReminder(state, before, pick, lines[pick]?.at, car);
  noteHush(state, before, pick);
  const line = pick >= 0 && pick !== state.hushed && !state.spent.has(pick)
    ? heldWords(state.lineWords, pick, lines[pick].say) : null;
  // (praise on air gives way at once)
  putWords(state, line, isDue ? pick : -1, car.t,
    isPraise(before?.spotId) ? { ...spell, airS: 0 } : spell);
}
