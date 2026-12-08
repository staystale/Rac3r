// world/venuebounds.ts - a venue's bounds hold every loose object it places. The bounds are the
// roads and props plus a margin, but a mapped tyre wall can stand farther out; the floor the loose
// objects live on is these bounds (cones/coneStep.ts clamps to it), so an object outside slid to
// the floor's edge when it woke.
import type { Cone } from './types.ts';

/** A box on the map, m. */
export interface BoundsBox { x0: number; y0: number; x1: number; y1: number }

// m past a loose object that lies outside the bounds
const LOOSE_REACH_M = 2;

/**
 * The bounds widened to hold every loose object (only a side with an object outside moves).
 * @param bounds the box round the roads and props
 * @param cones the venue's loose objects
 * @returns the bounds
 */
export function boundsHolding(bounds: BoundsBox, cones: Cone[]): BoundsBox {
  const wide = { ...bounds };
  for (const cone of cones) {
    if (cone.x < wide.x0) wide.x0 = cone.x - LOOSE_REACH_M;
    if (cone.x > wide.x1) wide.x1 = cone.x + LOOSE_REACH_M;
    if (cone.y < wide.y0) wide.y0 = cone.y - LOOSE_REACH_M;
    if (cone.y > wide.y1) wide.y1 = cone.y + LOOSE_REACH_M;
  }
  return wide;
}
