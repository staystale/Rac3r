// ai/driverFelt.ts - THE GRIP THE DRIVER FEELS. Each driver keeps one number, 0..1,
// read from its tyres: while a tyre slides past its peak slip angle (not a held drift, not a
// mistake the driver is making) the grip it feels falls toward what the slip says, at once for a
// skilled driver and a little later for a weak one; it climbs back to 1 as the slip goes. Corner
// speeds go with the square root of grip, so the driver's target speed (its braking points with
// it) is scaled by the square root of the felt grip.
import type { AiCar, CircuitState, Traits } from "./types.ts";

// x the tyre's peak slip angle at which the grip starts to feel lost
const FELT_OVER = 1.6;
// the least grip ever felt
const FELT_MIN = 0.6;
// s the felt grip takes to fall (its time constant) at skill 1, and extra at skill 0
const REACT_S = 0.08, REACT_WEAK_S = 0.4;
// 1/s the felt grip climbs back toward 1
const RECOVER_PER_S = 0.25;
// m/s under which the slip angle is noise
const FELT_FROM = 6;

/**
 * The s a driver takes to feel a change and react (the felt grip's, ai/lockFeel.ts's).
 * @param skill the driver's skill, 0..1
 * @returns s
 */
export function reactSeconds(skill: number): number {
  return REACT_S + REACT_WEAK_S * (1 - Math.max(0, Math.min(1, skill)));
}

/**
 * Steps the driver's felt grip and returns the factor its target speed is scaled by.
 * @param state the driver's state (feltGrip)
 * @param traits the driver's traits (skill 0..1)
 * @param car the car (car.t slip angles and peaks, rad)
 * @param speed m/s
 * @param isDrifting the slide is meant (a held drift)
 * @param dt s
 * @returns the speed factor, 0.77..1
 */
export function feltSpeedFactor(state: CircuitState, traits: Traits, car: AiCar, speed: number,
  isDrifting: boolean, dt: number): number {
  const isFree = isDrifting || !!state.mist?.inside;
  let felt = state.feltGrip ?? 1;
  const slipFront = Math.abs(car.t.slipF || 0) / (car.t.aPeakF || 0.1),
    slipRear = Math.abs(car.t.slipR || 0) / (car.t.aPeakR || 0.1),
    ratio = Math.max(slipFront, slipRear);
  const target = speed > FELT_FROM && !isFree && ratio > FELT_OVER
    ? Math.max(FELT_MIN, FELT_OVER / ratio) : 1;
  if (target < felt) {
    const react = reactSeconds(traits.skill);
    felt += (target - felt) * Math.min(1, dt / react);
  } else if (target >= 1 || ratio <= FELT_OVER) {
    felt = Math.min(1, felt + RECOVER_PER_S * dt);
  }
  state.feltGrip = felt;
  return Math.sqrt(felt);
}
