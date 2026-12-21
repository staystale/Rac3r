// game/fuel.ts - FUEL (pit stops step 3; owner 11-22, the plan approved): in a race with pit stops
// every car carries fuel - filled at the start with the race's need and a lap to spare, as far as
// its tank holds; used by the km (more on the throttle), its weight counted (the mods.mass seam);
// a race whose need is more than a tank NEEDS REFUELLING (the PIT STOP menu's REFUEL row, the
// fuel gauge, the AI's fuel stops). Real rates, so only long races or long laps need a stop (owner:
// "real-number rates"). Running dry, the engine fades over the last litres and dies; a reset then
// gives a splash and a time penalty (owner: "a reset gives a splash plus a time penalty").
import { runningBuild, runningClsOf } from '../carclass.ts';
import type { CarLevels } from '../carlevels.ts';
import { LEVEL } from '../world/state.ts';
import { game, shared } from './state.ts';
import type { CarInput } from '../vehicle.ts';

/** A class's tank (L) and its use at race pace (L a real km). */
interface FuelRate { tankL: number; lPerKm: number }

// by the roster's class (EST from public figures): F1 ~110 kg for a 305 km race, all of it in the
// car (no refuelling since 2010); GT3 ~120 L, ~1 L a km at race pace; a Group C / LMP ~90 L,
// ~0.7 L a km. Every other car: a road car's tank and use - it never needs a stop in a game race.
const RATES: Record<string, FuelRate> = {
  single: { tankL: 145, lPerKm: 0.5 },
  gt: { tankL: 120, lPerKm: 1.0 },
  proto: { tankL: 90, lPerKm: 0.7 },
};
const OTHER_RATE: FuelRate = { tankL: 60, lPerKm: 0.12 };
// kg a litre (petrol); the tank share the car's spec mass already holds (its weight with half a
// tank: EST - the fuel's weight counts above or below it)
const KG_PER_L = 0.74, MASS_HOLDS_SHARE = 0.5;
// the use's share that is the throttle's (the rest is there at any throttle: drag, the engine
// turning over); the mean throttle of race pace the class's rate is for (EST), so a lap at race
// pace uses the rate; litres a second at a standstill
const THROTTLE_SHARE = 0.65, RACE_THROTTLE = 0.6, IDLE_L_PER_S = 0.0003;
const RACE_USE = 1 - THROTTLE_SHARE + THROTTLE_SHARE * RACE_THROTTLE;
// L: the engine fades over the last of it, then dies
const DRY_FADE_L = 0.5;
// laps of fuel to spare at the start; the splash a reset gives a dry car (laps' worth) and its
// time penalty, s (the owner's rule; the size chosen here: about a splash-and-dash stop's cost)
const MARGIN_LAPS = 1, SPLASH_LAPS = 1.5, DRY_RESET_PEN_S = 15;
// L a second the pit's rig fills at (EST: a GT / endurance rig ~2-4 L/s)
export const REFUEL_L_PER_S = 3;

/** What fuel reads and writes of a car. */
export interface FuelCar {
  spec: { id: string | number; mass: number };
  mods: { mass: number };
  vx: number; vy: number;
  fuelL?: number; _fuelPen?: number; _prog?: number; _massMod0?: number;
  // the levels it runs at and the race version picked or dealt (game/state.ts GameCar)
  levels?: CarLevels | null; build?: string | null;
}

/** A level as fuel reads it: the share of real length it is built at (venues: 0.5). */
type FuelLevel = { realShare?: number };

/**
 * Whether fuel runs this session: a race with pit stops.
 * @returns on
 */
export const fuelOn = (): boolean => !!shared.pitsOn
  && (shared.raceLaps || 0) > 0 && !LEVEL.endless && !!LEVEL.subtrack;

// (decided 11-23) a race of more laps than this starts with half its fuel
// and the margin lap - always one stop; a shorter one with all of it
const SHORT_RACE_LAPS = 3;

/**
 * Whether this race starts on half its fuel (more than SHORT_RACE_LAPS laps).
 * @returns a long race
 */
const halfStart = (): boolean => (shared.raceLaps || 0) > SHORT_RACE_LAPS;

/**
 * A car's tank and use, by the roster class it runs as: a race version's (a GT3 build is a GT
 * car), else its roster row's.
 * @param car the car
 * @returns the rate
 */
export function rateOf(car: FuelCar): FuelRate {
  const build = runningBuild(String(car.spec.id).split('#')[0], car.levels, car.build);
  return RATES[runningClsOf(String(car.spec.id), build)] || OTHER_RATE;
}

