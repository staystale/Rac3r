// ai/firstcorner.ts - ?firstcorner: the first corner of a circuit race, driven with care. Two
// values per driver, both by its place on the career climb (story/careerramp.ts): AWARENESS (looks
// further and reacts sooner, the clear side is chosen early) rises with rank; BACKING OFF (a gap
// kept, room beside, no dive, no push) is a hump: none for a
// rookie, most for a semi-pro, almost none for an expert, who still takes a gap that fits. The
// pack scales both (a clear road asks little), the drivers differ a little from each other so no
// queue forms, and it ends for good once the second real corner is behind. No pace is given up:
// MEASURED, a 2.5 % cut into the corner cost 0.2 s and bought nothing the behaviour did not.
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import type { SeenCar } from './gapPick.ts';
import { nearestIdx } from './line.ts';
import type { Drv } from './driverCtx.ts';
import type { AiCar, Traits } from './types.ts';

// the dials' place on the climb (story/ranks.ts RIVAL_RANKS: AMATEUR 0.72, SEMI-PRO 0.85, PRO 1,
// VETERAN 1.45, EXPERT 1.85) and the value there, straight between: awareness rises to the top,
// backing off is a hump with its top at the semi-pros' end
const AWARE_BY_ALONG: [number, number][] = [[0, 0], [0.72, 0], [0.8, 0.2], [0.9, 0.6], [1, 0.8],
  [1.45, 0.95], [1.85, 1], [2, 1]];
const BACK_BY_ALONG: [number, number][] = [[0, 0], [0.72, 0], [0.8, 0.3], [0.9, 1], [1, 0.8],
  [1.45, 0.35], [1.85, 0.1], [2, 0.1]];
// the share of the care a clear road keeps (the first corner is a corner on its own), and the most
// the pack adds; cars counted as the pack: ahead up to PACK_AHEAD_M, behind PACK_BEHIND_M, across
// PACK_ACROSS_M, and the count that is a full pack; s the pack's reading is smoothed over
const CLEAR_SHARE = 0.2, PACK_FULL = 3, PACK_SMOOTH_S = 0.6;
const PACK_AHEAD_M = 22, PACK_BEHIND_M = 12, PACK_ACROSS_M = 7;
// a corner counts when its tightest radius is under REAL_RADIUS_M and the road turns at least
// MIN_TURN_RAD along it: a sweeper or a kink taken flat does not (the plan caps at 95 m/s, so a
// speed test calls every sweeper real); corners this close are one (a chicane)
const REAL_RADIUS_M = 150, JOIN_M = 60, MIN_TURN_RAD = 0.6;
// m past the last point of a corner the care goes on, and the care's own end in m from the grid
const EXIT_M = 20, LONGEST_M = 700;
// the care left through the second corner after an accident was seen
const AFTER_ACCIDENT = 0.5;
// a car that slides this far across its own way (rad) at speed, or stands this slow (m/s) after
// the start, is an accident to the drivers who see it (m)
const SLID_RAD = 1.0, SLID_MIN_V = 4, STOPPED_V = 2, ACCIDENT_SEE_M = 90, ACCIDENT_AFTER_S = 1.5;
const lerpTable = (table: [number, number][], along: number): number => {
  for (let i = 1; i < table.length; i++) {
    if (along <= table[i][0]) {
      const [from, low] = table[i - 1], [upto, high] = table[i];
      return low + (high - low) * (along - from) / (upto - from);
    }
  }
  return table[table.length - 1][1];
};

/**
 * The traits a place on the climb gives: awareness and backing off.
 * @param along the dials' place on the climb
 * @returns the traits to add (none with the switch off, or off the climb)
 */
export function careTraits(along: number | undefined): Partial<Traits> {
  if (!FIX.firstcorner || along === undefined) return {};
  const round = (value: number) => Math.round(value * 100) / 100;
  return { careAware: round(lerpTable(AWARE_BY_ALONG, along)),
    careBack: round(lerpTable(BACK_BY_ALONG, along)) };
}

// TRIAL (tools: globalThis.__FCDIAL has the letter): Q the care's own settings off
const trial = (letter: string): boolean => String(debugValue('FCDIAL') ?? '').includes(letter);

/** What a driver does with its care this think. */
export interface Care { back: number; aware: number }
const NONE: Care = { back: 0, aware: 0 };

/** Where the opening's real corners end, m from the grid. */
interface Window { oneEnd: number; twoEnd: number; threeEnd: number }

/**
 * How far the road turns along a run of the line, rad (every step's turn counted).
 * @param line the racing line
 * @param start the first path index
 * @param end the last path index
 * @returns rad, 0 or more
 */
