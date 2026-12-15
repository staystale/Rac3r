// ai/parkHost.ts - WHAT A DRIVER'S PARKING NEEDS OF ITS DRIVER (ai/driverPark.ts parkStep): the
// level, the ring path it leaves and rejoins, a clock and its place on the ring, and a seed. A
// racer's circuit driver (ai/driverCtx.ts Drv) already has all of it; a traffic car makes one
// with makeParkHost (ai/trafficLoop.ts). One parking machine for both.
import type { Level } from '../world/types.ts';
import type { CircuitState, DrivePoint, Path } from './types.ts';

/** The part of a driver the parking machine reads and writes. */
export interface ParkHost {
  level: Level;
  traits: { seed?: number };
  // the ring: the path a car drives when it is not parking
  main: Path<DrivePoint>;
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
