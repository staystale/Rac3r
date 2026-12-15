// ai/standing.ts - PARKED VEHICLES, one module (?parkedsys; docs/specs/parked-vehicles.md): every
// car the game stops and later lets go - the Test Centre's bay cars, a breakdown, a fuel stop, a
// waiting police car, an AI parked in a bay - goes through here. One flag says the fact:
// car.engineOff. Exhaust, backfires, the engine's voice, the throttle and the headlights read it.
// States: parked (engine off, held) > starting (engine on, still held, START_S) > driving
// (released: its owner drives it). A car is parked by its owner and wakes only by the trigger its
// own rule names (data, below); a bump is never one: it shoves the body and nothing else.
import type { DriveInput } from './types.ts';
import { noteEngineStart, type StartingCar } from '../enginestart.ts';

/** When a parked car wakes: after s parked, on an event, or when an AI asks. */
export type Wake = { timer: number } | { event: 'crime' } | { request: true } | { none: true };
/** What may wake a car: the event's name, or a request. */
export type Trigger = { event: 'crime' } | { request: true };
/** Where a standing car is. */
export type StandState = 'parked' | 'starting' | 'driving';

/** What this module reads and writes of a car (any Car, an AI's, a traffic car). */
export interface Standable { engineOff?: boolean; x?: number; y?: number; spec?: { id: string } }
/** A real car's hold: its slope force (N, world/wear.ts) and its mass. */
export interface Held { slopeLong?: number; spec: { mass: number } }

/** One standing car's record. */
interface Standing { state: StandState; wake: Wake; owner: string; timeS: number; startS: number }

// s the engine takes to start before the car is let go (the owner's "~1 s" for police)
export const START_S = 1;
/** The controls of a parked car: the handbrake on, nothing else. */
const HAND_INPUT: DriveInput = { steer: 0, throttle: 0, brake: 0, handbrake: 1, reverse: 0 };
/** The same on a slope: the brake too (it brake-lights nothing: a parked car shows none). */
const SLOPE_INPUT: DriveInput = { ...HAND_INPUT, brake: 1 };
// the share of its weight a slope pulls a car down at which the brake joins the handbrake
// (MEASURED, tools/scratch/_parkedcreep.mjs, 60 s: handbrake alone holds to 6 %, creeps 3-8 m at
// 7-9 %; with the brake 2-3 m; on the flat a hit's shove is the same with the handbrake alone)
const SLOPE_SHARE = 0.05, GRAVITY_MS2 = 9.81;

const RECORDS = new WeakMap<object, Standing>();

/**
 * The controls that hold a parked car: the handbrake, and the brake too on a slope.
 * @param car the car
 * @returns the controls (shared: not to be changed)
 */
export function standingInput(car: Held): DriveInput {
  const pull = Math.abs(car.slopeLong ?? 0);
  return pull > SLOPE_SHARE * car.spec.mass * GRAVITY_MS2 ? SLOPE_INPUT : HAND_INPUT;
}

/**
 * Parks a car: engine off, held. It wakes only by its rule.
 * @param car the car
 * @param wake its wake rule
 * @param owner the system that parked it (who may release it)
 * @param startS s its engine takes to start (default START_S)
 */
export function parkCar(car: Standable, wake: Wake, owner: string, startS = START_S): void {
  car.engineOff = true;
  RECORDS.set(car, { state: 'parked', wake, owner, timeS: 0, startS });
}

/**
 * Whether a car is parked or starting (held by this module).
 * @param car the car
 * @returns true when it is
 */
export const isStanding = (car: Standable): boolean => RECORDS.has(car);

/**
 * Where a car is: parked, starting, or driving (not held).
 * @param car the car
 * @returns the state
 */
export const standingState = (car: Standable): StandState => RECORDS.get(car)?.state ?? 'driving';

/**
 * The system that parked a car.
 * @param car the car
 * @returns its name, or null
 */
export const standingOwner = (car: Standable): string | null => RECORDS.get(car)?.owner ?? null;

/**
 * Wakes a parked car if the trigger is the one its rule names: it starts (engine on, still
 * held). Anything else - a bump included - does nothing.
 * @param car the car
 * @param trigger what happened
 * @returns true when it started
 */
export function wakeCar(car: Standable, trigger: Trigger): boolean {
  const rec = RECORDS.get(car);
  if (!rec || rec.state !== 'parked') return false;
  const wake = rec.wake;
  const matches = ('event' in trigger && 'event' in wake && wake.event === trigger.event)
    || ('request' in trigger && 'request' in wake);
  if (!matches) return false;
  startCar(car, rec);
  return true;
}

/**
 * Turns an engine on; one that was off has just started (enginestart.ts tells the sound).
 * @param car the car
 */
function startEngine(car: Standable): void {
  const wasOff = car.engineOff === true;
  car.engineOff = false;
  if (wasOff && car.spec) noteEngineStart(car as StartingCar);
}

/**
 * The engine starts: on, the car still held for its start time.
 * @param car the car
 * @param rec its record
 */
function startCar(car: Standable, rec: Standing): void {
  startEngine(car);
  rec.state = 'starting';
  rec.timeS = 0;
}

/**
 * One step of a standing car's clock (sim time): a timer rule wakes it when its time is up and
 * the gate is open; a starting car is let go after its start time.
 * @param car the car
 * @param dt the step, s
 * @param gate false holds a timer wake (the owner's "not yet": a lane not clear)
 * @returns the state after the step
 */
export function tickStanding(car: Standable, dt: number, gate = true): StandState {
  const rec = RECORDS.get(car);
  if (!rec) return 'driving';
  rec.timeS += dt;
  if (rec.state === 'parked' && 'timer' in rec.wake && rec.timeS >= rec.wake.timer && gate)
    startCar(car, rec);
  else if (rec.state === 'starting' && rec.timeS >= rec.startS) {
    rec.state = 'driving';
    RECORDS.delete(car);
  }
  return rec.state;
}

/**
 * Lets a car go at once (its owner gives it up: engine on, not held).
 * @param car the car
 */
export function releaseCar(car: Standable): void {
  startEngine(car);
  RECORDS.delete(car);
}

/**
 * Marks a driverless or wrecked car: engine off for good, held by nobody.
 * @param car the car
 */
export function markDead(car: Standable): void {
  car.engineOff = true;
}