function turnOf(line: Drv['line'], start: number, end: number): number {
  const size = line.n;
  let turn = 0;
  for (let cursor = start; cursor !== end; cursor = (cursor + 1) % size) {
    const delta = line.pts[(cursor + 1) % size].h - line.pts[cursor].h;
    turn += Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)));
  }
  return turn;
}

/**
 * The real corners ahead of the grid place and where the first two end (a chicane is one).
 * @param drv the driver
 * @param gridIndex the path index it starts from
 * @returns the window
 */
export function windowOf(drv: Drv, gridIndex: number): Window {
  const { line } = drv, size = line.n, spacing = line.sp;
  const ahead = (index: number) => ((index - gridIndex + size) % size) * spacing;
  const runs: { begin: number; finish: number; turn: number }[] = [];
  line.corners.forEach((corner, cornerId) => {
    if (line.pts[corner.apex].R >= REAL_RADIUS_M) return;
    let start = corner.start, end = corner.start;
    while (line.cid[(start - 1 + size) % size] === cornerId) start = (start - 1 + size) % size;
    while (line.cid[(end + 1) % size] === cornerId) end = (end + 1) % size;
    const begin = ahead(start), finish = ahead(end);
    // (a corner the grid slot stands in, at the back of a long grid, is not the first one ahead)
    if (finish >= begin) runs.push({ begin, finish, turn: turnOf(line, start, end) });
  });
  runs.sort((left, right) => left.begin - right.begin);
  const groups: { begin: number; finish: number; turn: number }[] = [];
  for (const run of runs) {
    const last = groups[groups.length - 1];
    if (last && run.begin - last.finish < JOIN_M) {
      last.finish = Math.max(last.finish, run.finish);
      last.turn += run.turn;
    } else groups.push({ ...run });
  }
  groups.splice(0, groups.length, ...groups.filter((group) => group.turn >= MIN_TURN_RAD));
  const oneEnd = groups.length ? groups[0].finish + EXIT_M : 150;
  const twoEnd = groups.length > 1 ? groups[1].finish + EXIT_M : oneEnd + 150;
  return { oneEnd, twoEnd, threeEnd: groups.length > 2 ? groups[2].finish + EXIT_M : twoEnd + 150 };
}

/**
 * Cars round me, counted as the pack: close ahead, beside and behind.
 * @param car my car
 * @param others the other cars
 * @returns 0..1
 */
export function packOf(car: AiCar, others: AiCar[]): number {
  const cosH = Math.cos(car.heading), sinH = Math.sin(car.heading);
  let count = 0;
  for (const other of others) {
    const dx = other.x - car.x, dy = other.y - car.y;
    const fwd = dx * cosH + dy * sinH, across = -dx * sinH + dy * cosH;
    if (fwd > -PACK_BEHIND_M && fwd < PACK_AHEAD_M && Math.abs(across) < PACK_ACROSS_M) count++;
  }
  return Math.min(1, count / PACK_FULL);
}

/**
 * Whether a car is an accident to look at: sliding across its own way, or standing after the start.
 * @param other the car
 * @param mine my car
 * @param sinceGo s since I got away
 * @returns true when it is
 */
function isAccident(other: AiCar, mine: AiCar, sinceGo: number): boolean {
  if (Math.hypot(other.x - mine.x, other.y - mine.y) > ACCIDENT_SEE_M) return false;
  const speed = Math.hypot(other.vx, other.vy);
  if (speed < STOPPED_V) return sinceGo > ACCIDENT_AFTER_S;
  if (speed < SLID_MIN_V) return false;
  const across = Math.atan2(other.vy, other.vx) - other.heading;
  return Math.abs(Math.atan2(Math.sin(across), Math.cos(across))) > SLID_RAD;
}

/**
 * How far the driver has come from its grid place, m.
 * @param drv the driver (its state keeps the first path index)
 * @returns m
 */
const travelledOf = (drv: Drv): number => ((drv.state.i! - drv.state.fcFirst! + drv.line.n)
  % drv.line.n) * drv.line.sp;

/**
 * Where the opening ends for every driver alike: the exit of corner 2 counted from the pole slot
 * (the place the opening studies count it from), not from each car's own grid place.
 * @param drv the driver (its state keeps the answer)
 * @returns the pole slot's path index and the metres from it to corner 2's exit
 */
