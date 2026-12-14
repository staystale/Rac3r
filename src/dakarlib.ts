// dakarlib.ts - the Dakar generator's shared pieces (dakar.ts, dakarterrain.ts): the route's
// points, the spot beside the route, the taken-spots hash and the build's state.
import type { Bump, Cone, Cover, Patch, Prop, Zone } from './world/types.ts';
import type { DakarLandmark } from './world/dakartypes.ts';
import type { FieldAnchor } from './world/groundfield.ts';
import type { DakarTheme } from './dakartheme.ts';

/** m: the route's point spacing. */
export const STEP_M = 6;

/** One point of the route: where, the way it runs, the distance along it. */
export interface RoutePt { x: number; y: number; h: number; s: number }

/**
 * A spot beside the route.
 * @param route the route
 * @param dist m along it
 * @param off m to its left (negative: right)
 * @returns the spot and the route's heading there
 */
export function beside(route: RoutePt[], dist: number, off: number) {
  const point = route[Math.max(0, Math.min(route.length - 1, Math.round(dist / STEP_M)))];
  return { x: point.x - Math.sin(point.h) * off, y: point.y + Math.cos(point.h) * off, h: point.h };
}

/** Where things have been put, so nothing lands on another (a hash of 20 m cells). */
export class Taken {
  private cells = new Map<number, { x: number; y: number; radius: number }[]>();
  /**
   * Whether a spot is free of what was put, then puts it.
   * @param x m
   * @param y m
   * @param radius m the thing takes
   * @returns true when put
   */
  put(x: number, y: number, radius: number): boolean {
    const cellX = Math.floor(x / 20), cellY = Math.floor(y / 20);
    for (let gridX = cellX - 2; gridX <= cellX + 2; gridX++) {
      for (let gridY = cellY - 2; gridY <= cellY + 2; gridY++) {
        for (const other of this.cells.get(gridX * 100003 + gridY) || []) {
          if (Math.hypot(other.x - x, other.y - y) < other.radius + radius) return false;
        }
      }
    }
    const key = cellX * 100003 + cellY;
    if (!this.cells.has(key)) this.cells.set(key, []);
    this.cells.get(key)!.push({ x, y, radius });
    return true;
  }
}

/** What the generator builds as it goes. */
export interface Build {
  rand: () => number; route: RoutePt[]; taken: Taken; props: Prop[]; cones: Cone[]; zones: Zone[];
  bumps: Bump[]; landmarks: DakarLandmark[]; lengthM: number; covers: Cover[];
  patches: Patch[]; anchors: FieldAnchor[];
  /** how much of each feature this stage lays (dakartheme.ts) */
  theme: DakarTheme;
  /** the dune shortcut's straight line across the sharpest bend (dakar.ts layShortcut) */
  shortcut?: { x0: number; y0: number; x1: number; y1: number };
}

