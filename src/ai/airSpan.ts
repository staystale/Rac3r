// ai/airSpan.ts: WHERE A CAR IS IN THE AIR, for the speed plan. A kicker (a ramp bump) throws a
// car over the gap to a landing table (a table bump) in its line; while it flies its brakes do
// nothing, but the plan's backward pass credited full braking over those metres, so a car came
// down 5-6 m/s over the plan and met the hairpin 45 m on (Nitrous Nook, MEASURED: 28 m/s down,
// the plan 22 and 8.7 at the hairpin; the stretch past a landing needed 7 m/s2, the car has 5.7).
import type { Bump } from "../world/types.ts";
import type { PathPoint } from "./types.ts";

// m: how far ahead of a kicker a landing table's centre may be to belong to it
const FLIGHT_MAX_M = 120;
// the share of a landing table's length, past its centre, where a car comes down (MEASURED on
// Nitrous Nook: a rally-4x4 at 29 m/s lands 7 m before the far end of a 30 m table)
const LANDING_SHARE = 0.25;
// m: the sideways slack round a kicker's width, and the cosine a path point's heading must have
// with the kicker's way to be counted as flying that way
const SIDE_SLACK_M = 1.5, HEADING_COS = 0.5;

/**
 * The path points flown over: from each kicker's lip to where a car comes down on the landing
 * table lying ahead of it (the plan may not count on braking there).
 * @param pts the path's points
 * @param bumps the level's bumps
 * @returns 1 at a point in the air, or null when the level has no kicker with a table
 */
export function airFlags(pts: PathPoint[], bumps: Bump[]): Uint8Array | null {
  let flags: Uint8Array | null = null;
  for (const ramp of bumps) {
    if (ramp.kind !== "ramp") continue;
    const table = tableBeyond(ramp, bumps);
    if (!table) continue;
    const way = ramp.rot ?? 0, wayX = Math.cos(way), wayY = Math.sin(way);
    const fromM = (ramp.len ?? 0) / 2, toM = lengthAlong(ramp, table, wayX, wayY)
      + (table.len ?? 0) * LANDING_SHARE, halfWidth = (ramp.wid ?? 0) / 2 + SIDE_SLACK_M;
    for (let i = 0; i < pts.length; i++) {
      const along = (pts[i].x - ramp.x) * wayX + (pts[i].y - ramp.y) * wayY;
      const side = -(pts[i].x - ramp.x) * wayY + (pts[i].y - ramp.y) * wayX;
      const heading = Math.cos(pts[i].h) * wayX + Math.sin(pts[i].h) * wayY;
      if (along < fromM || along > toM || Math.abs(side) > halfWidth
        || heading < HEADING_COS) continue;
      flags ??= new Uint8Array(pts.length);
      flags[i] = 1;
    }
  }
  return flags;
}

/**
 * The distance from a kicker's centre to a table's centre along the kicker's way, m.
 * @param ramp the kicker
 * @param table the table
 * @param wayX the way's x
 * @param wayY the way's y
 * @returns metres
 */
function lengthAlong(ramp: Bump, table: Bump, wayX: number, wayY: number): number {
  return (table.x - ramp.x) * wayX + (table.y - ramp.y) * wayY;
}

/**
 * The landing table in front of a kicker: the same width of road, ahead, within FLIGHT_MAX_M.
 * @param ramp the kicker
 * @param bumps the level's bumps
 * @returns the table, or null
 */
function tableBeyond(ramp: Bump, bumps: Bump[]): Bump | null {
  const way = ramp.rot ?? 0, wayX = Math.cos(way), wayY = Math.sin(way);
  let found: Bump | null = null, foundAlong = Infinity;
  for (const bump of bumps) {
    if (bump.kind !== "table") continue;
    const along = lengthAlong(ramp, bump, wayX, wayY);
    const side = -(bump.x - ramp.x) * wayY + (bump.y - ramp.y) * wayX;
    if (along <= 0 || along > FLIGHT_MAX_M || Math.abs(side) > (ramp.wid ?? 0) / 2
      || along >= foundAlong) continue;
    found = bump;
    foundAlong = along;
  }
  return found;
}
