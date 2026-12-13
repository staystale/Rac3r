// ai/edgeReturn.ts - ?airework: THE EDGE RETURN. The soft rejoin (ai/rejoin.ts) caps the steering
// error at about 1 m on the road, so a car that ran 6-10 m off its line at a hairpin's exit clung
// to the road's edge for 60 m and left it at the next bend (Pembreezy, d 480-545, seed 7, a lone
// car, every lap). A car within EDGE_NEAR_M of the edge now comes back as a car OFF the track does
// (the racer's angle, growing with the time at the edge) - unless it is making a move or giving
// room: a dodge, an attack, a cover, a pit move or a car in its way, when the move steers.
import { envValue } from "../core/debug.ts";
import { FIX } from "../core/fixes.ts";
import type { AiCar } from "./types.ts";

// m from the road's edge inside which a car's centre counts as leaving the road
const EDGE_DEFAULT_M = 1.2;
// (TEMP: the tools try others by AI_EDGE)
export const EDGE_NEAR_M = +(envValue("AI_EDGE") ?? EDGE_DEFAULT_M);
// m of dodge past which the car is avoiding something and the edge return yields
const DODGE_YIELD_M = 0.3;

// m between two cars' centres inside which one is beside the other
const BESIDE_M = 6;

/**
 * Is another car beside this one (within BESIDE_M)?
 * @param car the car
 * @param others the other cars
 * @returns true when one is
 */
export function carBeside(car: AiCar, others: AiCar[]): boolean {
  for (const other of others) {
    if (other !== car && Math.hypot(other.x - car.x, other.y - car.y) < BESIDE_M) return true;
  }
  return false;
}

/** The state this reads and writes. */
interface EdgeState { offT?: number; edgeReturn?: boolean; dodge: number }

/**
 * Seconds the car's centre has been past the road's edge, or at it (-1: inside).
 * @param state the driver's state (offT, edgeReturn)
 * @param onMain true on the racing line's path (a branch has no edge to read)
 * @param reachMetres m the car's centre is from the road's middle (the line's offset + its own)
 * @param halfWidth m the road's half width
 * @param moving true when the car is making a move (dodge, attack, cover, pit, in the way)
 * @param stepSeconds s
 * @returns s
 */
export function offTrackTime(state: EdgeState, onMain: boolean, reachMetres: number,
  halfWidth: number, moving: boolean, stepSeconds: number): number {
  const yielding = moving || Math.abs(state.dodge) > DODGE_YIELD_M;
  const near = FIX.airework && !yielding ? EDGE_NEAR_M : 0;
  const past = onMain && reachMetres > halfWidth;
  state.edgeReturn = onMain && !past && reachMetres > halfWidth - near;
  return past || state.edgeReturn ? (state.offT ?? -stepSeconds) + stepSeconds : -1;
}
