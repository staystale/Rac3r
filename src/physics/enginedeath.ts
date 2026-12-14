// physics/enginedeath.ts - ENGINE DEATH (?enginedeath): SEVERE damage kills the engine through the
// one seized state a heat seize reaches (engineheat.ts killEngine: no power until a reset, the
// needle down, the engine light), marked dead so the sound (game/moresounds.ts), the smoke
// (render/enginesmoke.ts) and the engine loop (audionew.ts) behave as a dead engine does. Two
// rules, read after a hit (damage.ts hit, hitRoll):
//   (a) the engine's corner pair - the front pair, the rear pair for a mid or rear engine (the
//       same place leakplaces.ts keeps the sump) - crushed: its harder corner at ENGINE_PAIR_DEAD
//   (b) the car too broken: all four corners' mean over CAR_MEAN_DEAD
// Measured over 20 AI races (154 car races, 190 hits) neither fired once; a head-on at 100 km/h
// fires (a) on every front-engined car, (b) needs a T-bone at speed or a second big hit.
// LIMITED RESETS (the demolition derby, not built yet): a dead engine is mended by repair() as a
// seize is; where a derby rations resets, the check on a player's RESET hooks in game/ai.ts and
// the reset path, not here.
import { sumpAt } from './leakplaces.ts';
import { FIX } from '../core/fixes.ts';
import { killEngine, type EngineCar, type EngineState } from './engineheat.ts';

// the engine pair's harder corner at or over this kills the engine (a 0.98 crush leaves the block
// no room; a corner only reaches 1 by the hardest hits, the clamp)
export const ENGINE_PAIR_DEAD = 0.98;
// the mean of the four corners over this kills it (the car is "too broken"; the AI's own put-back
// is at 0.6, so an AI is reset first unless one hit takes it past both)
export const CAR_MEAN_DEAD = 0.8;

/** A car as this file reads it: its corners' damage (damage.ts) and its engine state. */
type DeathCar = EngineCar & Partial<EngineState> & { dmg?: number[] };

/**
 * The harder corner of the engine's pair: the front pair for a front engine, else the rear pair.
 * @param car the car
 * @returns 0..1, 0 before the damage state is made
 */
export function enginePairDamage(car: DeathCar): number {
  const dmg = car.dmg;
  if (!dmg) return 0;
  return sumpAt(car.spec.id || '') > 0 ? Math.max(dmg[0], dmg[1]) : Math.max(dmg[2], dmg[3]);
}

/**
 * The mean damage of the four corners.
 * @param car the car
 * @returns 0..1, 0 before the damage state is made
 */
export function carMeanDamage(car: DeathCar): number {
  const dmg = car.dmg;
  return dmg ? (dmg[0] + dmg[1] + dmg[2] + dmg[3]) / 4 : 0;
}

/**
 * Kills the engine if a rule says so (only with ?enginedeath); call after a hit has changed the
 * damage.
 * @param car the car (damageInit has run)
 */
export function checkEngineDeath(car: DeathCar): void {
  if (!FIX.enginedeath || car.engSeized || !car.dmg) return;
  if (enginePairDamage(car) >= ENGINE_PAIR_DEAD) killEngine(car, 'a');
  else if (carMeanDamage(car) > CAR_MEAN_DEAD) killEngine(car, 'b');
}

/**
 * The ?dev=1 readout: the two numbers the rules read, and which rule killed the engine.
 * @param car the car
 * @returns text, e.g. "pair 0.31 mean 0.12" or "DEAD(a) pair 1.00 mean 0.55"
 */
export function engineDeathText(car: DeathCar): string {
  const numbers = `pair ${enginePairDamage(car).toFixed(2)} mean ${carMeanDamage(car).toFixed(2)}`;
  return car.engDead ? `DEAD(${car.engDeathRule}) ${numbers}` : numbers;
}
