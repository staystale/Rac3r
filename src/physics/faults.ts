// physics/faults.ts - QUALITY'S RANDOM FAULTS (?faults; docs/specs/upgrades.md "Faults and costs",
// the owner's curve). A car whose mods carry a fault rate (mods.faultRate, faults a km; 0, the
// default, none) may get a fault as it drives - the chance a step is the rate x the distance
// driven, so a parked car never gets one. A fault is one the game already has, shown by the car
// itself (no banner): half are a POWER LOSS of 1-30 s, misfiring - mostly a mild to half loss, now
// and then a cut-out, deeper the worse the QUALITY (powerKept) - with pops and smoke
// (physics/engineheat.ts startPowerLoss, render/enginesmoke.ts), a fifth a SLOW PUNCTURE - a tyre
// sagging (physics/tyrepressure.ts startLeak) - the rest a slow water or oil LEAK
// (engineheat.ts startFaultLeak: steam, the gauges, an oil light). A RESET mends them all
// (damage.ts repair). The rate comes from the car's QUALITY level (carlevels.ts qualityFaultRate).
import { startLeak, type PressureCar } from './tyrepressure.ts';
import { startPowerLoss, startFaultLeak, type EngineCar } from './engineheat.ts';

/** What this file reads of a car. */
export interface FaultCar extends PressureCar, EngineCar {
  mods: { faultRate?: number; faultSeverity?: number };
}

// the mix: the share of faults that are power losses, then slow punctures; the rest leaks, half
// water and half oil
const POWER_LOSS_SHARE = 0.5, PUNCTURE_SHARE = 0.2, WATER_SHARE_OF_LEAKS = 0.5;
// s: how long a power loss lasts (the agreed 1-30 s)
const POWER_LOSS_MIN_S = 1, POWER_LOSS_MAX_S = 30;
const M_PER_KM = 1000;
// HOW DEEP A POWER LOSS GOES (owner: mostly up to half, sometimes the whole engine, by QUALITY and
// the roll): a full cut-out's chance from FULL_CUT_BEST (severity 0, QUALITY 10) to FULL_CUT_WORST
// (severity 1, QUALITY 1); else LOSS_MIN..LOSS_MAX of the power lost, mostly mild - the roll
// raised to MILD_SKEW at severity 0, even (1) at severity 1
const FULL_CUT_BEST = 0.02, FULL_CUT_WORST = 0.12, LOSS_MIN = 0.1, LOSS_MAX = 0.5, MILD_SKEW = 2;

/**
 * The share of its power an engine keeps through a power loss, rolled.
 * @param severity how bad the car's faults run, 0-1 (mods.faultSeverity)
 * @param rnd the random source
 * @returns 0 (it cuts out) or 1 - LOSS_MIN .. 1 - LOSS_MAX
 */
export function powerKept(severity: number, rnd: () => number): number {
  const bad = Math.max(0, Math.min(1, severity));
  if (rnd() < FULL_CUT_BEST + (FULL_CUT_WORST - FULL_CUT_BEST) * bad) return 0;
  const skew = MILD_SKEW - (MILD_SKEW - 1) * bad;
  return 1 - (LOSS_MIN + (LOSS_MAX - LOSS_MIN) * rnd() ** skew);
}

/**
 * One physics step's chance of a fault, and the fault if it comes.
 * @param car the car
 * @param dt the step, s
 * @param rnd the random source (drawn only when the car has a fault rate)
 */
export function stepFaults(car: FaultCar, dt: number, rnd: () => number = Math.random): void {
  const rate = car.mods.faultRate || 0;
  if (!(rate > 0)) return;
  const distanceKm = Math.hypot(car.vx, car.vy) * dt / M_PER_KM;
  if (!(distanceKm > 0) || rnd() >= rate * distanceKm) return;
  const kind = rnd();
  if (kind < POWER_LOSS_SHARE) {
    const seconds = POWER_LOSS_MIN_S + (POWER_LOSS_MAX_S - POWER_LOSS_MIN_S) * rnd();
    startPowerLoss(car, seconds, powerKept(car.mods.faultSeverity || 0, rnd));
  } else if (kind < POWER_LOSS_SHARE + PUNCTURE_SHARE) {
    startLeak(car, Math.floor(rnd() * 4), false, rnd);
  } else {
    const leaks = 1 - POWER_LOSS_SHARE - PUNCTURE_SHARE;
    const water = kind < POWER_LOSS_SHARE + PUNCTURE_SHARE + leaks * WATER_SHARE_OF_LEAKS;
    startFaultLeak(car, !water);
  }
}
