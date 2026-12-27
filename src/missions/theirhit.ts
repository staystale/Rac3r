// missions/theirhit.ts - whether the other cars made the touches your car just had (?fairtouch;
// physics/touchfrom.ts), read against the road's direction under it; and the hits a mission does
// not count against you.
import { game } from '../game/state.ts';
import { contactHits } from './rolled.ts';
import { LEVEL } from '../world/state.ts';
import { querySubtrack } from '../world/tyrewall.ts';
import { takeTheirTouches, type TouchCalls, type TouchedCar } from '../physics/touchfrom.ts';

// km/h: a car under this was standing still: a hit on it was the other one's doing
const STANDING_KMH = 2;

/** What counting a run's hits reads and moves. */
interface StruckRun {
  /** the run's clock, s */
  t: number;
  /** how fast the car went a step ago, km/h */
  prevKmh: number;
  /** the car's hits seen so far, and those it began with (raised by one let go) */
  hitsSeen: number;
  hits0: number;
  /** hits taken standing still */
  struck: number;
  mission: { lent?: unknown };
}

// each run's touches called so far
const CALLS: WeakMap<object, TouchCalls> = new WeakMap();

/**
 * Whether your car was touched this step, each time by the other car's doing.
 * @param run the mission's run (a new one starts with no touches called)
 * @param now the run's clock, s
 * @returns it was
 */
function wasTheirTouch(run: object, now: number): boolean {
  const car: TouchedCar & { heading: number } = game.car;
  if (!car._touches) return false;
  let calls = CALLS.get(run);
  if (!calls) CALLS.set(run, calls = new Map());
  const track = LEVEL.subtrack,
    seg = track && track.segs[querySubtrack(track, car.x, car.y).seg ?? -1];
  const roadH = seg ? Math.atan2(seg.dy, seg.dx) : car.heading;
  return takeTheirTouches(car, calls, now, roadH);
}

/**
 * A hit on a car that was standing still is the other car's doing: it is not counted against the
 * run (an advisory on the sheet says so). On a race licence lap any contact counts, theirs too.
 * @param active the run
 */
export function noteStruck(active: StruckRun): void {
  // (?fairtouch: a race licence lap lets a touch the other car made go)
  const isTheirs = wasTheirTouch(active, active.t) && !!active.mission.lent,
    hitsNow = contactHits(game.car);
  if (hitsNow <= active.hitsSeen) return;
  if (active.prevKmh < STANDING_KMH && !active.mission.lent) {
    active.struck += hitsNow - active.hitsSeen;
    active.hits0 += hitsNow - active.hitsSeen;
  } else if (isTheirs) active.hits0++;
  active.hitsSeen = hitsNow;
}
