// ui/racerecord.ts - THE RACE REPORT'S NOTEBOOK (?racereport, with ?report=1): what happens to each
// driver in a race, kept as it happens and posted once with the results (ui/reportrace.ts). Per
// driver: touches, spins, leavings of the road, rolls; every roll with where, how fast, how
// sideways and why. Nothing is drawn and nothing is asked of the player. It reads cars, it never
// changes one; no game imports (the damage code calls noteRaceHit), so it can sit under anything.
// Per sim step a driver costs a few comparisons and no allocation; an event (a spin, a roll)
// allocates one small object, and every list is capped.

/** The most rolls kept, and the most spins and road leavings each. */
const MAX_ROLLS = 60, MAX_EVENTS = 150;
// s apart two knocks must be to count as two touches (a scrape along a rail is one)
const TOUCH_GAP_S = 0.5;
// s after a knock in which a roll is put down to it
const KNOCK_WINDOW_S = 1;
// m/s below which a car is not said to spin
const SPIN_MIN_SPEED = 5;
// cosine of the angle between heading and travel: a spin starts below the first, ends above
// the second
const SPIN_START_COS = 0.35, SPIN_END_COS = 0.8;
const GRAVITY = 9.81;

/** What the report says of one driver: fixed for the race, filled in when it is first seen. */
export interface DriverInfo {
  id: number; name: string | null; car: string | null; carName: string | null;
  // rank: the one dealt (from the climb point in the field's kinds), else the skill's; dealt: that
  // climb point (0..2, null when none was dealt); rankSkill: the rank the final skill reads as
  rank: string | null; dealt: number | null; rankSkill: string | null;
  skill: number | null; pace: number | null; cornerGain: number | null;
  levels: object | null;
}

/** One driver's running record. */
export interface DriverRec {
  info: DriverInfo; car: object; touches: number; hitAt: number; hitKind: string | null;
  spins: number; offs: number; rolls: number;
  isRolling: boolean; isSpinning: boolean; isOff: boolean;
}

/** A car as the watch reads it. */
export interface WatchedCar {
  x: number; y: number; vx: number; vy: number; heading: number; _prog?: number;
  _cut?: object | null; t?: { ay?: number }; surface?: { id?: string; hard?: boolean };
}

/** Where and when the watch is: the race clock, the lap's length, and a car's place. */
export interface Scene { now: number; lapLength: number; placeOf: (car: object) => number }

/** One thing that happened: when (s), who, their place then, the lap and share of it. */
export interface RaceEvent { t: number; id: number; place: number; lap: number; frac: number }

/** One roll: the event, where, how fast (m/s), how sideways (g), and why. */
export interface RollEvent extends RaceEvent {
  x: number; y: number; speed: number; g: number; cause: 'corner' | 'hit' | 'loose';
  surface: string | null; hit: string | null;
}

const RECS = new Map<object, DriverRec>();
const ROLLS: RollEvent[] = [];
const SPINS: RaceEvent[] = [];
const OFFS: RaceEvent[] = [];
let raceNow = 0;
let raceNumber = 0;
let isPending = false;

const round = (value: number, places = 100) => Math.round(value * places) / places;

/** Clears the notebook for a new race. */
export function armRaceRecord(): void {
  RECS.clear();
  ROLLS.length = SPINS.length = OFFS.length = 0;
  raceNow = 0;
  raceNumber++;
  isPending = false;
}

/** @returns true when a race has been watched and its record was not yet posted */
export const isRacePending = (): boolean => isPending;

/** Marks the record posted. */
export function markRacePosted(): void {
  isPending = false;
}

/** @returns this race's number in the session (a later post of the same number replaces) */
export const raceSerial = (): number => raceNumber;

/**
 * The record of a driver's car, made on first sight.
 * @param car the car
 * @param describe makes the driver's fixed facts (called once)
 * @returns the record
 */
export function recOf(car: object, describe: () => DriverInfo): DriverRec {
  let rec = RECS.get(car);
  if (!rec) {
    rec = { info: describe(), car, touches: 0, hitAt: -99, hitKind: null, spins: 0, offs: 0,
      rolls: 0, isRolling: false, isSpinning: false, isOff: false };
    RECS.set(car, rec);
  }
  return rec;
}

/**
 * Notes that a car was struck or scraped (damage.ts): a new touch when the last was over
 * TOUCH_GAP_S ago, and what it hit, for the roll's cause. Cars not in the race are not kept.
 * @param car the car
 * @param kind what it hit ('car', a wall's kind, ...) or null
 */