export function openingFromPole(drv: Drv): { start: number; exit: number } {
  const { state, level, line } = drv;
  if (!state.qOpen) {
    const start = nearestIdx(line.pts, level.spawn.x, level.spawn.y);
    state.qOpen = { start, exit: Math.min(windowOf(drv, start).twoEnd, LONGEST_M) };
  }
  return state.qOpen;
}

/**
 * Whether the opening is still on: from the grid to the exit of corner 2 (once, for good). Sets
 * the window and the flag the gap test and the quick line read.
 * @param drv the driver (its state keeps the first path index, the window and the flags)
 * @returns true until corner 2's exit is behind
 */
export function openingWindow(drv: Drv): boolean {
  const { state } = drv;
  if (state.fcEnd || state.i === null || state.path !== drv.main) return !state.fcEnd;
  state.fcFirst ??= state.i;
  state.fcWin ??= windowOf(drv, state.fcFirst);
  const travelled = travelledOf(drv);
  state.fcGap = travelled < state.fcWin.twoEnd && travelled <= LONGEST_M;
  if (!state.fcGap) state.fcEnd = true;
  return state.fcGap;
}

/**
 * The share of the care left: full to corner 1's exit, then half through corner 2 only after an
 * accident was seen, then none for good.
 * @param drv the driver (its state keeps the window and the accident read)
 * @param car my car
 * @param others the other cars
 * @returns 1, the half, or 0 when the care has ended
 */
function shareOf(drv: Drv, car: AiCar, others: AiCar[]): number {
  const { state } = drv, win = state.fcWin!;
  const travelled = travelledOf(drv);
  const sinceGo = state.goT == null ? 0 : state.t - state.goT;
  if (travelled < win.oneEnd && others.some((other) => isAccident(other, car, sinceGo))) {
    state.fcSawAccident = true;
  }
  if (travelled >= win.twoEnd || travelled > LONGEST_M) return 0;
  if (travelled < win.oneEnd) return 1;
  return state.fcSawAccident ? AFTER_ACCIDENT : 0;
}

/**
 * The care this think: what the driver does with its awareness and its backing off now.
 * @param drv the driver (traits careAware / careBack; its state keeps the opening's reading)
 * @param car my car
 * @param others the other cars
 * @param dt the step, s
 * @returns the care (none when it has ended for good)
 */
export function careStep(drv: Drv, car: AiCar, others: AiCar[], dt: number): Care {
  const { state, traits } = drv;
  if (state.fcEnd || (!traits.careAware && !traits.careBack)) return NONE;
  if (state.i === null || state.path !== drv.main) return NONE;
  // (the gap test of an attack runs through corner 2's exit, the care only as far as its window)
  openingWindow(drv);
  const share = state.fcDone ? 0 : shareOf(drv, car, others);
  if (share === 0 || trial('Q')) {
    if (share === 0) state.fcDone = true;
    state.fcBack = 0;
    state.fcAware = 0;
    return NONE;
  }
  const pack = (state.fcPack ?? 0) + (packOf(car, others) - (state.fcPack ?? 0))
    * Math.min(1, dt / PACK_SMOOTH_S);
  state.fcPack = pack;
  // (each driver its own: the same place and the same pack still lift a little differently)
  const own = ownOf(traits);
  const scale = share * own * (CLEAR_SHARE + (1 - CLEAR_SHARE) * pack);
  // (a driver that seeks gaps backs off less, a clean one more: its aggression as it is)
  const back = (traits.careBack ?? 0) * scale * Math.max(0.5, 1.25 - 0.5 * traits.aggression);
  const aware = (traits.careAware ?? 0) * share * own * (0.5 + 0.5 * pack);
  state.fcBack = back;
  state.fcAware = aware;
  return { back, aware };
}

/** The state fields the backing off reads. */
type BackState = { fcBack?: number; ocBack?: number };

/**
 * A driver's own factor, 0.8 to 1.2 (the same place and pack still make drivers lift a little
 * differently, so no queue moves as one).
 * @param traits the driver's traits (seed)
 * @returns the factor
 */
export const ownOf = (traits: { seed: number }): number => 0.8 + 0.4
  * (((traits.seed * 2654435761) >>> 0) % 1000) / 1000;

/** The backing off a driver does now, 0 when off or ended (read by the traffic and racecraft);
 * ?opencare's own care counts too (ai/openCare.ts). */
export const backOf = (state: BackState): number => Math.max(
  state.fcBack ?? 0, state.ocBack ?? 0);

/** The first corner care's own backing off: what stops a dive (?opencare gaps the lane instead). */
export const diveBackOf = (state: { fcBack?: number }): number => state.fcBack ?? 0;

