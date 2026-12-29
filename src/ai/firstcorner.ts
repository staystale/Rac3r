// ai/firstcorner.ts - ?firstcorner: the first corner of a circuit race, driven with care. Two
// values per driver, both by its place on the career climb (story/careerramp.ts): AWARENESS (looks
// further and reacts sooner, the clear side is chosen early) rises with rank; BACKING OFF (a gap
// kept, room beside, no dive, no push, a little less pace into the corner) is a hump: none for a
// rookie, most for a semi-pro, almost none for an expert, who still takes a gap that fits. The
// pack scales both (a clear road asks little), the drivers differ a little from each other so no
// queue forms, and it ends for good once the second real corner is behind. Tyre grip not warm
// yet is the other part (tyrecare.ts), apart from this.
import { FIX } from '../core/fixes.ts';
import { debugValue } from '../core/debug.ts';
import { tyreGrip } from '../vehicle.ts';
import type { Drv } from './driverCtx.ts';
import type { AiCar, SpeedProfile, Traits } from './types.ts';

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
// a corner counts when the plan at its apex is under this share of the lap's quick plan speeds
// (the 90th percentile): a kink taken flat does not; corners this close are one (a chicane)
const REAL_SHARE = 0.8, JOIN_M = 60;
// m past the last point of a corner the care goes on, and the care's own end in m from the grid
const EXIT_M = 20, LONGEST_M = 700;
// the care left through the second corner after an accident was seen
const AFTER_ACCIDENT = 0.5;
// a car that slides this far across its own way (rad) at speed, or stands this slow (m/s) after
// the start, is an accident to the drivers who see it (m)
const SLID_RAD = 1.0, SLID_MIN_V = 4, STOPPED_V = 2, ACCIDENT_SEE_M = 90, ACCIDENT_AFTER_S = 1.5;
// the most of the corner pace a driver gives with full backing off (tools' dial FC_CUT; 0 is the
// behaviour alone), and how much less a gap-seeking driver (aggression) gives
const PACE_CUT = 0.025;

// the grip factor of a tyre at the start of its working window (vehicle.ts tyreGrip): a warm tyre
// is at or over it, so a warm car is allowed nothing
const WARM_GRIP = 0.97;

/** The tyres' heat as the physics keeps it, on a car the driver reads. */
interface HeatCar { tyreT?: number[]; spec: Parameters<typeof tyreGrip>[1] }

/**
 * The speed share a careful driver keeps for the grip its tyres have now, from their heat: the
 * square root of the grip over a warm tyre's (corner speed goes with it); 1 with warm tyres.
 * @param car the car
 * @param share how far this driver plans for it, 0..1 (its awareness)
 * @returns the factor, at most 1
 */
function coldFactor(car: AiCar, share: number): number {
  const heat = car as unknown as HeatCar;
  if (!heat.tyreT || !(share > 0)) return 1;
  const mean = heat.tyreT.reduce((sum, temp) => sum + tyreGrip(temp, heat.spec), 0)
    / heat.tyreT.length;
  const full = Math.sqrt(Math.min(1, mean / WARM_GRIP));
  return 1 - share * (1 - full) * ((debugValue('FC_COLD') as number | undefined) ?? 1);
}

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

/** What a driver does with its care this think. */
export interface Care { back: number; aware: number; cold: number }
const NONE: Care = { back: 0, aware: 0, cold: 1 };

/** The pace share cut at full backing off (tools may set the dial FC_CUT). */
export const paceCut = (): number => (debugValue('FC_CUT') as number | undefined) ?? PACE_CUT;

const quickSpeeds = new WeakMap<SpeedProfile, number>();

/**
 * The speed the plan is quick at: its 90th percentile over the lap.
 * @param prof the plan
 * @returns m/s
 */
function quickSpeed(prof: SpeedProfile): number {
  let quick = quickSpeeds.get(prof);
  if (quick === undefined) {
    quick = Array.from(prof).sort((first, second) => first - second)[Math.floor(prof.length * 0.9)];
    quickSpeeds.set(prof, quick);
  }
  return quick;
}

/** Where the opening's real corners end, m from the grid. */
interface Window { oneEnd: number; twoEnd: number }

/**
 * The real corners ahead of the grid place and where the first two end (a chicane is one).
 * @param drv the driver
 * @param prof its speed plan
 * @param gridIndex the path index it starts from
 * @returns the window
 */
