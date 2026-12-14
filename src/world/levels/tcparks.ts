// world/levels/tcparks.ts - THE TEST CENTRE'S BAY ROWS (testcentre.ts): car park A (forward
// bays), car park B (reverse bays), the supermarket's car park (forward bays in rows), Park
// Street and Elm Road (parallel bays both sides). Every row is a line of numbers (tcbays.ts).
import { WAY } from './tcbays.ts';
import type { BayRow } from './tcbays.ts';

// m: a forward bay 2.8 x 5.5, a reverse bay 2.4 x 4.8 (as the plan), a parallel bay 6.2 x 2.2
const FWD_STEP_M = 2.8, FWD_DEPTH_M = 5.5, REV_STEP_M = 2.4, REV_DEPTH_M = 4.8;
const PAR_STEP_M = 6.2, PAR_DEPTH_M = 2.2;

/**
 * A row of forward bays: nose into the bay from the aisle. The aisle is one-way, driven flowRad:
 * in at one end, out at the other (a car parks nose-in and leaves the way it was going).
 */
const forward = (lot: string, startX: number, edgeY: number, into: number, count: number,
  flowRad: number): BayRow => ({ lot, kind: 'forward', start: [startX, edgeY], alongRad: WAY.east,
  intoRad: into, count, stepM: FWD_STEP_M, depthM: FWD_DEPTH_M, flowRad });

/** A row of reverse bays: backed in, the nose to the aisle. */
const reverse = (lot: string, startX: number, edgeY: number, into: number, count: number):
  BayRow => ({ lot, kind: 'reverse', start: [startX, edgeY], alongRad: WAY.east, intoRad: into,
  count, stepM: REV_STEP_M, depthM: REV_DEPTH_M });

// car park A (north-west): two double rows of 20, aisles 7.3 m (a UK aisle is 6-7.3 m), the rows
// back to back; every car park is entered from a road that ends at an aisle's middle
const CAR_PARK_A_X_M = -136, CAR_PARK_A_COUNT = 20;
export const CAR_PARK_A: BayRow[] = [
  forward('A', CAR_PARK_A_X_M, -62.5, WAY.north, CAR_PARK_A_COUNT, WAY.east),
  forward('A', CAR_PARK_A_X_M, -55.2, WAY.south, CAR_PARK_A_COUNT, WAY.east),
  forward('A', CAR_PARK_A_X_M, -44.2, WAY.north, CAR_PARK_A_COUNT, WAY.east),
  forward('A', CAR_PARK_A_X_M, -36.9, WAY.south, CAR_PARK_A_COUNT, WAY.east),
];

// car park B (north-east): two double rows of 14 reverse bays
const CAR_PARK_B_X_M = 40, CAR_PARK_B_COUNT = 14;
export const CAR_PARK_B: BayRow[] = [
  reverse('B', CAR_PARK_B_X_M, -137.15, WAY.north, CAR_PARK_B_COUNT),
  reverse('B', CAR_PARK_B_X_M, -129.85, WAY.south, CAR_PARK_B_COUNT),
  reverse('B', CAR_PARK_B_X_M, -120.25, WAY.north, CAR_PARK_B_COUNT),
  reverse('B', CAR_PARK_B_X_M, -112.95, WAY.south, CAR_PARK_B_COUNT),
];

// the supermarket's car park: three double rows of 22 forward bays
const SHOP_X_M = 112, SHOP_COUNT = 22;
export const SHOP_PARK: BayRow[] = [
  forward('S', SHOP_X_M, -112.5, WAY.north, SHOP_COUNT, WAY.west),
  forward('S', SHOP_X_M, -105.2, WAY.south, SHOP_COUNT, WAY.west),
  forward('S', SHOP_X_M, -94.2, WAY.north, SHOP_COUNT, WAY.west),
  forward('S', SHOP_X_M, -86.9, WAY.south, SHOP_COUNT, WAY.west),
  forward('S', SHOP_X_M, -75.9, WAY.north, SHOP_COUNT, WAY.west),
  forward('S', SHOP_X_M, -68.6, WAY.south, SHOP_COUNT, WAY.west),
];

// Park Street (y 62, east-west, the carriageway 6.6 m): the north kerb's cars face east (the
// traffic's way on that side, keeping left), the south kerb's face west
const STREET_Y_M = 62, STREET_HALF_M = 3.3;
/** A run of parallel bays along Park Street's kerb, starting at an x. */
const streetRun = (startX: number, count: number, north: boolean): BayRow => ({
  lot: 'P', kind: 'parallel',
  start: [startX, STREET_Y_M + (north ? -STREET_HALF_M : STREET_HALF_M)],
  alongRad: WAY.east, intoRad: north ? WAY.north : WAY.south,
  count, stepM: PAR_STEP_M, depthM: PAR_DEPTH_M, headingRad: north ? WAY.east : WAY.west });
export const PARK_STREET: BayRow[] = [
  streetRun(12, 9, true), streetRun(101, 9, true), streetRun(160, 5, true),
  streetRun(12, 9, false), streetRun(101, 9, false), streetRun(160, 5, false),
];

// Elm Road (x -255, north-south, the carriageway 6.4 m): the west kerb's cars face north, the
// east kerb's south
const ELM_X_M = -255, ELM_HALF_M = 3.2;
/** A run of parallel bays along Elm Road's kerb, starting at a y. */
const elmRun = (startY: number, count: number, west: boolean): BayRow => ({
  lot: 'E', kind: 'parallel',
  start: [ELM_X_M + (west ? -ELM_HALF_M : ELM_HALF_M), startY],
  alongRad: WAY.south, intoRad: west ? WAY.west : WAY.east,
  count, stepM: PAR_STEP_M, depthM: PAR_DEPTH_M, headingRad: west ? WAY.north : WAY.south });
export const ELM_ROAD: BayRow[] = [
  elmRun(14, 8, true), elmRun(94, 8, true), elmRun(150, 4, true),
  elmRun(14, 8, false), elmRun(94, 8, false), elmRun(150, 4, false),
];

/** Every row of the level. */
export const ALL_ROWS: BayRow[] = [...CAR_PARK_A, ...CAR_PARK_B, ...SHOP_PARK, ...PARK_STREET,
  ...ELM_ROAD];

// the share of each lot's bays that hold a parked car: a few, not a full car park
export const FULL_SHARE: Record<string, number> = { A: 0.25, B: 0.2, S: 0.3, P: 0.35, E: 0.4 };
