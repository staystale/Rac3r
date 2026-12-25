// world/openedge.ts - THE OPEN LEVEL EDGE (?openedge): the box round a level (the floor, its
// 3.5 m kerb, the 42 m gravel run-off and the solid fence, world/bounds.ts) is gone; the floor runs
// on into the countryside (world/countryground.ts is its ground) and a car or loose object that
// gets OPEN_EDGE_RESET_M past the floor edge is put back (the car by the normal reset,
// game/sim.ts; an object stops, cones/coneStep.ts). The one place the switch and the line are
// read, so making it the default later is a change here.
import { FIX } from '../core/fixes.ts';
import { LEVEL } from './state.ts';
import { edgeOut, RUNOFF_W } from './bounds.ts';

// m past the floor edge where the player's car is reset and loose objects stop; the endless road
// (a floor 2000 km across) keeps its own guard
export const OPEN_EDGE_RESET_M = 250;
// m past the reset line where any other car is held (a backstop: the player is reset first)
const BACKSTOP_M = 5;

/**
 * @returns true when the level's edge is open (the switch, or a level that lies open in the
 * fields, and not the endless road)
 */
export const hasOpenEdge = (): boolean => !!LEVEL && !LEVEL.endless
  && (FIX.openedge || !!LEVEL.isParkInFields);

/**
 * @returns true when the floor's own ground runs on raggedly past its open edge
 * (world/countryband.ts); a park in fields ends at their hedges
 */
export const hasEdgeBand = (): boolean => hasOpenEdge() && !LEVEL.isParkInFields;

/** @returns the m past the floor edge where a car is held: the run-off's fence, or the backstop */
export const carStopM = (): number => (hasOpenEdge() ? OPEN_EDGE_RESET_M + BACKSTOP_M : RUNOFF_W);

/** @returns the m past the floor edge where a loose object stops */
export const objectStopM = (): number => (hasOpenEdge() ? OPEN_EDGE_RESET_M : RUNOFF_W);

/**
 * Whether a point is past the reset line.
 * @param x world x, m
 * @param y world y, m
 * @returns true when the edge is open and the point is OPEN_EDGE_RESET_M past the floor edge
 */
export const isPastResetLine = (x: number, y: number): boolean =>
  hasOpenEdge() && edgeOut(x, y) > OPEN_EDGE_RESET_M;

/**
 * Whether a body is on the open edge or near it (the walls' reach field does not know the
 * countryside's trees).
 * @param x world x, m
 * @param y world y, m
 * @param reachM m inside the floor edge from which it counts as near
 * @returns true when the edge is open and the point is past the floor edge less reachM
 */
export const isNearOpenEdge = (x: number, y: number, reachM: number): boolean =>
  hasOpenEdge() && edgeOut(x, y) > -reachM;
