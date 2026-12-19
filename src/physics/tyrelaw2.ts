// physics/tyrelaw2.ts - the three small laws ?tyres2 adds to the one tyre system: how a tyre's
// loose-ground grip reads when the ground is wet, a tyre's plough on one ground only (sand
// paddles), and the tyre's reliability on every puncture chance. Off, none of them applies.
import type { Tyre } from '../cars.ts';
import { FIX } from '../core/fixes.ts';

// WET LOOSE GROUND: a tyre's number for grass, dirt, gravel, mud or sand moves away from 1 (the
// Pre-Spun tread) by this share more per unit of wetness: tread that digs and clears digs and
// clears better in the wet, a smooth or shallow one skates (x2 at fully wet ground)
const WET_LOOSE_GAIN = 1;
const WET_LOOSE_FLOOR = 0.4;

/**
 * A tyre's grip on damp or wet LOOSE ground (hard ground reads its wet number instead).
 * @param own the tyre's number for this ground when dry
 * @param wetness how wet the ground is, 0..1
 * @returns the grip factor
 */
export function wetLooseGrip(own: number, wetness: number): number {
  if (!FIX.tyres2 || wetness <= 0) return own;
  return Math.max(WET_LOOSE_FLOOR, 1 + (own - 1) * (1 + WET_LOOSE_GAIN * wetness));
}

/** What the plough law reads of a car. */
interface PloughCar {
  surface: { id: string };
  axleG?: { wheels: { id: string }[] } | null;
}

/**
 * A tyre's plough factor on the ground one axle runs on (Tyre.ploughBy: a sand paddle cuts the
 * sand's plough only). 1 for every tyre without the field.
 * @param tyre the fitted tyre, or null
 * @param car the car
 * @param first the axle's first wheel index (0 front, 2 rear)
 * @returns the factor on that ground's plough
 */
export function ploughOnGround(tyre: Tyre | null | undefined, car: PloughCar, first: number) {
  const bySurface = tyre && tyre.ploughBy;
  if (!bySurface) return 1;
  const wheels = car.axleG ? car.axleG.wheels : null;
  if (!wheels) return bySurface[car.surface.id] ?? 1;
  const one = bySurface[wheels[first].id] ?? 1;
  return (one + (bySurface[wheels[first + 1].id] ?? 1)) / 2;
}

/**
 * The tyre's reliability on a puncture chance: x its Tyre.punct (1 when it has none).
 * @param car the car, or any holder of a spec
 * @returns the multiplier on every puncture chance
 */
export function punctureScale(car: object | null): number {
  const spec = car && (car as { spec?: { tyre?: { punct?: number } | null } }).spec;
  return spec && spec.tyre && spec.tyre.punct !== undefined ? spec.tyre.punct : 1;
}