/**
 * Real km of a stretch of the lap in game m (venues are built at half their real length).
 * @param gameM game metres
 * @returns real km
 */
const realKm = (gameM: number) => gameM / ((LEVEL as FuelLevel).realShare || 1) / 1000;

/** A lap's real km. */
const lapKm = () => realKm(LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0);

/**
 * Litres to the finish from where the car is (its race progress), with a lap to spare.
 * @param car the car
 * @returns L
 */
export function litresToEnd(car: FuelCar): number {
  const total = (shared.raceLaps || 0) * (LEVEL.subtrack ? LEVEL.subtrack.totalDist : 0);
  const left = Math.max(0, total - Math.max(0, car._prog || 0));
  return (realKm(left) + MARGIN_LAPS * lapKm()) * rateOf(car).lPerKm;
}

/**
 * Whether this race needs refuelling for a car: its whole distance's fuel more than its tank (or
 * a race over SHORT_RACE_LAPS laps: it starts on half its fuel).
 * @param car the car
 * @returns needs it
 */
export function needsRefuel(car: FuelCar): boolean {
  if (!fuelOn()) return false;
  if (halfStart()) return true;
  const rate = rateOf(car);
  return ((shared.raceLaps || 0) + MARGIN_LAPS) * lapKm() * rate.lPerKm > rate.tankL;
}

/**
 * Fills a car for the race: its need to the finish (a race over SHORT_RACE_LAPS laps:
 * half the race's and the margin lap), as far as its tank holds (off: no fuel).
 * @param car the car
 */
export function fillForRace(car: FuelCar, stopLap?: number): void {
  car._fuelPen = 0;
  if (!fuelOn()) {
    car.fuelL = undefined;
    return;
  }
  const rate = rateOf(car), raceKm = (shared.raceLaps || 0) * lapKm();
  car.fuelL = Math.min(rate.tankL, halfStart()
    ? (raceKm / 2 + MARGIN_LAPS * lapKm()) * rate.lPerKm : litresToEnd(car));
  // (an AI's start fuel to its planned stop lap and the last chance's margin, short
  // of the race by half a lap - its stop still needed - ai/driverPits.ts plannedStopLap)
  if (stopLap != null && needsRefuel(car)) {
    const perLap = lapKm() * rate.lPerKm;
    car.fuelL = Math.min(rate.tankL, (stopLap + LAST_CHANCE_LAPS) * perLap,
      ((shared.raceLaps || 0) - PLAN_SHORT_LAPS) * perLap);
  }
  // (the mass multiplier without the fuel: kept from the first fill, so a restart does not add
  // the fuel's weight twice)
  if (car._massMod0 == null) car._massMod0 = car.mods.mass;
  weighFuel(car);
}

/**
 * The fuel's weight on the car: mods.mass from the spec's (half a tank) to the load now.
 * @param car the car
 */
function weighFuel(car: FuelCar): void {
  if (car.fuelL == null || car._massMod0 == null) return;
  const held = rateOf(car).tankL * MASS_HOLDS_SHARE;
  car.mods.mass = car._massMod0 * (car.spec.mass + (car.fuelL - held) * KG_PER_L) / car.spec.mass;
}

/**
 * One sim step's fuel: the use by the real distance driven (more on the throttle), the weight,
 * and the engine fading as it runs dry - the controls as the fuel lets them be.
 * @param car the car
 * @param inp this step's controls
 * @param dt s
 * @returns the controls
 */
export function fuelStep(car: FuelCar, inp: CarInput, dt: number): CarInput {
  if (car.fuelL == null || !fuelOn()) return inp;
  const throttle = Math.max(0, Math.min(1, inp.throttle || 0));
  const used = rateOf(car).lPerKm * realKm(Math.hypot(car.vx, car.vy) * dt)
    * (1 - THROTTLE_SHARE + THROTTLE_SHARE * throttle) / RACE_USE + IDLE_L_PER_S * dt;
  car.fuelL = Math.max(0, car.fuelL - used);
  weighFuel(car);
  if (car.fuelL >= DRY_FADE_L) return inp;
  return { ...inp, throttle: inp.throttle * car.fuelL / DRY_FADE_L };
}

/**
 * A reset of a car run dry (or nearly): a splash to get it round, and the time penalty.
 * @param car the car
 */
export function splashIfDry(car: FuelCar): void {
  if (car.fuelL == null || !fuelOn() || car.fuelL >= DRY_FADE_L) return;
  car.fuelL += SPLASH_LAPS * lapKm() * rateOf(car).lPerKm;
  car._fuelPen = (car._fuelPen || 0) + DRY_RESET_PEN_S;
  weighFuel(car);
}

