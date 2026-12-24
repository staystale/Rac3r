// cones/looseradius.ts - HOW BIG A LOOSE OBJECT IS: one radius for each kind, for its hits
// (cones.ts) and for the room it needs when a level is laid (world/spaceout.ts).
import { CONE_R, DEBRIS } from './coneConsts.ts';
import { FLAT_RADIUS_M, STACK_RADIUS_M } from '../core/tyresize.ts';

// m: the kinds with a size of their own
const RADIUS_M: Record<string, number> = { sheep: 0.55, cow: 1.0, tapepost: 0.15, banger: 2.1,
  caravan: 2.4, podium: 1.7, bale: 0.8, tyrestack: STACK_RADIUS_M, tyre: FLAT_RADIUS_M,
  chevron: 1.1, flag: 0.35 };

/**
 * A loose object's radius.
 * @param kind its kind (none: a cone)
 * @returns the radius, m
 */
export function looseRadius(kind: string | undefined): number {
  return DEBRIS[kind || '']?.r ?? RADIUS_M[kind || ''] ?? CONE_R * 1.35;
}
