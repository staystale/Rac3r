// ai/sideRoom.ts - the near side past the lanes (owner 11-29: "hard shoulder as option if the
// road is blocked / slip roads or off road slightly even"; "They don't have to be fully walled to
// use them, just there as options"): THE NEAR SIDE'S ROOM beside the highway's lanes - at each
// point of the road's line (every 2 m), how far past the lanes' near edge the ground stays
// drivable: TARMAC
// (the hard shoulder, a slip road or the side road while it runs on beside the edge) and then
// GROUND a car can run on (grass, dirt, gravel - the verge). Probed once a point is asked for, in
// PROBE_M steps out from the edge: no room where a reset finds none (highway/vergeback.ts
// vergeRoom: a barrier - armco, a wall, a parapet, a rock face - or a falling edge), a solid (a
// post, a tree's trunk, a board's legs, a pier) or a lamp post, or ground no car should be on
// (mud, sand, water, snow) ends it. Only the stretch already dressed
// (its props and barriers laid) is probed; past it there is no room. The gap picker's options
// (ai/wallShoulder.ts) read it.
import { vergeRoom } from '../highway/vergeback.ts';
import { solidsNear } from '../world/solidgrid.ts';
import { solidBox } from '../world/treetrunks.ts';
import { groundSurfaceAt } from '../world/wear.ts';
import type { Level } from '../world/types.ts';
import type { HwLevel } from '../highway/hwtypes.ts';
import type { LinePoint } from './types.ts';

// m between the probes out from the edge, and the farthest probed (a shoulder, a slip's width and
// the verge)
const PROBE_M = 0.5, PROBE_OUT_M = 9;
// m clear round a probe a solid must leave (the line's points are 2 m apart: a post between two
// rows is still found)
const CLEAR_M = 1.1;
// the ground a car runs on: hard (the shoulder, a slip) and the verge's
const HARD = new Set(['tarmac', 'racetarmac', 'kerb', 'lab', 'broken', 'concrete', 'wood', 'wet']);
const SOFT = new Set(['grass', 'grassShort', 'grassLong', 'dirt', 'salt', 'saltlake', 'gravel']);

/** A point's near-side room, m past the lanes' near edge: the tarmac's, and all the ground's. */
export interface Strip { tar: number; clear: number }

/** The line's near side, as roadLine leaves it (ai/types.ts RacingLine.side). */
export interface SideRef {
  level: Level;
  mid: number;   // the line's middle, m off the road's centre line
  edge: number;   // the lanes' near edge, m off the line's middle (its road offset less mid)
  near: number;   // -1 / +1: the side it lies, in the road's terms as the line's normal
  dressedTo: number;   // m along the line probed up to (dressed)
  sBase: number;   // the road distance the line starts at, m
  shoulder: number;   // the hard shoulder's width, m (tarmac past it: a slip road)
  strips: (Strip | null)[];
}

/**
 * Whether a solid or a standing lamp post is within reach of a point.
 * @param x m
 * @param y m
 * @returns true when one is
 */
function solidAt(x: number, y: number): boolean {
  const found = solidsNear(x, y, CLEAR_M);
  if (!found) return true;
  for (const solid of found.solids) {
    const box = solidBox(solid), reach = box.r ?? Math.hypot(box.w, box.h) / 2;
    if (Math.hypot(box.x - x, box.y - y) < reach + CLEAR_M) return true;
  }
  for (const lamp of found.lamps) {
    if (lamp.down) continue;
    if (Math.hypot(lamp.x - x, lamp.y - y) < CLEAR_M + 0.3) return true;
  }
  return false;
}

/**
 * One point's strip, probed out from the lanes' near edge.
 * @param side the line's near side
 * @param point the line's point
 * @param sBase the road distance the line starts at, m
 * @returns its strip
 */
function probe(side: SideRef, point: LinePoint, sBase: number): Strip {
  const { level, edge, near, mid } = side;
  let tar = 0, clear = 0, onTar = true;
  for (let out = PROBE_M / 2; out < PROBE_OUT_M; out += PROBE_M) {
    const off = edge + near * out;
    const x = point.x + point.nx * off, y = point.y + point.ny * off;
    if (solidAt(x, y) || !vergeRoom(level as unknown as HwLevel, point.dist + sBase, mid + off)) {
      break;
    }
    const ground = groundSurfaceAt(x, y).id;
    const hard = HARD.has(ground);
    if (!hard && !SOFT.has(ground)) break;
    onTar &&= hard;
    clear = out + PROBE_M / 2;
    if (onTar) tar = clear;
  }
  return { tar, clear };
}

/**
 * A line point's near-side strip (probed the first time it is asked), or null past the stretch
 * dressed.
 * @param side the line's near side
 * @param pts the line's points
 * @param idx the point
 * @param sBase the road distance the line starts at, m
 * @returns the strip, or null
 */
export function stripAt(side: SideRef, pts: LinePoint[], idx: number,
  sBase: number): Strip | null {
  const point = pts[idx];
  if (!point || point.dist > side.dressedTo) return null;
  return side.strips[idx] ??= probe(side, point, sBase);
}
