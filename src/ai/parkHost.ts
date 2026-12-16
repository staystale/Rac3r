// ai/parkHost.ts - WHAT A DRIVER'S PARKING NEEDS OF ITS DRIVER (ai/driverPark.ts parkStep): the
// level, the ring path it leaves and rejoins, a clock and its place on the ring, and a seed. A
// racer's circuit driver (ai/driverCtx.ts Drv) already has all of it; a traffic car makes one
// with makeParkHost (ai/trafficLoop.ts). One parking machine for both.
import type { Level } from '../world/types.ts';
import type { CircuitState, DrivePoint, Path } from './types.ts';

/** What a roaming car's parking asks of the road graph (ai/trafficRoam.ts). */
export interface ParkRoads {
  /**
   * How much of a road (x, y pairs from the lot to the ring, as the park machine's route field
   * gives it) the car drives: as far as the first point on the graph's roads.
   * @param road the pairs
   * @returns how many numbers are kept
   */
  keepRoad: (road: number[]) => number;
  /**
   * Whether a car leaving a lot must wait to join the road: another car is coming along it.
   * @param car the car
   * @returns true to wait
   */
  isJoinBusy: (car: { x: number; y: number }) => boolean;
}

/** The part of a driver the parking machine reads and writes. */
export interface ParkHost {
  level: Level;
  traits: { seed?: number };
  // the ring: the path a car drives when it is not parking
  main: Path<DrivePoint>;
  // a roaming car: the graph's roads in place of the ring (no ring, no merge)
  roads?: ParkRoads;
  state: Pick<CircuitState, 't' | 'i' | 'path' | 'dodge' | 'slowT' | 'outN' | 'heldT' | 'revUntil'
    | 'giveUp'>;
}

/**
 * A parking host for a traffic car on a ring path.
 * @param level the level (bays, ground)
 * @param main the ring path the car drives
 * @param seed the car's random seed
 * @returns the host, its clock at 0 and its place not yet found
 */
export function makeParkHost(level: Level, main: Path<DrivePoint>, seed: number): ParkHost {
  return { level, traits: { seed }, main,
    state: { t: 0, i: null, path: main, dodge: 0, slowT: 0, outN: 0, heldT: 0, revUntil: 0,
      giveUp: false } };
}

/**
 * A parking host for a roaming car, which has no ring: it leaves the graph's roads by the lot's
 * road and returns to them.
 * @param level the level (bays, ground)
 * @param roads what its parking asks of the graph
 * @param seed the car's random seed
 * @returns the host
 */
export function makeRoadHost(level: Level, roads: ParkRoads, seed: number): ParkHost {
  const none: Path<DrivePoint> = { pts: [], n: 0, closed: false, total: 0, sp: 1, prof: {} };
  return { ...makeParkHost(level, none, seed), roads };
}
