// ai/hwFlow.ts: the highway race's flow steps (highwayrace.ts createHwFlow): the CATCH THEM /
// PULLING AWAY countdown step by step, your position, and the final results table.
import { FIX } from "../core/fixes.ts";
import type { HwCtx, HwEntry, HwFlow, HwRow } from "./hwFlowTypes.ts";

const GRACE = 2;

// LAST ROAD POSITION (owner: "pulling away appears even when not in first place sometimes").
// MEASURED (tools/scratch/_pullaway.mjs): a rival with no road frame - reset (one step) or off
// the road (a wreck in a field: for as long as it is there) - read as -Infinity, BEHIND you, so
// PULLING AWAY ran while it was ahead; and the GRACE kept PULLING AWAY up 2 s after a rival
// passed you. A rival keeps its last road position, and only CATCH THEM has GRACE.

/**
 * How far up the road an entry is: its road frame's, else its last known, else -Infinity
 * (before it ever had a road frame).
 * @param entry the racer
 * @returns road distance, m
 */
export const sOf = (entry: HwEntry) => (entry.car._hwf ? entry.car._hwf.s
  : entry.lastS ?? -Infinity);

/**
 * Keeps each racer's last road position, once a step before the flow reads them.
 * @param entries the racers
 */
export function noteRoadPositions(entries: HwEntry[]): void {
  for (const entry of entries) if (entry.car._hwf) entry.lastS = entry.car._hwf.s;
}

/** Your position: 1 + the racers ahead of you. */
export function order(ctx: HwCtx) {
  const entries = ctx.entries, myEntry = entries.find((entry) => entry.player);
  return myEntry ? 1 + entries.filter((entry) =>
    entry !== myEntry && sOf(entry) > sOf(myEntry)).length : 1;
}

/**
 * The race is over: the results table - those over the finish line first, by their time,
 * then by how far up the road - and your place.
 * @param ctx the flow's context
 * @param why how it ended: 'away' (the getaway), 'finish' (you crossed the line), 'time',
 *   'busted' (the police stopped you: ?ticketlog, nobody has a place, 0)
 */
export function endRace(ctx: HwCtx, why = 'away') {
  const flow = ctx.flow, sRef = ctx.sRef;
  flow.state = 'done';
  flow.endT = flow.t;
  flow.cdKind = null;
  flow.endWhy = why;
  const rows: HwRow[] = ctx.entries.map((entry) => ({ car: entry.car, player: entry.player,
    num: entry.car.num || 1, paint: entry.car.spec.paint, s: sOf(entry),
    dist: Math.max(0, sOf(entry) - sRef),
    bill: Math.round(entry.car.dmgBill || 0), time: entry.doneT ?? flow.t,
    total: entry.doneT ?? flow.t, penalty: 0, est: false, best: null, laps: 0,
    done: entry.doneT ?? null }));
  // (Infinity - Infinity is NaN, falsy: two not over the line go by the road)
  rows.sort((first, second) => (first.done ?? Infinity) - (second.done ?? Infinity)
    || second.s - first.s);
  const isPlaced = !(FIX.ticketlog && why === 'busted');
  rows.forEach((row, i) => {
    row.pos = isPlaced ? i + 1 : 0;
    row.gapM = rows[0].s - row.s;
    row.gap = row.done != null && rows[0].done != null ? row.done - rows[0].done : 0;
  });
  flow.results = rows;
  flow.myPlace = (rows.find((row) => row.player) || {}).pos;
  flow.flags.push(flow.t);
}

/**
 * The finish: each racer over the line gets its time; the race ends as YOU cross it
 * (the rest placed by the road), or when the clock runs out.
 * @param ctx the flow's context
 * @returns true when the race has ended
 */
export function atFinish(ctx: HwCtx): boolean {
  const flow = ctx.flow, finish = flow.finish;
  if (!finish) return false;
  if (finish.t && flow.t >= finish.t) {
    endRace(ctx, 'time');
    return true;
  }
  if (finish.s == null) return false;
  for (const entry of ctx.entries) {
    if (entry.doneT == null && sOf(entry) >= finish.s) entry.doneT = flow.t;
  }
  if (!ctx.entries.some((entry) => entry.player && entry.doneT != null)) return false;
  endRace(ctx, 'finish');
  return true;
}

// m: PULLING AWAY counts only with every rival at least this far behind along the road, and off
// the screen (a wide phone sees only about 70 m back)
const GETAWAY_LEAD_M = 150;

/**
 * Which countdown is due: 'ahead' (CATCH THEM), 'behind' (PULLING AWAY) or null.
 * CATCH THEM only when you are LAST and even the SLOWEST rival is off screen ahead (user,
 * "the catch them / loosing them warnings and timers should only show if the
 * slowest ai has passed you / is going off screen ahead, otherwise you should be free to
 * race"). While any rival is behind you or on screen there is no clock. (A story-mode time /
 * distance limit can come later.)
 */
export function dueKind(ctx: HwCtx, myS: number, rivals: HwEntry[], top: HwEntry) {
  const visible = ctx.visible;
  return rivals.every((entry) =>
    sOf(entry) > myS + 5) && !visible(top.car) ? 'ahead' : rivals.every((entry) =>
    sOf(entry) < myS - GETAWAY_LEAD_M && !visible(entry.car)) ? 'behind' : null;
}

/**
 * GRACE (requirement: catch them timer never seems to time out it fails to count down;
 * MEASURED in tools/_flowtest: a rival dipping back on screen at the edge for a moment - a
 * bend, the zoom breathing - set the clock back to the full HW_CATCH every time). A running
 * clock now survives up to GRACE s of the condition dropping; only staying back in touch longer
 * cancels it.
 */
export function withGrace(flow: HwFlow, kind: string | null, dt: number) {
  if (kind) flow.lostT = 0;
  else if (flow.cdKind === 'ahead' && (flow.lostT = (flow.lostT || 0) + dt) < GRACE) {
    kind = flow.cdKind;
  }
  return kind;
}
