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
  cars: number;      // the cars it holds outside (?homecars; the owner's)
  rack: number;      // the tyre sets its rack holds (?storymoney; the owner's)
  price: number;     // pounds to buy it (?homebuy; the owner's, tools/homeprices.mjs)
  deposit: number;   // pounds paid now when a mortgage covers the rest
}

// the rep each home opens at, the flat first: the owner's; with ?repladder at the same points of
// the slower career
const HOME_REPS = FIX.repladder ? [500, 700, 800, 900, 1000] : [200, 400, 600, 800, 1000];

// PRICE AND DEPOSIT (the owner's): about ten of a mid-table finisher's pays at the rep the home
// opens at (tools/homeprices.mjs), half paid now, half by a mortgage (story/bank.ts MORTGAGE).
// CARS (the owner's): what physically fits at about 30 square metres a car with its aisle (the
// caravan: one row of ten along the hardstanding's north edge, clear of the caravan's decking;
// flat 16 street bays; terrace 24; semi 36 on the drive and the front; detached 60 and mansion
// 100 on a court). The rack sizes are as agreed.
export const HOMES: Home[] = [
  { id: 'caravan', name: 'STATIC CARAVAN', caption: 'STATIC CARAVAN · PLOT 14',
    rep: 0, cars: 10, rack: 20, price: 0, deposit: 0 },
  { id: 'flat', name: 'FLAT', caption: 'FLAT',
    rep: HOME_REPS[0], cars: 16, rack: 30, price: 9500, deposit: 4750 },
  { id: 'terrace', name: 'TERRACED HOUSE', caption: 'TERRACED HOUSE',
    rep: HOME_REPS[1], cars: 24, rack: 40, price: 18000, deposit: 9000 },
  { id: 'semi', name: 'SEMI WITH A DRIVE', caption: 'SEMI WITH A DRIVE',
    rep: HOME_REPS[2], cars: 36, rack: 50, price: 45000, deposit: 22500 },
  { id: 'detached', name: 'DETACHED + GARAGE', caption: 'DETACHED + GARAGE',
    rep: HOME_REPS[3], cars: 60, rack: 75, price: 65000, deposit: 32500 },
  { id: 'mansion', name: 'MANSION + GATES', caption: 'MANSION + GATES',
    rep: HOME_REPS[4], cars: 100, rack: 100, price: 165000, deposit: 82500 },
];

// THE CARSTLE (the top of the ladder, not in HOMES: shown, and bought with ?carstle): the figures
// of docs/specs/home-scenes.md
export const CARSTLE: Home = { id: 'carstle', name: 'THE CARSTLE', caption: 'THE CARSTLE',
  rep: 1500, cars: FIX.homegarage ? 250 : 100, rack: 150, price: 400000, deposit: 200000 };

/** The Carstle's tracks, as the save keeps them (world/levels/homes/carstletracks.ts). */
export const CARSTLE_TRACKS: readonly string[] = ['a', 'b', 'c'];

/** Every home from the bottom of the ladder to the top, the Carstle last. */
export const LADDER: Home[] = [...HOMES, CARSTLE];

// the homes that can be bought now: those whose scene is finished and approved (the Carstle is
// for looking at until ?carstle)
const BUYABLE = ['flat', 'terrace', 'semi', 'detached', 'mansion'];

/** @returns whether a home can be bought now (?homebuy; the Carstle with ?carstle) */
export const isBuyable = (home: Home): boolean => BUYABLE.includes(home.id)
  || (FIX.carstle && home.id === CARSTLE.id);

// the id of the home the save holds (set by story/store.ts: this file does not read the store) and
// the home being looked at (in memory only: nothing is written, a reload is home again)
let ownedHomeId: () => string | undefined = () => undefined;
let viewedId: string | null = null;

/**
 * Tells this file where the save keeps your home (story/store.ts, once).
 * @param read gives the save's home id, or undefined
 */
export function bindOwnedHome(read: () => string | undefined): void {
  ownedHomeId = read;
}

/**
 * Looks at a home (the hub shows its scene) or stops looking (none).
 * @param homeId the HOMES id, or null
 */
export function setViewedHome(homeId: string | null): void {
  viewedId = homeId;
}

/** @returns the id of the home being looked at, or null */
export const viewedHome = (): string | null => (FIX.homebuy ? viewedId : null);

