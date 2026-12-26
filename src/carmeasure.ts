// carmeasure.ts - A CAR'S TOP SPEED AND 0-100, MEASURED by driving it (the garage's figures for a
// car at its upgrade levels; tools/carstats.mjs measures every car with the same steps,
// so the two agree). On race tarmac, warm tyres: flat out for FLAT_OUT_S from rest (the top speed
// and a first 0-100), then the BEST LAUNCH - feathered (throttle 0.9 .. 0.6 until
// FEATHER_UNTIL_MS, then flat out), as the period road tests drove. A generator: it yields every
// STEPS_PER_YIELD steps, so the garage can run it a slice at a time and the menu never stalls.
import { makeCar, step, reset, PHYSICS_STEP_SECONDS } from './vehicle.ts';
import { SURFACES } from './world/surfaces.ts';
import type { Mods, Surface, RosterRow } from './cars.ts';

/** What a run measures: km/h, and s to 100 and to 60 km/h (null: never got there). */
export interface LaunchFigures { topKph: number; zeroTo100: number | null; zeroTo60: number | null;
  // s to 60 MPH, the figure the garage shows when MPH is picked
  zeroTo60Mph: number | null }

// s: the flat-out run (long enough for the slowest road car to top out) and a launch's limit
const FLAT_OUT_S = 60, LAUNCH_S = 30;
// C: the tyres warm, as a road test drives them
const TYRE_WARM_C = 85;
// m/s: 100 km/h; the launch is feathered until this speed
const KPH_100_MS = 27.78, FEATHER_UNTIL_MS = 15;
// m/s: 60 km/h (the figure shown for a car that never reaches 100: a tractor, a bus)
const KPH_60_MS = 16.67;
// m/s: 60 mph (the 0-60 the garage shows when MPH is picked)
const MPH_60_MS = 26.82;
// the throttle caps a launch is tried at
const LAUNCH_CAPS = [0.9, 0.8, 0.7, 0.6];
// steps between yields (5 s of driving)
const STEPS_PER_YIELD = 600;
const KPH_PER_MS = 3.6;
// the ground it is measured on (the world's surface, as the car's step reads it)
const RACE_TARMAC = SURFACES.racetarmac as unknown as Surface;

/** The best times so far, s (null: not got there yet). */
interface BestTimes { to100: number | null; to60: number | null; to60Mph: number | null }

/**
 * Notes a moment of a run: the first (quickest) time at 60 and at 100 km/h.
 * @param best the best times so far (changed in place)
 * @param speedMs the speed now, m/s
 * @param time s since the start
 */
function noteTimes(best: BestTimes, speedMs: number, time: number) {
  if (speedMs >= KPH_60_MS && (best.to60 === null || time < best.to60)) best.to60 = time;
  if (speedMs >= MPH_60_MS && (best.to60Mph === null || time < best.to60Mph)) best.to60Mph = time;
  if (speedMs >= KPH_100_MS && (best.to100 === null || time < best.to100)) best.to100 = time;
}

/**
 * Measures a car's top speed and best 0-100 (and 0-60), a slice at a time.
 * @param carId the roster id
 * @param mods mods over its defaults (its upgrade levels'), if any
 * @param build spec fields its levels set (a rally box - carlevels.ts
 *   rallyBuildSpec), if any
 * @yields every STEPS_PER_YIELD physics steps
 * @returns the figures
 */
export function* measureLaunch(carId: string, mods?: Partial<Mods>,
  build?: Partial<RosterRow> | null): Generator<void, LaunchFigures> {
  const ready = () => {
    const car = makeCar(carId);
    if (mods) Object.assign(car.mods, mods);
    if (build) Object.assign(car.spec, build);
    reset(car, 0, 0, 0);
    car.tyreT = [TYRE_WARM_C, TYRE_WARM_C, TYRE_WARM_C, TYRE_WARM_C];
    return car;
  };
  const best: BestTimes = { to100: null, to60: null, to60Mph: null };
  let steps = 0, topMs = 0;
  const flat = ready();
  for (let time = 0; time < FLAT_OUT_S; time += PHYSICS_STEP_SECONDS) {
    flat.surface = RACE_TARMAC;
    step(flat, { steer: 0, throttle: 1, brake: 0, handbrake: 0 }, PHYSICS_STEP_SECONDS);
    topMs = Math.max(topMs, flat.t.vLong);
    noteTimes(best, flat.t.vLong, time);
    if (++steps % STEPS_PER_YIELD === 0) yield;
  }
  for (const cap of LAUNCH_CAPS) {
    const launch = ready();
    for (let time = 0; time < LAUNCH_S; time += PHYSICS_STEP_SECONDS) {
      launch.surface = RACE_TARMAC;
      step(launch, { steer: 0, throttle: launch.t.vLong < FEATHER_UNTIL_MS ? cap : 1, brake: 0,
        handbrake: 0 }, PHYSICS_STEP_SECONDS);
      noteTimes(best, launch.t.vLong, time);
      if (launch.t.vLong >= KPH_100_MS) break;
      if (++steps % STEPS_PER_YIELD === 0) yield;
    }
  }
  return { topKph: Math.round(topMs * KPH_PER_MS),
    zeroTo100: best.to100 === null ? null : +best.to100.toFixed(1),
    zeroTo60: best.to60 === null ? null : +best.to60.toFixed(1),
    zeroTo60Mph: best.to60Mph === null ? null : +best.to60Mph.toFixed(1) };
}

/**
 * The same measurement in one go (the tools).
 * @param carId the roster id
 * @param mods mods over its defaults, if any
 * @param build spec fields its levels set, if any
 * @returns the figures
 */
export function measureLaunchNow(carId: string, mods?: Partial<Mods>,
  build?: Partial<RosterRow> | null): LaunchFigures {
  const run = measureLaunch(carId, mods, build);
  let next = run.next();
  while (!next.done) next = run.next();
  return next.value;
}
