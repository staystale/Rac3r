// story/eventsave.ts - WHAT THE SAVE KEEPS OF THE STORY CHAMPIONSHIPS (?storyevents; docs/specs/
// story-events-table.md section 4): one record per event id with the season, whether this
// season's fee is paid, the rep the field was dealt at, each round's place and RAC3R points, the
// best place ever per round (rep is earned once), the best and the last finish of the whole series,
// a hill or stage round's best time, whether the series bonus was taken, and the
// rivals' season points by driver. Parsed defensively from anything (an old save has none; a
// pasted code may hold anything), every list capped. No DOM: node tests it
// (tools/storysavecheck.mjs).

/** One championship in the save. */
export interface EventRecord {
  season: number;   // 1 on first entry, 2+ on a re-run
  paid: boolean;   // this season's fee is taken
  dealt: number;   // the rep the field and the pay were dealt at (set when the fee was paid)
  places: number[];   // this season by round: the place, 0 = skipped or did not finish
  pts: number[];   // this season by round: RAC3R points (0 for a skipped round)
  best: number[];   // the best place EVER by round (0 = never finished it)
  bonus: boolean;   // this season's series bonus is taken (or forfeited)
  rv: number[];   // the rivals' season points by driver slot
  top?: number; last?: number;   // the series: the best finish ever, the last season's (none yet)
  times?: number[];   // hill climbs and stages: the best time ever by round, ms (0 = none)
  // ?trophyset: this season by round, a diamond round (story/diamond.ts); none = no round yet
  dia?: boolean[];
  // ?onecard: the uid of the owned car the season is run in (set when a round starts; the car is
  // locked once a round has counted)
  carUid?: string;
  four?: boolean;   // ?statlimits: this season was entered under the four limits
  own?: boolean;   // ?ownlimits: this season was entered under each car's own limits
  fit?: boolean;   // ?classfit: this season was entered with the cars in their new classes
}

// the most events a save keeps a record of, rounds an event may have, rivals a field may have
export const EVENTS_KEPT = 60, ROUNDS_KEPT = 12, RIVALS_KEPT = 24;
// the largest season, place and points a record may hold (a pasted code cannot hold more)
const SEASON_MAX = 999, PLACE_MAX = 99, POINTS_MAX = 99999, REP_MAX = 99999999;
// the longest time kept, ms (a day)
const TIME_MAX = 86400000;
const ID_SHAPE = /^[a-z0-9-]{1,40}$/;
const CAR_UID_SHAPE = /^[A-Za-z0-9_-]{1,40}$/;

/**
 * A list of whole numbers from anything: junk dropped, each clamped, the list capped.
 * @param value the parsed list
 * @param top the largest number kept
 * @param cap the most numbers kept
 * @returns the numbers
 */
function toNumbers(value: unknown, top: number, cap: number): number[] {
  return (Array.isArray(value) ? value : []).filter((each): each is number =>
    Number.isInteger(each) && each >= 0).slice(0, cap).map((each) => Math.min(top, each));
}

/**
 * The flags that say which limits a season was entered under.
 * @param data the stored record
 * @returns the flags that are set
 */
function limitFlags(data: Record<string, unknown>): { four?: true; own?: true; fit?: true } {
  return { ...(data.four === true ? { four: true as const } : {}),
    ...(data.own === true ? { own: true as const } : {}),
    ...(data.fit === true ? { fit: true as const } : {}) };
}

/**
 * One championship's record from anything.
 * @param value the parsed record
 * @returns the record, or undefined when it is not one
 */
function toRecord(value: unknown): EventRecord | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const data = value as Record<string, unknown>;
  const season = Number.isInteger(data.season) ? Math.max(1, Math.min(SEASON_MAX,
    data.season as number)) : 1;
  const places = toNumbers(data.places, PLACE_MAX, ROUNDS_KEPT);
  const top = toNumbers([data.top], PLACE_MAX, 1)[0] ?? 0;
  const last = toNumbers([data.last], PLACE_MAX, 1)[0] ?? 0;
  const times = toNumbers(data.times, TIME_MAX, ROUNDS_KEPT);
  const dia = (Array.isArray(data.dia) ? data.dia : []).slice(0, ROUNDS_KEPT)
    .map((each) => each === true);
  return { season, paid: data.paid === true,
    dealt: toNumbers([data.dealt], REP_MAX, 1)[0] ?? 0, places,
    pts: toNumbers(data.pts, POINTS_MAX, ROUNDS_KEPT).slice(0, places.length),
    best: toNumbers(data.best, PLACE_MAX, ROUNDS_KEPT), bonus: data.bonus === true,
    rv: toNumbers(data.rv, POINTS_MAX, RIVALS_KEPT),
    ...(Array.isArray(data.dia) ? { dia } : {}), ...limitFlags(data),
    ...(typeof data.carUid === 'string' && CAR_UID_SHAPE.test(data.carUid)
      ? { carUid: data.carUid } : {}),
    ...(top ? { top } : {}), ...(last ? { last } : {}), ...(times.length ? { times } : {}) };
}

/**
 * The championship records from anything: only well-formed ids, at most EVENTS_KEPT.
 * @param value the parsed field
 * @returns the records, or undefined when there are none
 */
export function toEvents(value: unknown): Record<string, EventRecord> | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const out: Record<string, EventRecord> = {};
  for (const [eventId, each] of Object.entries(value as Record<string, unknown>)) {
    if (Object.keys(out).length >= EVENTS_KEPT) break;
    const record = ID_SHAPE.test(eventId) ? toRecord(each) : undefined;
    if (record) out[eventId] = record;
  }
  return Object.keys(out).length ? out : undefined;
}

/**
 * A fresh season's record (the best places, finishes and times carry over).
 * @param season the season, 1 or more
 * @param old the season before, if there was one
 * @returns the record, the fee not yet paid
 */
export const freshRecord = (season: number, old?: EventRecord): EventRecord => ({
  season, paid: false, dealt: 0, places: [], pts: [], best: [...old?.best ?? []], bonus: false,
  rv: [], dia: [], ...(old?.top ? { top: old.top } : {}), ...(old?.last ? { last: old.last } : {}),
  ...(old?.times ? { times: [...old.times] } : {}) });
