// world/bays.ts - PARKING BAYS AS LEVEL DATA (Level.bays): where a car parks, how it stands and
// how it gets in. The Test Centre lays them (world/levels/tcbays.ts); the AI parking reads them.

/** How a car parks in a bay: nose in, backed in, or alongside the kerb. */
export type BayKind = 'forward' | 'reverse' | 'parallel';

/**
 * A parking bay: a rectangle len m along the heading a car stands in it and wid m across,
 * centred at x, y; lot names the car park or street it belongs to.
 */
export interface Bay {
  x: number;
  y: number;
  heading: number;
  len: number;
  wid: number;
  kind: BayKind;
  lot: string;
  // the roster car standing in it: a real car of the traffic (ai/trafficParked.ts)
  carId?: string;
  // its paint, when not the roster's own
  carPaint?: string;
  // the way (world heading, radians) the aisle it opens onto is driven, when that aisle is one-way
  // (in at one end, out at the other); none: two-way
  flowRad?: number;
  // ?tcmissions: a mission's own bay: no learner car parks in it, no car stands in it
  reserved?: boolean;
}
