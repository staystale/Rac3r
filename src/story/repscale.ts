// story/repscale.ts - THE REP SCALE (?repladder; owner 12-26: "rep climbs slightly too fast ...
// events should only unlock after you've completed most of the lower end events"): the ONE table
// that says how far along the career a rep is. Everything balanced against the career - prizes,
// fees, rivals, start places, race lengths, roads, the loan limit - was tuned on the first scale,
// 0 to 1000 as the ladder's first points had it. They read careerPoint(rep), so when the points
// here move, all of them move together and an early event keeps its early pay and rivals however
// long you spend on its step. Pure: no save, no DOM; node tests it (tools/repscalecheck.mjs).
import { FIX } from '../core/fixes.ts';
import { balanceRep } from './repfloor.ts';

/**
 * The ladder's points: [the point of the career, the rep it comes at]. THE OWNER'S TO CHANGE. The
 * names are the rungs of story/eventladder.ts.
 */
export const REP_POINTS: Record<string, [number, number]> = {
  ards: [20, 100], big: [100, 350], local: [150, 500], regional: [300, 600],
  national: [400, 700], gt: [500, 750], wrc: [600, 800], top: [800, 900],
};
// the end of the career is the same rep on both scales
const END = 1000;
const LINE: [number, number][] = [[0, 0], ...Object.values(REP_POINTS), [END, END]];
// the reps worked out between the ladder's points are rounded to this
const REP_ROUND = 10;
// the share of the old rep a street race gives with ?earlyevents (the highway runs keep a half)
const STREET_SHARE = 0.75;

/**
 * A value read off the table, in straight lines between its points; past the end it runs on.
 * @param value the value to look up
 * @param from the column it is in: 0 the career's point, 1 the rep
 * @returns the other column's value
 */
function readLine(value: number, from: 0 | 1): number {
  const into = from ? 0 : 1;
  if (value <= 0 || value >= END) return value;
  const index = LINE.findIndex((row) => value <= row[from]);
  const low = LINE[index - 1], high = LINE[index];
  return low[into] + (high[into] - low[into]) * (value - low[from]) / (high[from] - low[from]);
}

/**
 * How far along the career a rep is, on the scale the career was balanced on.
 * @param rep the player's rep, or the rep an event opens at
 * @returns 0 the start .. 1000 the end game
 */
export const careerPoint = (rep: number): number => (FIX.repladder
  ? readLine(balanceRep(rep), 1) : balanceRep(rep));

/**
 * The rep a point of the career comes at (for the numbers written on the first scale).
 * @param point the point, 0 to 1000
 * @returns the rep, a round number
 */
export const repAtPoint = (point: number): number => (FIX.repladder
  ? Math.round(readLine(point, 0) / REP_ROUND) * REP_ROUND : point);

/**
 * The rep a street race or a highway run gives, half of what it was with ?repladder: they are
 * always on offer, so they must not climb the ladder in place of the events. A loss stays whole.
 * @param rep the rep by the old rule
 * @returns the rep given, at least 1 for any gain
 */
export const offTrackRep = (rep: number): number => (FIX.repladder && rep > 0
  ? Math.max(1, Math.round(rep / 2)) : rep);

/**
 * The rep a street race gives: three quarters of the rep by the old rule with ?earlyevents (a win
 * 5 to 8), else offTrackRep's half. The highway runs keep offTrackRep. A loss stays whole.
 * @param rep the rep by the old rule
 * @returns the rep given, at least 1 for any gain
 */
export const streetRep = (rep: number): number => (FIX.earlyevents && rep > 0
  ? Math.max(1, Math.round(rep * STREET_SHARE)) : offTrackRep(rep));
