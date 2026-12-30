// rosterrow.ts - THE RACE VERSIONS' ROWS, AND A CAR'S ROW OF THE ROSTER BY ITS ID, looked up
// instead of searched for: working out an event's limits for a car asks for rows thousands of
// times.
import { ROSTER } from './cars.ts';
import type { RosterRow } from './cars.ts';
import { BATCH3_RALLY } from './newcars4.ts';
import { BATCH4_RALLY } from './newcars5.ts';
import { BATCH13_RALLY } from './newcars19.ts';
import { BATCH14_RALLY } from './newcars21.ts';
import { BATCH15_RALLY } from './newcars22.ts';
import { BATCH16_RALLY } from './newcars23.ts';
import { BATCH17_RALLY } from './newcars25.ts';
import { BATCH18_RALLY } from './newcars26.ts';
import { BATCH18_RALLY2 } from './newcars27.ts';
import { BATCH18_BTCC } from './newcars28.ts';
import { BATCH18_GT3 } from './newcars29.ts';
import { BATCH19_RALLY } from './newcars31.ts';
import { BATCH19B_RALLY } from './newcars33.ts';
import { BATCH19C_RALLY } from './newcars34.ts';
import { BATCH18_RX } from './newcars30.ts';
import { BATCH19_RACE } from './newcars32.ts';

const ROWS = new Map<string, RosterRow>();
let counted = -1;

/**
 * A roster car's row.
 * @param rosterId the roster id
 * @returns the row (its first, as in the roster's order), or undefined for no such car
 */
export function rosterRowOf(rosterId: string): RosterRow | undefined {
  if (counted !== ROSTER.length) {
    counted = ROSTER.length;
    ROWS.clear();
    for (const row of ROSTER) if (!ROWS.has(row.id)) ROWS.set(row.id, row);
  }
  return ROWS.get(rosterId);
}

/** @returns every race row (a race version's: its own row, newcars4.ts ... newcars34.ts) */
export const raceRows = (): RosterRow[] => [...BATCH3_RALLY, ...BATCH4_RALLY, ...BATCH13_RALLY,
  ...BATCH14_RALLY, ...BATCH15_RALLY, ...BATCH16_RALLY, ...BATCH17_RALLY,
  ...BATCH18_RALLY, ...BATCH18_RALLY2, ...BATCH18_BTCC,
  ...BATCH18_GT3, ...BATCH18_RX, ...BATCH19_RALLY, ...BATCH19B_RALLY, ...BATCH19_RACE,
  ...BATCH19C_RALLY];
