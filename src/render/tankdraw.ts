// render/tankdraw.ts - THE PLAYER'S TRAILER IN THE EFFECTS (?cargospill, ?truckdebris): a split
// tanker's spray at an impact (world/tankspill.ts), and the trailer among the cars that shed paint
// chips and sparks (render.ts drawEffects) - it was left out, so a crashed rig's trailer made none.
import { FIX } from '../core/fixes.ts';
import { cargoOf } from '../physics/cargo.ts';
import { towedBodies } from '../physics/trailer.ts';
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
  if (!FIX.cargospill) return;
  const [trailer] = towedBodies(car) as unknown as (TankBody & { vx: number; vy: number })[];
  if (!trailer || !trailer.sprayS) return;
  const spot = holeWorld(trailer), liquid = cargoOf(trailer.spec.cargo)?.liquid;
  if (spot && liquid) addTankSpray(trailer, spot, liquid, wallDt);
}

/**
 * The cars that shed chips and sparks besides the racers: the player's trailer, with ?truckdebris.
 * @param car the player's car
 * @returns the trailers
 */
export const effectTrailers = (car: unknown) => (FIX.truckdebris ? towedBodies(car) : []);