/** The awareness a driver has now, 0 when off or ended. */
export const awareOf = (state: { fcAware?: number; ocAware?: number }): number => Math.max(
  state.fcAware ?? 0, state.ocAware ?? 0);

// at full backing off: m more room beside, m more room across that counts a car as in my way, the
// share more gap kept behind a car; at full awareness the share more of the way ahead that is read
const CARE_SIDE_M = 0.5, CARE_CLEAR_M = 0.4, CARE_GAP = 0.5, CARE_LOOK = 0.4;

/**
 * The room beside more than usual: the start's extra room kept while backing off, and more.
 * @param state the driver's state
 * @param startK the start phase left, 0..1
 * @param startGap the start's extra room, m
 * @returns m
 */
export const careSide = (state: BackState, startK: number, startGap: number): number =>
  startGap * (Math.max(startK, backOf(state)) - startK) + CARE_SIDE_M * backOf(state);

/** The room across, m, that counts a car as in my way, more while backing off. */
export const careClear = (state: BackState): number => CARE_CLEAR_M * backOf(state);

/** The factor on the gap kept behind a car, more than 1 while backing off. */
export const careGap = (state: BackState): number => 1 + CARE_GAP * backOf(state);

/** The factor on how far ahead a driver reads the cars, more than 1 when aware. */
export const careLook = (state: { fcAware?: number; ocAware?: number }): number => 1
  + CARE_LOOK * awareOf(state);

// THE GAP TEST OF AN ATTACK: the margin kept beside a car it passes, m, for the best driver and the
// weakest (an expert takes a tight gap, a weak one wants room), the s ahead a car moving over is
// counted where it will be, and how close in m a car's place matches the car attacked
const GAP_MARGIN_BEST = 0.25, GAP_MARGIN_WEAK = 1.5, MOVE_OVER_S = 0.7, SAME_CAR_M = 0.6;

/** Whether the gap test is on: ?gaptest, before corner 2's exit (with or without the care). */
export const gapTestOn = (state: { fcGap?: boolean; ocOn?: boolean }): boolean => (
  FIX.gaptest && !!state.fcGap) || (FIX.opencare && FIX.firstcorner && !!state.ocOn);

/**
 * Whether the lane an attack would take is free: no car seen in it from a car length behind me to
 * just past the car attacked, counting a car moving over into it where it will be. The car
 * attacked is not a car in the way.
 * @param drv the driver (its skill sets the margin)
 * @param car my car
 * @param seen the cars seen (what the driver reads already, none: free)
 * @param lead the car attacked (m ahead, m off my path)
 * @param lane the lane's place, m off my path
 * @returns true when it is free
 */
export function laneFree(drv: Drv, car: AiCar, seen: SeenCar[] | undefined,
  lead: { f: number; oc: number }, lane: number): boolean {
  if (!seen) return true;
  const skill = Math.max(0, Math.min(1, drv.traits.skill));
  const half = car.spec.wid / 2;
  // (?opencare: a dirty driver accepts a smaller gap, a clean one waits for more)
  const style = FIX.opencare ? Math.max(0.5, 1.3 - 0.6 * drv.traits.aggression) : 1;
  const margin = (GAP_MARGIN_WEAK + (GAP_MARGIN_BEST - GAP_MARGIN_WEAK) * skill) * style;
  for (const other of seen) {
    if (Math.abs(other.fwd - lead.f) < SAME_CAR_M && Math.abs(other.lat - lead.oc) < SAME_CAR_M) {
      continue;
    }
    if (other.fwd < -(car.spec.len + other.along) || other.fwd > lead.f + other.along + 2) continue;
    const limit = other.across + half + margin;
    const moved = other.lat + (other.drift ?? 0) * MOVE_OVER_S;
    if (Math.abs(other.lat - lane) < limit || Math.abs(moved - lane) < limit) return false;
  }
  return true;
}

/**
 * The push of a battle, held back while backing off.
 * @param back the backing off now, 0..1
 * @param push the push the battle gives
 * @returns the push
 */
export const carePush = (back: number, push: number): number => (back > 0
  ? 1 + (push - 1) * Math.max(0, 1 - 2 * back) : push);

/**
 * The care this think with the switch on, else none (and the opening's window, see openingWindow).
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @param dt the step, s
 * @returns the care, or null with the switch off
 */
export function openingCare(drv: Drv, car: AiCar, others: AiCar[], dt: number): Care | null {
  // (the window also serves the gap test and the quick line, with or without the care)
  if (FIX.gaptest || drv.quick) openingWindow(drv);
  return FIX.firstcorner ? careStep(drv, car, others, dt) : null;
}
