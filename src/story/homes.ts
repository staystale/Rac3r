// story/homes.ts - THE HOMES TABLE (?storyhub; docs/specs/story-hub.md): each home, the rep it
// needs and the cars it holds, in one small table the hub's caption and its NEXT HOME bar read. The
// rep steps are the owner's (late and rare): change them here and the hub follows. Pure data.
import { ROSTER } from '../cars.ts';
import { SCANYAH_TRAILER } from '../newcars.ts';
import { FIX } from '../core/fixes.ts';
import { balanceRep } from './repfloor.ts';
import { TRACTOR_IDS } from '../physics/trailer.ts';

/** One home: its words, the plot caption, the rep it opens at and the cars it holds. */
export interface Home {
  id: string;
  name: string;
  caption: string;   // the line under the scene: what it is and where
  rep: number;       // the rep it opens at (0: the start home)
  cars: number;      // the cars it holds outside (?homecars; PROPOSALS: the owner may change)
  rack: number;      // the tyre sets its rack holds (?storymoney; PROPOSALS: the owner may change)
}

// the rep each home opens at, the flat first: the owner's; with ?repladder at the same points of
// the slower career
const HOME_REPS = FIX.repladder ? [500, 700, 800, 900, 1000] : [200, 400, 600, 800, 1000];

// PROPOSAL (cars): what physically fits at about 30 square metres a car with its aisle (the
// caravan: one row of ten along the hardstanding's north edge, clear of the caravan's decking;
// flat 16 street bays; terrace 24; semi 36 on the drive and the front; detached 60 and mansion
// 100 on a court). The rack sizes are as agreed.
export const HOMES: Home[] = [
  { id: 'caravan', name: 'STATIC CARAVAN', caption: 'STATIC CARAVAN · PLOT 14',
    rep: 0, cars: 10, rack: 20 },
  { id: 'flat', name: 'FLAT', caption: 'FLAT · 1 STREET BAY',
    rep: HOME_REPS[0], cars: 16, rack: 30 },
  { id: 'terrace', name: 'TERRACED HOUSE', caption: 'TERRACED HOUSE',
    rep: HOME_REPS[1], cars: 24, rack: 40 },
  { id: 'semi', name: 'SEMI WITH A DRIVE', caption: 'SEMI WITH A DRIVE',
    rep: HOME_REPS[2], cars: 36, rack: 50 },
  { id: 'detached', name: 'DETACHED + GARAGE', caption: 'DETACHED + GARAGE',
    rep: HOME_REPS[3], cars: 60, rack: 75 },
  { id: 'mansion', name: 'MANSION + GATES', caption: 'MANSION + GATES',
    rep: HOME_REPS[4], cars: 100, rack: 100 },
];

// THE CARSTLE (the top of the ladder, not in HOMES: it is only shown, ?homeshow=carstle): the
// proposals of docs/specs/home-scenes.md
export const CARSTLE: Home = { id: 'carstle', name: 'THE CARSTLE', caption: 'THE CARSTLE',
  rep: 1500, cars: 100, rack: 150 };

/**
 * The home the player lives in: the best one their rep opens, or the start one when no move was
 * made (stage 1 of the hub: always the caravan; moving is the player's choice, later).
 * ?homeshow=<id> shows another home, to look at it.
 * @returns the start home
 */
export const startHome = (): Home => [...HOMES, CARSTLE].find((home) => home.id
  === FIX.homeshow) ?? HOMES[0];

/**
 * The level id of a home's scene: the caravan park keeps 'storyhub', every other home is
 * 'storyhub-' and its id.
 * @param homeId the HOMES id (the player's home when none is given)
 * @returns the level id
 */
export const homeLevelId = (homeId: string = startHome().id): string =>
  (homeId === 'caravan' ? 'storyhub' : 'storyhub-' + homeId);

/**
 * Whether a level is a home's scene (the hub's levels: never raced, never listed).
 * @param levelId the level's id
 * @returns true for a home
 */
export const isHomeLevel = (levelId: string): boolean => levelId === 'storyhub'
  || levelId.startsWith('storyhub-');

/**
 * The next home up and the rep bar toward it.
 * @param rep the player's rep
 * @returns the next home (null at the top) and the bar's numbers
 */
export function nextHome(rep: number): { home: Home | null; have: number; need: number } {
  const from = balanceRep(rep);
  const home = HOMES.find((entry) => entry.rep > from) ?? null;
  return { home, have: Math.min(from, home ? home.rep : from), need: home ? home.rep : from };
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
