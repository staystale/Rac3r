// game/startsounds.ts - ENGINE START SOUNDS (?startsound): when an engine goes from off to on
// (enginestart.ts: a parked car woken or let go, a car's engine mended after its death) the car
// plays the start sound of its FUEL, where it is, by its distance from you (the world group, as
// the engine death's sound). Petrol (every petrol engine, the rotary too): the small petrol
// start; diesel (lorries, buses, tractors, vans, diesel cars): the diesel van's; electric: none.
// The fuel is the car's engine kind (carlevels.ts ENGINE_SPECS), the same row the engine's sound
// family reads. Its visual twin is the exhaust, which the engine's smoke starts at the same
// instant (a parked car shows none: render/enginesmoke.ts reads engineOff).
import { shared, game } from './state.ts';
import { isSirenQuiet } from './sirens.ts';
import { sfx } from '../audiosfx.ts';
import { engineKindOf } from '../carlevels.ts';
import { onEngineStart, type StartingCar } from '../enginestart.ts';
import { FIX } from '../core/fixes.ts';

/**
 * The start sound's event for a car: by its fuel.
 * @param carId the roster id (an AI's "id#n" too)
 * @returns the sfx event, or null for an electric car
 */
export function startEventOf(carId: string): string | null {
  const kind = engineKindOf(String(carId).split('#')[0]);
  if (kind === 'ev') return null;
  return kind === 'diesel' ? 'start-diesel' : 'start-petrol';
}

/**
 * One engine start: the sound, unless the game is quiet (a menu, a pause).
 * @param car the car that started
 */
function playStart(car: StartingCar): void {
  if (isSirenQuiet() || shared.mode === 'menu') return;
  const event = startEventOf(car.spec.id);
  if (!event) return;
  const distM = Math.hypot(car.x - game.car.x, car.y - game.car.y);
  sfx(event, { distM, place: car });
}

/** Listens for engine starts when ?startsound is on. */
export function registerStartSounds(): void {
  if (FIX.startsound) onEngineStart(playStart);
}
