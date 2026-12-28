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

// WHAT A STREET WIN PAYS (owner 12-28: "prize money jumps ... it should ramp throughout, maybe with
// tiny boosts at rep point markers"): one small table. The win is its start plus the climb to the
// top by a power of the share of the way to the top rank (a slow rise early, the steeper part late),
// times a boost that begins at each rank's mark and fades to nothing by the next one. The last mark's
// boost stays (the pay never falls as rep rises).
export const STREET_WIN = { start: 790, top: 87500, topRep: 1350, power: 3.5,
  boost: 0.04, marks: [150, 400, 700, 900, 1100, 1350] };

/**
 * What a street win pays at a rep, before the race's length, field and mood.
 * @param rep the player's rep
 * @returns pounds
 */
export function streetWinAt(rep: number): number {
  const { start, top, topRep, power, boost, marks } = STREET_WIN;
  const base = start + (top - start) * (Math.min(topRep, Math.max(0, rep)) / topRep) ** power;
  const index = marks.filter((mark) => rep >= mark).length - 1;
  if (index < 0) return base;
  const next = marks[index + 1];
  const fade = next === undefined ? 1 : 1 - (rep - marks[index]) / (next - marks[index]);
  return base * (1 + boost * fade);
}