export function noteRaceHit(car: object, kind: string | null): void {
  const rec = RECS.get(car);
  if (!rec) return;
  if (raceNow - rec.hitAt > TOUCH_GAP_S) rec.touches++;
  rec.hitAt = raceNow;
  rec.hitKind = kind;
}

/**
 * Where a car is on the lap, for an event.
 * @param car the car
 * @param scene the watch's scene
 * @param event the event to fill
 * @param driver the driver (0 is you)
 */
function placeEvent(car: WatchedCar, scene: Scene, event: RaceEvent, driver: number): void {
  const prog = car._prog ?? 0, length = scene.lapLength || 1;
  event.t = round(scene.now);
  event.id = driver;
  event.place = scene.placeOf(car);
  event.lap = Math.floor(prog / length) + 1;
  event.frac = round((((prog % length) + length) % length) / length, 1000);
}

/**
 * Why a car rolled: a knock in the last second, loose ground or a kerb, or cornering alone.
 * @param rec the driver
 * @param surface the ground under it
 * @param now the race clock, s
 * @returns the cause
 */
function causeOf(rec: DriverRec, surface: WatchedCar['surface'], now: number): RollEvent['cause'] {
  if (now - rec.hitAt <= KNOCK_WINDOW_S) return 'hit';
  if (surface && (surface.hard === false || surface.id === 'kerb')) return 'loose';
  return 'corner';
}

/**
 * Puts a roll in the notebook.
 * @param rec the driver
 * @param car its car
 * @param scene the watch's scene
 */
function noteRoll(rec: DriverRec, car: WatchedCar, scene: Scene): void {
  rec.rolls++;
  if (ROLLS.length >= MAX_ROLLS) return;
  const event = { cause: causeOf(rec, car.surface, scene.now),
    surface: car.surface?.id ?? null, x: round(car.x, 10), y: round(car.y, 10),
    speed: round(Math.hypot(car.vx, car.vy), 10), g: round(Math.abs(car.t?.ay ?? 0) / GRAVITY),
    hit: scene.now - rec.hitAt <= KNOCK_WINDOW_S ? rec.hitKind : null } as RollEvent;
  placeEvent(car, scene, event, rec.info.id);
  ROLLS.push(event);
}

/**
 * Adds an event to a capped list.
 * @param list the list
 * @param rec the driver
 * @param car its car
 * @param scene the watch's scene
 */
function noteEvent(list: RaceEvent[], rec: DriverRec, car: WatchedCar, scene: Scene): void {
  if (list.length >= MAX_EVENTS) return;
  const event = {} as RaceEvent;
  placeEvent(car, scene, event, rec.info.id);
  list.push(event);
}

/**
 * One sim step of one driver: the edge of a roll, of a spin, of leaving the road. A spin is the
 * car travelling more than about 70 degrees off where it points, above SPIN_MIN_SPEED, until it is
 * within about 37 degrees again; leaving the road is the track-cut rule's own (centre more than
 * half the width and a metre off).
 * @param rec the driver
 * @param car its car
 * @param isRolling it is rolling or lying over (roll.ts rolling)
 * @param scene the watch's scene
 */
export function watchDriver(rec: DriverRec, car: WatchedCar, isRolling: boolean, scene: Scene) {
  raceNow = scene.now;
  isPending = true;
  if (isRolling && !rec.isRolling) noteRoll(rec, car, scene);
  rec.isRolling = isRolling;
  const isOff = !!car._cut;
  if (isOff && !rec.isOff) {
    rec.offs++;
    noteEvent(OFFS, rec, car, scene);
  }
  rec.isOff = isOff;
  if (isRolling) return;
  const speed = Math.hypot(car.vx, car.vy);
  if (speed < SPIN_MIN_SPEED) return;
  const along = (car.vx * Math.cos(car.heading) + car.vy * Math.sin(car.heading)) / speed;
  if (!rec.isSpinning && along < SPIN_START_COS) {
    rec.isSpinning = true;
    rec.spins++;
    noteEvent(SPINS, rec, car, scene);
  } else if (rec.isSpinning && along > SPIN_END_COS) rec.isSpinning = false;
}

/** @returns every driver's record, in the order first seen */
export const raceRecs = (): IterableIterator<DriverRec> => RECS.values();

/** @returns the rolls, the spins and the road leavings kept (the lists themselves) */
export const raceEvents = () => ({ rolls: ROLLS, spins: SPINS, offs: OFFS });
