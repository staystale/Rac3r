// story/homes.ts - THE HOMES TABLE (?storyhub; docs/specs/story-hub.md): each home, the rep it
// needs and the cars it holds, in one small table the hub's caption and its NEXT HOME bar read. The
// rep steps are the owner's (late and rare): change them here and the hub follows. Pure data.
import { ROSTER } from '../cars.ts';
import { SCANYAH_TRAILER } from '../newcars.ts';
import { TRACTOR_IDS } from '../physics/trailer.ts';

/** One home: its words, the plot caption, the rep it opens at and the cars it holds. */
export interface Home {
  id: string;
  name: string;
  caption: string;   // the line under the scene: what it is and where
  rep: number;       // the rep it opens at (0: the start home)
  cars: number;      // the cars it holds (the first home holds one)
  rack: number;      // the tyre sets its rack holds (?storymoney; PROPOSALS: the owner may change)
}

export const HOMES: Home[] = [
  { id: 'caravan', name: 'STATIC CARAVAN', caption: 'STATIC CARAVAN · PLOT 14',
    rep: 0, cars: 1, rack: 20 },
  { id: 'flat', name: 'FLAT', caption: 'FLAT · 1 STREET BAY',
    rep: 200, cars: 1, rack: 30 },
  { id: 'terrace', name: 'TERRACED HOUSE', caption: 'TERRACED HOUSE',
    rep: 400, cars: 2, rack: 40 },
  { id: 'semi', name: 'SEMI WITH A DRIVE', caption: 'SEMI WITH A DRIVE',
    rep: 600, cars: 2, rack: 50 },
  { id: 'detached', name: 'DETACHED + GARAGE', caption: 'DETACHED + GARAGE',
    rep: 800, cars: 4, rack: 75 },
  { id: 'mansion', name: 'MANSION + GATES', caption: 'MANSION + GATES',
    rep: 1000, cars: 8, rack: 100 },
];

/**
 * The home the player lives in: the best one their rep opens, or the start one when no move was
 * made (stage 1 of the hub: always the caravan; moving is the player's choice, later).
 * @returns the start home
 */
export const startHome = (): Home => HOMES[0];

/**
 * The next home up and the rep bar toward it.
 * @param rep the player's rep
 * @returns the next home (null at the top) and the bar's numbers
 */
export function nextHome(rep: number): { home: Home | null; have: number; need: number } {
  const home = HOMES.find((entry) => entry.rep > rep) ?? null;
  return { home, have: Math.min(rep, home ? home.rep : rep), need: home ? home.rep : rep };
}

// m: the room left round a parked vehicle at each end of its pitch
const END_ROOM_M = 2, KINGPIN_OVERLAP_M = 1;

/**
 * The longest vehicle you can buy, as parked: the longest single vehicle or the longest tractor
 * with the trailer (the kingpin sits over the tractor's rear; the only trailer is the Scanyah's),
 * m. The pitch is sized from it, so any vehicle fits.
 * @returns metres
 */
export function longestVehicleM(): number {
  const tractors = ROSTER.filter((row) => TRACTOR_IDS.includes(row.id));
  const tractorM = tractors.reduce((most, row) => Math.max(most, row.len), 0);
  const single = ROSTER.reduce((most, row) => Math.max(most, row.len), 0);
  return Math.max(single, tractorM + SCANYAH_TRAILER.len - KINGPIN_OVERLAP_M);
}

/** The vehicle's room on the pitch: the longest vehicle and the room at its ends, m. */
export const pitchRoomM = (): number => Math.ceil(longestVehicleM()) + 2 * END_ROOM_M;
