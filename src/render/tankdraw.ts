// render/tankdraw.ts - THE PLAYER'S TRAILER IN THE EFFECTS: a split
// tanker's spray at an impact (world/tankspill.ts), and the trailer among the cars that shed paint
// chips and sparks (render.ts drawEffects) - it was left out, so a crashed rig's trailer made none.
import { cargoOf } from '../physics/cargo.ts';
import { towedBodies } from '../physics/trailer.ts';
import { FIX } from '../core/fixes.ts';
import { holeWorld, type TankBody } from '../world/tankspill.ts';

type SprayOf = (body: TankBody & { vx: number; vy: number }, spot: [number, number],
  liquid: 'fuel' | 'milk', wallDt: number) => void;

/**
 * The player's tanker's spray (an impact's burst): droplets from its hole.
 * @param addTankSpray the particles' spray emitter
 * @param car the player's car (its trailer)
 * @param wallDt wall-clock frame time, s
 */
export function sprayTanker(addTankSpray: SprayOf, car: unknown, wallDt: number): void {
  const [trailer] = towedBodies(car) as unknown as (TankBody & { vx: number; vy: number })[];
  if (!trailer || !trailer.sprayS) return;
  const spot = holeWorld(trailer), liquid = cargoOf(trailer.spec.cargo)?.liquid;
  if (spot && liquid) addTankSpray(trailer, spot, liquid, wallDt);
}

/**
 * The cars that shed chips and sparks besides the racers: the player's trailer.
 * @param car the player's car
 * @returns the trailers
 */
export const effectTrailers = (car: unknown) => towedBodies(car);

/**
 * A car's wheel spray, and (?trailwheels) its trailer's: each of the trailer's six wheels throws
 * what is under it, from where it is drawn.
 * @param addSpray the particles' spray emitter
 * @param car the car (the player's, or an AI rig's)
 * @param marks the marks layer (wheel positions)
 * @param wallDt wall-clock frame time, s
 * @param byAi an AI car's
 */
export function sprayRig<Car extends object, Marks>(
  addSpray: (car: Car, marks: Marks, wallDt: number, byAi?: boolean) => void, car: Car,
  marks: Marks, wallDt: number, byAi = false): void {
  addSpray(car, marks, wallDt, byAi);
  if (!FIX.trailwheels) return;
  for (const trailer of towedBodies(car)) addSpray(trailer as unknown as Car, marks, wallDt, byAi);
}