function windowOf(drv: Drv, prof: SpeedProfile, gridIndex: number): Window {
  const { line } = drv, size = line.n, spacing = line.sp, quick = quickSpeed(prof);
  const ahead = (index: number) => ((index - gridIndex + size) % size) * spacing;
  const runs: { begin: number; finish: number }[] = [];
  line.corners.forEach((corner, cornerId) => {
    if (prof[corner.apex] >= REAL_SHARE * quick) return;
    let start = corner.start, end = corner.start;
    while (line.cid[(start - 1 + size) % size] === cornerId) start = (start - 1 + size) % size;
    while (line.cid[(end + 1) % size] === cornerId) end = (end + 1) % size;
    const begin = ahead(start), finish = ahead(end);
    runs.push({ begin: finish < begin ? 0 : begin, finish });
  });
  runs.sort((left, right) => left.begin - right.begin);
  const groups: { begin: number; finish: number }[] = [];
  for (const run of runs) {
    const last = groups[groups.length - 1];
    if (last && run.begin - last.finish < JOIN_M) last.finish = Math.max(last.finish, run.finish);
    else groups.push({ ...run });
  }
  const oneEnd = groups.length ? groups[0].finish + EXIT_M : 150;
  return { oneEnd, twoEnd: groups.length > 1 ? groups[1].finish + EXIT_M : oneEnd + 150 };
}

/**
 * Cars round me, counted as the pack: close ahead, beside and behind.
 * @param car my car
 * @param others the other cars
 * @returns 0..1
 */
function packOf(car: AiCar, others: AiCar[]): number {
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
 * The share of the care left: full to corner 1's exit, then half through corner 2 only after an
 * accident was seen, then none for good.
 * @param drv the driver (its state keeps the window and the accident read)
 * @param car my car
 * @param others the other cars
 * @returns 1, the half, or 0 when the care has ended
 */
function shareOf(drv: Drv, car: AiCar, others: AiCar[]): number {
  const { state, line } = drv, win = state.fcWin!;
  const travelled = ((state.i! - state.fcFirst! + line.n) % line.n) * line.sp;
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
 * @param prof my speed plan
 * @param dt the step, s
 * @returns the care (none when it has ended for good)
 */
export function careStep(drv: Drv, car: AiCar, others: AiCar[], prof: SpeedProfile,
  dt: number): Care {
  const { state, traits } = drv;
  if (state.fcDone || (!traits.careAware && !traits.careBack)) return NONE;
  if (state.i === null || state.path !== drv.main) return NONE;
  state.fcFirst ??= state.i;
  state.fcWin ??= windowOf(drv, prof, state.fcFirst);
  const share = shareOf(drv, car, others);
  if (share === 0) {
    state.fcDone = true;
    state.fcBack = 0;
    state.fcAware = 0;
    return NONE;
  }
  const pack = (state.fcPack ?? 0) + (packOf(car, others) - (state.fcPack ?? 0))
    * Math.min(1, dt / PACK_SMOOTH_S);
  state.fcPack = pack;
  // (each driver its own: the same place and the same pack still lift a little differently)
  const own = 0.8 + 0.4 * (((traits.seed * 2654435761) >>> 0) % 1000) / 1000;
  const scale = share * own * (CLEAR_SHARE + (1 - CLEAR_SHARE) * pack);
  // (a driver that seeks gaps backs off less, a clean one more: its aggression as it is)
  const back = (traits.careBack ?? 0) * scale * Math.max(0.5, 1.25 - 0.5 * traits.aggression);
  const aware = (traits.careAware ?? 0) * share * own * (0.5 + 0.5 * pack);
  state.fcBack = back;
  state.fcAware = aware;
  return { back, aware, cold: coldFactor(car, (traits.careAware ?? 0) * share) };
}

/** The backing off a driver does now, 0 when off or ended (read by the traffic and racecraft). */
export const backOf = (state: { fcBack?: number }): number => state.fcBack ?? 0;

/** The awareness a driver has now, 0 when off or ended. */
export const awareOf = (state: { fcAware?: number }): number => state.fcAware ?? 0;

/**
 * The push of a battle, held back while backing off.
 * @param back the backing off now, 0..1
 * @param push the push the battle gives
 * @returns the push
 */
export const carePush = (back: number, push: number): number => (back > 0
  ? 1 + (push - 1) * Math.max(0, 1 - 2 * back) : push);

/**
 * The care this think with the switch on, else none.
 * @param drv the driver
 * @param car my car
 * @param others the other cars
 * @param prof my speed plan
 * @param dt the step, s
 * @returns the care, or null with the switch off
 */
export const openingCare = (drv: Drv, car: AiCar, others: AiCar[], prof: SpeedProfile,
  dt: number): Care | null => (FIX.firstcorner ? careStep(drv, car, others, prof, dt) : null);

/**
 * The speed share the care gives up: the corner pace cut and the cold tyres' allowance.
 * @param care this think's care, or null with the switch off
 * @returns the factor on the target speed, 1 when none
 */
export const careSpeed = (care: Care | null): number => (care && care.back > 0
  ? (1 - paceCut() * care.back) * care.cold : care ? care.cold : 1);