/** A refuel's choice: none, enough to the finish, or the tank full. */
export type RefuelPick = 'none' | 'end' | 'full';

/**
 * Litres a refuel puts in (as far as the tank holds).
 * @param car the car
 * @param pick the choice
 * @returns L
 */
export function refuelLitres(car: FuelCar, pick: RefuelPick): number {
  if (pick === 'none' || car.fuelL == null) return 0;
  const tank = rateOf(car).tankL, room = Math.max(0, tank - car.fuelL);
  return pick === 'full' ? room : Math.min(room, Math.max(0, litresToEnd(car) - car.fuelL));
}

/**
 * Puts litres in (a refuel), weighed.
 * @param car the car
 * @param litres L
 */
export function addFuel(car: FuelCar, litres: number): void {
  if (car.fuelL == null) return;
  car.fuelL = Math.min(rateOf(car).tankL, car.fuelL + litres);
  weighFuel(car);
}

// THE GAUGE READS A USABLE TANK: the share of the tank the gauge reads as full -
// a race's load is a small part of a real tank (a GT3's 120 L), so a tenth of it reads ten times
// the share (what showed 2 % shows 20 %), never over 100 %; the fuel and its use are unchanged
const GAUGE_TANK_SHARE = 0.1;

/**
 * The fuel left as a share of the tank's usable part (GAUGE_TANK_SHARE of it, at most 1), and
 * whether it reaches the finish.
 * @param car the car
 * @returns the share 0..1, the laps it lasts, and whether it reaches the end
 */
export function fuelView(car: FuelCar): { share: number; laps: number; reachesEnd: boolean } {
  const rate = rateOf(car), fuel = car.fuelL || 0, perLap = lapKm() * rate.lPerKm;
  const share = Math.min(1, fuel / (rate.tankL * GAUGE_TANK_SHARE));
  return { share, laps: perLap > 0 ? fuel / perLap : 0,
    reachesEnd: fuel >= litresToEnd(car) - MARGIN_LAPS * perLap };
}

// laps of fuel under which an AI stops at this lap's pit lane when its fuel will not reach the end.
// The stop is decided once a lap, just past the line (ai/driverPits.ts decidePit), and the pit lane
// is at the lap's end: a car that passes it must reach the next lap's - this lap and one more, and
// 0.3 to spare. MEASURED (the rule in arithmetic): with 1.3 a GT3 at its rated use passed its last
// pit lane and ran dry (9 laps of Le Manky at 8.8, 10 laps at 8.8-9.5); with 2.3 it stops once.
const LAST_CHANCE_LAPS = 2.3;
// laps short of the race an AI's planned start fuel stays (a stop still needed)
const PLAN_SHORT_LAPS = 0.5;

/** Fuel for the AI's stops (ai/driverPits.ts, through its pit context). */
export const aiFuel = {
  /**
   * Whether a car must stop for fuel this lap: it will not reach the end, and this is its last
   * pit lane before it runs dry.
   * @param car the car
   * @returns must stop
   */
  short(car: FuelCar): boolean {
    if (!needsRefuel(car)) return false;
    const view = fuelView(car);
    return !view.reachesEnd && view.laps < LAST_CHANCE_LAPS;
  },
  /**
   * Whether a car's fuel will not reach the end (its stop due on its planned lap).
   * @param car the car
   * @returns a stop needed
   */
  needsStop(car: FuelCar): boolean {
    return needsRefuel(car) && !fuelView(car).reachesEnd;
  },
  /**
   * At its box: fuel to the end put in.
   * @param car the car
   * @returns the refuel's s
   */
  topUp(car: FuelCar): number {
    if (!needsRefuel(car)) return 0;
    const litres = refuelLitres(car, 'end');
    addFuel(car, litres);
    return litres / REFUEL_L_PER_S;
  },
};

// your gauge's numbers, reused (no allocation a step)
const gaugeNow = { share: 0, lapsLeft: 0, reachesEnd: true };

/** Sets your fuel gauge (hud/fuelgauge.ts): only in a race that needs refuelling. */
export function showFuelGauge(): void {
  if (!needsRefuel(game.car)) {
    game.fuelGauge = null;
    return;
  }
  const view = fuelView(game.car);
  gaugeNow.share = view.share;
  gaugeNow.lapsLeft = view.laps;
  gaugeNow.reachesEnd = view.reachesEnd;
  game.fuelGauge = gaugeNow;
}
