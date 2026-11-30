// physics/faults.ts - QUALITY'S RANDOM FAULTS (?faults; docs/specs/upgrades.md "Faults and costs",
// the owner's curve). A car whose mods carry a fault rate (mods.faultRate, faults a km; 0, the
// default, none) may get a fault as it drives - the chance a step is the rate x the distance
// driven, so a parked car never gets one. A fault is one the game already has, shown by the car
// itself (no banner): half are a POWER LOSS of 1-30 s, misfiring, with pops and smoke
// (physics/engineheat.ts startPowerLoss, render/enginesmoke.ts), a fifth a SLOW PUNCTURE - a tyre
// sagging (physics/tyrepressure.ts startLeak) - the rest a slow water or oil LEAK
// (engineheat.ts startFaultLeak: steam, the gauges, an oil light). A RESET mends them all
// (damage.ts repair). The rate comes from the car's QUALITY level (carlevels.ts qualityFaultRate).
import { startLeak, type PressureCar } from './tyrepressure.ts';
import { startPowerLoss, startFaultLeak, type EngineCar } from './engineheat.ts';

/** What this file reads of a car. */
export interface FaultCar extends PressureCar, EngineCar { mods: { faultRate?: number } }

// the mix: the share of faults that are power losses, then slow punctures; the rest leaks, half
// water and half oil
const POWER_LOSS_SHARE = 0.5, PUNCTURE_SHARE = 0.2, WATER_SHARE_OF_LEAKS = 0.5;
// s: how long a power loss lasts (the agreed 1-30 s)
const POWER_LOSS_MIN_S = 1, POWER_LOSS_MAX_S = 30;
const M_PER_KM = 1000;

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
    startPowerLoss(car, POWER_LOSS_MIN_S + (POWER_LOSS_MAX_S - POWER_LOSS_MIN_S) * rnd());
  } else if (kind < POWER_LOSS_SHARE + PUNCTURE_SHARE) {
    startLeak(car, Math.floor(rnd() * 4), false, rnd);
  } else {
    const leaks = 1 - POWER_LOSS_SHARE - PUNCTURE_SHARE;
    const water = kind < POWER_LOSS_SHARE + PUNCTURE_SHARE + leaks * WATER_SHARE_OF_LEAKS;
    startFaultLeak(car, !water);
  }
}
