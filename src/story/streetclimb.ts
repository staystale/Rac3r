// story/streetclimb.ts - STREET RACES CLIMB WITH YOUR RANK (?streetclimb; owner 12-28: "yes":
// rivals by the player's rank, a range of ranks in every field, prizes an even climb). Two pure
// curves: where the street field stands on the climb (its centre and its reach), and what a
// street win pays. The events' money (payout.ts) and their fields (fieldblend.ts) are not touched:
// the field never goes beyond what the events' climb gives at the same rep. No DOM: node tests
// it (tools/streetclimbcheck.mjs).

/** What the events' field stands at, at a rep: the front's point and the slowest's. */
export interface EventStep { front: number; slowest: number }

/** Where a street field stands on the climb: its centre and the slowest and quickest driver. */
export interface StreetRange { centre: number; least: number; most: number }

// the rep the street field has caught up with the events' middle at (before it, a share of it)
const CATCH_UP_REP = 400;
// from rep 700 the centre is read from the player's ranks, [rep, climb]: the rank starts of the
// agreed ranks (story/ranks.ts RANKS) a step apart, each below the events' middle
const TOP_CENTRE: [number, number][] = [[700, 0.74], [900, 1], [1100, 1.3], [1350, 1.6]];
// the reach each way of the centre below rep 700 (one rank, as every street field had); from there
// the field's least and most are read from the ranks: [rep, least, most] on the climb, the player's
// rank and the one under it for most of the field, a few of the one above
const TOP_REACH: [number, number, number][] = [[700, 0.68, 0.99], [900, 0.86, 1.5],
  [1100, 1.05, 1.92], [1350, 1.45, 1.98]];
const REACH = 0.15;

/** A straight line through rows of [rep, ...values], held flat past the last row. */
function between(rows: readonly (readonly number[])[], rep: number): number[] {
  if (rep >= rows[rows.length - 1][0]) return rows[rows.length - 1].slice(1);
  const index = Math.max(1, rows.findIndex((row) => rep <= row[0]));
  const low = rows[index - 1], high = rows[index], along = (rep - low[0]) / (high[0] - low[0]);
  return low.slice(1).map((value, i) => value + (high[i + 1] - value) * along);
}

/**
 * Where a street field stands on the climb (0 the beginners' floor, 1 the chosen difficulty, 2
 * the next): never beyond the events' front at the same rep.
 * @param rep the rep it was dealt at
 * @param step the events' field at that rep (fieldblend.ts fieldStepAt)
 * @returns the centre, and the slowest and quickest driver
 */
export function streetRangeAt(rep: number, step: EventStep): StreetRange {
  const middle = (step.front + step.slowest * step.front) / 2;
  const [top] = between(TOP_CENTRE, rep);
  if (rep < TOP_CENTRE[0][0]) {
    const centre = middle * Math.min(1, rep / CATCH_UP_REP);
    return { centre, least: Math.max(0, centre - REACH),
      most: Math.min(step.front, centre + REACH) };
  }
  const [least, most] = between(TOP_REACH, rep);
  return { centre: Math.min(top, middle), least, most: Math.min(step.front, most) };
}

// what a street win pays, on a smooth curve: pounds at the start and at the top (the end of the
// ranks), and how fast the climb steepens (the curve's log is a straight rise plus a bend)
const WIN_START = 720, WIN_TOP = 87500, WIN_FROM_REP = 5, WIN_TOP_REP = 1350;
const WIN_EARLY_RISE = 0.0016;

/**
 * What a street win pays at a rep, before the race's length, field and mood.
 * @param rep the player's rep
 * @returns pounds
 */
export function streetWinAt(rep: number): number {
  const along = Math.min(WIN_TOP_REP, Math.max(WIN_FROM_REP, rep)) - WIN_FROM_REP;
  const span = WIN_TOP_REP - WIN_FROM_REP, whole = Math.log(WIN_TOP / WIN_START);
  const bend = (whole - WIN_EARLY_RISE * span) / (span * span);
  return WIN_START * Math.exp(WIN_EARLY_RISE * along + bend * along * along);
}