/** @returns the home the save holds (?homebuy; the caravan when none was bought) */
export const ownedHome = (): Home => (FIX.homebuy ? (FIX.carstle ? LADDER : HOMES).find((home) =>
  home.id === ownedHomeId()) ?? HOMES[0] : HOMES[0]);

// the track the save holds for the Carstle (set by story/store.ts, as the home's id is)
let ownedTrackKey: () => string | undefined = () => undefined;

/**
 * Tells this file where the save keeps the Carstle's track (story/store.ts, once).
 * @param read gives the track's key, or undefined
 */
export function bindOwnedTrack(read: () => string | undefined): void {
  ownedTrackKey = read;
}

/**
 * The Carstle's track the scene shows: ?homeshow=carstleb (for the pictures), else the one your
 * save holds when the Carstle is yours; none before the pick.
 * @returns the key ('a', 'b', 'c'), or undefined
 */
export function carstleTrackNow(): string | undefined {
  if (!FIX.carstle) return undefined;
  if (/^carstle[a-c]$/.test(FIX.homeshow)) return FIX.homeshow.slice(7);
  return isOwnHome() && startHome().id === 'carstle' ? ownedTrackKey() : undefined;
}

/**
 * The home the hub shows and every home number follows: ?homeshow's (for looking at the scenes),
 * else the one being looked at (?homebuy VIEW: nothing is saved), else the one you bought, else the
 * caravan. Its scene, cars, rack and room come from this one reader.
 * @returns the home
 */
export const startHome = (): Home => LADDER.find((home) => home.id
  === (FIX.homeshow.replace(/^(carstle)[a-c]$/, '$1') || viewedHome() || ownedHome().id))
  ?? HOMES[0];

// your house number as the scene's plate reads it (set by the menu: the race number)
let houseNumber: () => number = () => 0;

/**
 * Tells this file where your house number is (the menu's profile race number).
 * @param read gives the number, 0 for none
 */
export function bindHouseNumber(read: () => number): void {
  houseNumber = read;
}

/** @returns your house number now: your race number, 0 for none */
export const houseNumberNow = (): number => houseNumber();

/**
 * The line under a home: its name and your house number, which is your race number (?homebuy; off,
 * the home's own caption, the caravan's PLOT 14). No number picked or dealt yet: the plain name.
 * @param home the home
 * @param raceNumber your race number, 0 for none
 * @returns the words
 */
export function captionOf(home: Home, raceNumber: number): string {
  if (!FIX.homebuy) return home.caption;
  if (!(raceNumber > 0)) return home.name;
  return home.name + ' · ' + (home.id === 'caravan' ? 'PLOT ' : '') + raceNumber;
}

/** @returns whether a home has a track of its own */
export const hasTrack = (home: Home): boolean => home.id === CARSTLE.id;

/**
 * What a home holds, in the words of its row and its card.
 * @param home the home
 * @returns the words
 */
export const roomText = (home: Home): string => home.cars + ' CARS · ' + home.rack
  + ' TYRE SETS' + (hasTrack(home) ? ' · CUSTOM TRACK' : '');

/** @returns the same with HOLDS before it */
export const holdsText = (home: Home): string => 'HOLDS ' + roomText(home);

/**
 * Whether the home being shown is the one you own (a VIEW of another home is not yours: its
 * rack, garage and car taps are shut).
 * @returns true at your own home
 */
export const isOwnHome = (): boolean => startHome().id === ownedHome().id;

/**
 * The level id of a home's scene: the caravan park keeps 'storyhub', every other home is
 * 'storyhub-' and its id.
 * @param homeId the HOMES id (the player's home when none is given)
 * @returns the level id
 */
export const homeLevelId = (homeId: string = startHome().id): string => {
  const track = homeId === 'carstle' ? carstleTrackNow() : undefined;
  return homeId === 'caravan' ? 'storyhub' : 'storyhub-' + homeId + (track ? '-' + track : '');
};

/**
 * The level of the Carstle's track you own, driven as free laps: Test mode lists it under its
 * own name while the Story save holds the Carstle (and its chosen track), and not otherwise.
 * @returns the level id, or null
 */
export function ownedCarstleTrackLevel(): string | null {
  if (!FIX.carstle || ownedHome().id !== 'carstle') return null;
  const key = ownedTrackKey();
  return key ? 'storyhub-carstle-' + key + '-track' : null;
}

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
