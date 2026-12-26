import { LEVELS } from '../world/levels/index.ts';
import { ROSTER } from '../cars.ts';
import type { CarLevels } from '../carlevels.ts';
import type { CarStickers } from '../stickers.ts';

const KEY = 'carsim.profile.v1';

/** A car's paint, trim and race number (cars.ts applyLivery). */
// (third, the third part; rims, a colour, empty = stock; spokes, a pattern -
// render/wheelface.ts)
export interface Livery {
  paint?: string; trim?: string; third?: string; rims?: string; spokes?: string; num?: number;
  stickers?: CarStickers;   // ?stickers: a brand id by spot (stickers.ts)
}

/** The player profile, as saved on the device. */
export interface Profile {
  unlocked: string[];   // car ids the player may drive (every car while testing)
  active: string;   // the car picked
  lastLevel: string;   // the track last chosen
  lastCat?: string;   // the track category last opened (menu/tracks)
  tyres?: Record<string, string>;   // the tyre fitted per car id (cars.ts TYRES)
  // the trailer per tractor unit (physics/trailer.ts TRAILER_CHOICES)
  trailers?: Record<string, string>;
  // the towed body per car that is no tractor (?towing; physics/towbodies.ts): none = nothing
  towing?: Record<string, string>;
  tyreWear?: Record<string, number[]>;   // that set's wear per car, FL FR RL RR, 0..1
  livery?: Record<string, Livery>;   // paint shop choices per car
  // the TEST garage's upgrade levels per car (carlevels.ts; none = the car's stock;
  // Story keeps its own)
  levels?: Record<string, Partial<CarLevels>>;
  // ?buildlist: per car, the race version picked (a build key, raceversions.ts) or false = its road
  // car (set by the Test garage's picker, menu/buildpick.ts; upgrading never changes it); true =
  // its first race version (a save from when a car had one)
  build?: Record<string, boolean | string>;
  aiCars?: string;   // setup: AI cars of the same model or the class
  traffic?: number;   // setup: endless traffic density
  tcTraffic?: number;   // setup: the Test Centre's learner traffic, 0..1
  litter?: number;   // setup: endless roadside litter density
  hwFinish?: string;   // the endless road's finish (highway/finish.ts)
  hwScenery?: string; hwRoad?: string;   // ?hwpick=1: the endless road's scenery and road picked
  weather?: Record<string, unknown>;   // setup: the weather picks
  gen?: { theme: string; len: string; style: string; seed: number };   // the last generated stage
  // the Story's trophies (SETTINGS > ACCOLADES, menu/accolades.ts): Story adds one per win - its
  // name and when (as shown)
  trophies?: { name: string; won: string }[];
  raceNum?: number;   // ?racenum: the player's one race number 1-99 (SETTINGS); unset = none
  dealtNum?: number;   // the number dealt for events while none is picked (game/racenumber.ts)
  name?: string;   // ?names: the player's own name (SETTINGS), shown on the results
}

// PLAYER PROFILE (spec §5): unlocked cars, active car, last track. Every car is SEEDED unlocked for
// testing (spec: "ensure all existing vehicle IDs are seeded on boot"). localStorage can throw in
// private windows: guarded, and the game still works with the in-memory default.
/**
 * The saved profile, with every car unlocked and a valid car and track.
 * @returns the profile
 */
export function loadProfile(): Profile {
  let saved: Partial<Profile> | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || 'null') as Partial<Profile> | null;
  } catch { /* no storage */ }
  const profile = (saved || {}) as Profile;
  profile.unlocked = [...new Set([...(profile.unlocked || []), ...ROSTER.map((car) => car.id)])];
  profile.active = ROSTER.some((car) => car.id === profile.active) ? profile.active : 'hatch-rwd';
  profile.lastLevel = LEVELS.some((entry) => entry.id === profile.lastLevel) ? profile.lastLevel
    : 'test-track';
  return profile;
}

/**
 * Saves the profile on the device (quietly nothing in a private window).
 * @param profile the profile
 */
export function saveProfile(profile: Profile): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch { /* fine */ }
}
