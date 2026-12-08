// game/liquidsounds.ts - THE GAME'S SIDE OF THE TYRE AND LIQUID SOUNDS: takes the
// moments the sim noted this frame (liquidqueue.ts) and reads the leaks running on your car, and
// hands them to the sound (audioliquid.ts). Every tyre and liquid sound is YOURS only: other
// cars' bursts, punctures, leaks, oil spills and radiator bursts are never heard.
// Silent on the menu, at pause, behind the loading screen and in a walkthrough. Read only:
// nothing here changes the sim.
//  - a SLOW tyre leak (tyreLeak under the burst's 1 a second) plays while the tyre has air, by
//    how much is left; a burst or a puncture plays its one-shot instead;
//  - a WATER leak (engLeak with water left) and an OIL leak (oilLeak with oil left) play the same
//    trickle, the oil at LIQUID.oilLeakShare; a car leaking both has one voice, the louder.
import { takeLiquid } from '../liquidqueue.ts';
import { LIQUID } from '../audioliquid.ts';
import type { LeakEvent, LiquidEvent } from '../audioliquid.ts';
import { game, shared } from './state.ts';
import { isSirenQuiet } from './sirens.ts';
import { cargoOf } from '../physics/cargo.ts';

// the leak rates that scale the loops: the radiator's and sump's fastest (physics/engineheat.ts
// MAX_LEAK, 1 / 30 s), a tyre's slow leaks never reach the burst's 1 a second
const FASTEST_ENGINE_LEAK = 1 / 30, SLOW_TYRE_LEAK_MAX = 1;

const EVENTS: LiquidEvent[] = [];
const LEAKS: LeakEvent[] = [];

/** The leak fields of a car, all optional. */
export interface LeakyCar { x: number; y: number; tyreP?: number[]; tyreLeak?: number[];
  engLeak?: number; engWater?: number; oilLeak?: number; engOil?: number }

/**
 * A level 0..1 from a leak's rate: LIQUID.rateFloor at the slowest, 1 at the fastest.
 * @param share the rate over the fastest, 0..1
 * @returns the level
 */
const byRate = (share: number): number =>
  LIQUID.rateFloor + (1 - LIQUID.rateFloor) * Math.min(1, Math.max(0, share));

/**
 * How much air the car's slowly leaking tyres still hold (the most), as the loop's fade.
 * @param car the car
 * @returns 0 (no slow leak with air) .. 1
 */
function tyreAir(car: LeakyCar): number {
  let air = 0;
  if (!car.tyreLeak || !car.tyreP) return air;
  for (let corner = 0; corner < 4; corner++) {
    const leak = car.tyreLeak[corner];
    if (leak > 0 && leak < SLOW_TYRE_LEAK_MAX && car.tyreP[corner] > 0.05) {
      air = Math.max(air, Math.min(1, car.tyreP[corner] / LIQUID.airFadeBelow));
    }
  }
  return air;
}

/**
 * A liquid leak's level: 0 with no leak or nothing left, else by its rate.
 * @param rate the leak's rate a second (0 = sound)
 * @param left what is left to leak, 0..1
 * @param full the level at the fastest rate
 * @returns the level
 */
function leakLevel(rate: number | undefined, left: number | undefined, full: number): number {
  return (rate ?? 0) > 0 && (left ?? 0) > 0 ? full * byRate((rate ?? 0) / FASTEST_ENGINE_LEAK) : 0;
}

/**
 * Adds a car's leaks to a list.
 * @param car the car
 * @param isOwn whether it is yours
 * @param distanceM its distance from you, m
 * @param leaks the list to add to
 */
export function addLeaks(car: LeakyCar, isOwn: boolean, distanceM: number,
  leaks: LeakEvent[]): void {
  const air = tyreAir(car);
  if (air > 0) {
    leaks.push({ key: car, isTyre: true, level: LIQUID.tyreLeak * air, isOwn, distanceM });
  }
  const water = leakLevel(car.engLeak, car.engWater, LIQUID.waterLeak);
  const oil = leakLevel(car.oilLeak, car.engOil, LIQUID.waterLeak * LIQUID.oilLeakShare);
  const level = Math.max(water, oil);
  if (level > 0) leaks.push({ key: car, isTyre: false, level, isOwn, distanceM });
}

/** A tanker trailer as the glug reads it. */
interface Tanker { x: number; y: number; litres?: number; leakLps?: number;
  spec: { cargo?: string } }

// the flow (L/s) that is the glug at full level (a rolled tanker's leak: world/tankspill.ts), the
// glug's share of its level at an empty tank and its playback rate there (it slows, and so thins,
// as the tank empties)
const FULL_FLOW_LPS = 900, EMPTY_LEVEL = 0.35, EMPTY_RATE = 0.8;

/**
 * Adds a leaking tanker's glug: its level follows the flow and how full the tank is (quieter and
 * slower, so sparser, as it empties); it ends when the litres do (the loop fades out).
 * @param tanker the trailer (the tank's litres and leak)
 * @param you your car (the distance)
 * @param leaks the list to add to
 */
export function addTankerGlug(tanker: Tanker, you: { x: number; y: number }, leaks: LeakEvent[]):
void {
  const litres = tanker.litres ?? 0, flow = tanker.leakLps ?? 0;
  const full = cargoOf(tanker.spec.cargo)?.litres;
  if (litres <= 0 || flow <= 0 || !full) return;
  const filled = Math.min(1, litres / full);
  // (a world sound: from the tank, it follows the trailer, quieter as it falls behind)
  leaks.push({ key: tanker, isTyre: false, isGlug: true, isOwn: false,
    level: LIQUID.glug * Math.min(1, flow / FULL_FLOW_LPS) *
      (EMPTY_LEVEL + (1 - EMPTY_LEVEL) * filled),
    rate: EMPTY_RATE + (1 - EMPTY_RATE) * filled,
    distanceM: Math.hypot(tanker.x - you.x, tanker.y - you.y) });
}

// ms of the previous frame (the voices' idle time)
let lastMs = 0;

/**
 * One frame: this frame's moments and the leaks running, to the sound.
 */
export function stepLiquidSounds(): void {
  const nowMs = performance.now(), frameS = Math.min(0.1, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  const notes = takeLiquid();
  EVENTS.length = 0;
  LEAKS.length = 0;
  if (!isSirenQuiet()) {
    const you = game.car;
    const trailer = (you as { trailer?: Tanker }).trailer;
    for (const note of notes) {
      // (a tanker's split tank is YOUR trailer's: its gush, from where the tank is)
      const isTank = note.kind === 'tankgush' && note.car === trailer;
      if (note.car !== you && !isTank) continue;
      EVENTS.push({ kind: note.kind, isOwn: !isTank,
        distanceM: Math.hypot(note.x - you.x, note.y - you.y) });
    }
    addLeaks(you as LeakyCar, true, 0, LEAKS);
    if (trailer) addTankerGlug(trailer, you, LEAKS);
  }
  shared.audio.liquids(EVENTS, LEAKS, frameS);
}
