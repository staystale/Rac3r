// game/rollbend.ts - THE FORMATION'S PACE THROUGH THE BENDS (?rollstart2; owner 12-08: lorries
// "roll over" in the formation). MEASURED (tools/scratch/_rollprobe.mjs): the oval's marker carried
// the field round its last bend at the full 16 m/s, about 0.65 g across, and every trailer type
// went over in it (7-10 s in, with the switch off or on) - a loaded semi-trailer lifts at 0.45 g
// (physics/trailroll.ts TRAILER_TIP_G). Here the marker's speed along the road is CAPPED by the
// bend: for every body in the field - the player's cab and trailer, each AI car - the sideways
// acceleration it would feel there (its own column and place in the formation, the speed it is
// carried at) must stay under LIMIT_SHARE of its tip point (physics/tip.ts tipPoint, the number the
// game's own tip test uses). The marker eases down into the bend and back up out of it at
// the build-up's own rate (no step in the speed), so nothing jerks; the line and the green stay
// where they were, the green's time is the later one the slower bend gives (the pre-roll under the
// loading cover starts that much earlier: game/rollpreroll.ts). A field with no body near its
// tip point (cars only) keeps the old curve: no table is made.
import { onTrackSmooth } from '../world/tyrewall.ts';
import { tipPoint } from '../physics/tip.ts';
import { towTipPoint } from '../physics/trailer.ts';
import { GRID_STEP, gridColumn } from './grid.ts';
import { slotBackM } from './gridlen.ts';
import { shared, game } from './state.ts';
import type { Subtrack } from '../world/types.ts';
import type { MarkerTable } from './state.ts';

// the share of its tip point a body's sideways acceleration may reach in the formation (a trailer's
// 0.45 g: 0.27 g)
export const LIMIT_SHARE = 0.6;
// m between the table's rows
const ROW_M = 1;
// m of road each side of a row the body's turn is read over
const READ_M = 0.5;

/** A body of the field the pace must be safe for: its tip point (m/s2) and its grid slot. */
interface TipBody { tip: number; slot: number }

/**
 * The bodies of the field: the player's cab and its trailer, the AI cars.
 * @returns the bodies with their tip points and slots
 */
function fieldBodies(): TipBody[] {
  const mySlot = shared.gridSlot || 0, bodies: TipBody[] = [];
  bodies.push({ tip: tipPoint(game.car), slot: mySlot });
  const trailerTip = towTipPoint(game.car);
  if (trailerTip !== null) bodies.push({ tip: trailerTip, slot: mySlot });
  for (const entry of game.ai) {
    bodies.push({ tip: tipPoint(entry.car), slot: entry.car._slot || 0 });
  }
  return bodies;
}

/**
 * The sideways acceleration a body in a slot feels per (marker speed)^2 at a marker distance, 1/m:
 * the speed it is carried at (the marker's, times the road it covers in a metre of the marker's)
 * times the turn rate that gives.
 * @param sub the lap
 * @param markS the marker's distance along the lap, m
 * @param slot the body's slot
 * @returns a = this x v^2
 */
function demandAt(sub: Subtrack, markS: number, slot: number): number {
  const back = slotBackM(slot, GRID_STEP), column = gridColumn(slot);
  const near = onTrackSmooth(sub, markS - back - READ_M, column);
  const fromX = near.x, fromY = near.y, fromHeading = near.h;
  const far = onTrackSmooth(sub, markS - back + READ_M, column);
  const turn = Math.atan2(Math.sin(far.h - fromHeading), Math.cos(far.h - fromHeading));
  return Math.hypot(far.x - fromX, far.y - fromY) / (2 * READ_M) * Math.abs(turn) / (2 * READ_M);
}

/**
 * The marker's speed cap along the road (m/s a row): the pace, or what keeps every body under its
 * limit in the bend it is in.
 * @param sub the lap
 * @param poleD the marker's start, m along the lap
 * @param rows the number of rows less one
 * @param stepM m between rows
 * @param pace the pace, m/s
 * @returns the caps
 */
function bendCaps(sub: Subtrack, poleD: number, rows: number, stepM: number, pace: number) {
  const caps = new Float64Array(rows + 1).fill(pace);
  for (const body of fieldBodies()) {
    const limit = LIMIT_SHARE * body.tip;
    for (let row = 0; row <= rows; row++) {
      const demand = demandAt(sub, poleD + row * stepM, body.slot);
      if (demand > 1e-9) caps[row] = Math.min(caps[row], Math.sqrt(limit / demand));
    }
  }
  return caps;
}

/**
 * The marker's speed table along the road: from rest, the build-up rate up, the caps, and down
 * into a bend at the same rate (the speed squared moves by 2 a ds a row).
 * @param sub the lap
 * @param poleD the marker's start, m along the lap
 * @param lineM m from there to the line
 * @param pace the pace, m/s
 * @param accel the build-up and the way down, m/s2
 * @returns the table, or null when no bend holds the pace down (the old curve stands)
 */
export function bendTable(sub: Subtrack, poleD: number, lineM: number, pace: number,
  accel: number): MarkerTable | null {
  const rows = Math.max(2, Math.ceil(lineM / ROW_M)), stepM = lineM / rows;
  const caps = bendCaps(sub, poleD, rows, stepM, pace);
  if (Math.min(...caps) >= pace - 1e-6) return null;
  const speed = new Float64Array(rows + 1);
  for (let row = 1; row <= rows; row++) {
    speed[row] = Math.min(caps[row], Math.sqrt(speed[row - 1] ** 2 + 2 * accel * stepM));
  }
  for (let row = rows - 1; row >= 0; row--) {
    speed[row] = Math.min(speed[row], Math.sqrt(speed[row + 1] ** 2 + 2 * accel * stepM));
  }
  const dist = new Float64Array(rows + 1), time = new Float64Array(rows + 1);
  for (let row = 0; row <= rows; row++) dist[row] = poleD + row * stepM;
  for (let row = 1; row <= rows; row++) {
    time[row] = time[row - 1] + 2 * stepM / (speed[row - 1] + speed[row]);
  }
  return { t: time, s: dist, v: speed };
}

/**
 * The marker at a time on a table: speed linear in time inside a row (a constant build-up).
 * @param table the table
 * @param time s on the start's clock
 * @param out where the marker is put
 * @param out.s the distance
 * @param out.speed the speed
 * @param from the row to start looking at (the last one found: times only grow)
 * @returns the row found
 */
export function tableMarkerAt(table: MarkerTable, time: number, out: { s: number; speed: number },
  from: number): number {
  const last = table.t.length - 1;
  let row = Math.max(0, Math.min(from, last - 1));
  while (row > 0 && table.t[row] > time) row--;
  while (row < last - 1 && table.t[row + 1] <= time) row++;
  const span = table.t[row + 1] - table.t[row], along = Math.max(0, time - table.t[row]);
  if (time >= table.t[last]) {
    out.s = table.s[last] + table.v[last] * (time - table.t[last]);
    out.speed = table.v[last];
    return row;
  }
  const slope = (table.v[row + 1] - table.v[row]) / span;
  out.speed = table.v[row] + slope * along;
  out.s = table.s[row] + table.v[row] * along + 0.5 * slope * along * along;
  return row;
}
