// cones/looseradius.ts - HOW BIG A LOOSE OBJECT IS: one radius for each kind, for its hits
// (cones.ts) and for the room it needs when a level is laid (world/spaceout.ts).
import { CONE_R, DEBRIS } from './coneConsts.ts';
import { FLAT_RADIUS_M, STACK_RADIUS_M } from '../core/tyresize.ts';

// m: the kinds with a size of their own
const RADIUS_M: Record<string, number> = { sheep: 0.55, cow: 1.0, tapepost: 0.15, banger: 2.1,
  caravan: 2.4, podium: 1.7, bale: 0.8, tyrestack: STACK_RADIUS_M, tyre: FLAT_RADIUS_M,
  chevron: 1.1, flag: 0.35, trophy: 0.5 };

/**
 * A loose object's radius.
 * @param kind its kind (none: a cone)
 * @returns the radius, m
 */
export function looseRadius(kind: string | undefined): number {
  return DEBRIS[kind || '']?.r ?? RADIUS_M[kind || ''] ?? CONE_R * 1.35;
}

// a bend board as it is drawn, 5.1 m by 0.8 m (render/objects.ts drawChevron): discs along it, m
// from its middle, and their radius
const BOARD_AT_M = [-2.05, -1.03, 0, 1.03, 2.05], BOARD_DISC_M = 0.55;
// a flag's cloth round its pole as it is drawn, m
const FLAG_CLOTH_M = 1.1;

/** A round part of what a loose object covers. */
export interface Disc { x: number; y: number; radius: number }

/**
 * What a loose object covers on the ground, as discs: one, or a bend board's row of them.
 * @param kind its kind
 * @param x where it stands, m
 * @param y where it stands, m
 * @param rot its angle, rad
 * @returns the discs
 */
export function looseFootprint(kind: string | undefined, x: number, y: number, rot = 0): Disc[] {
  if (kind === 'flag') return [{ x, y, radius: FLAG_CLOTH_M }];
  if (kind !== 'chevron') return [{ x, y, radius: looseRadius(kind) }];
  return BOARD_AT_M.map((along) => ({ x: x + Math.cos(rot) * along, y: y + Math.sin(rot) * along,
    radius: BOARD_DISC_M }));
}
