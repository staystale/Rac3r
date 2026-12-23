// crashtable.ts - WHICH CRASH SOUND A HIT PLAYS, as data: change a number or a file
// key here, not the code. A hit's SIZE is damage.ts hit()'s speed change in m/s (DMG_FLOOR 1.5 is
// where damage starts: head-on, 20 km/h is about 5.6, 50 km/h about 14). The files are the keys of
// the manifest's `crash` (tools/soundbake.mjs bakes them from tools/sounds/rec/), so pointing a
// tier at another recording is a bake change plus a key here.

import { FIX } from './core/fixes.ts';

/** One weight tier: sizes from..to (m/s) play the file `key`, gain rising across the range. */
export interface CrashTier {
  name: string; from: number; to: number; key: string; gain: [number, number];
}

// light, medium and heavy hits (the owner's picks, option A of each: crash-light-A, -medium-A,
// -heavy-A). The heavy file is mixed 9 dB quieter than the light one, so its gain is above 1
// (peaks stay under -2 dBFS: light 0.9 x -1.8, medium 1.0 x -2.7, heavy 2.2 x -9.3 dB)
// LEVEL TRIMS (sound polish pass, owner 12-06): the tiers now step up by size. Measured offline
// (K-weighted, own car, wall, against the i4 engine at cruise): light -1.3 dB, medium -1.6, heavy
// -3.4 before (the heavy was the quietest); light -2.8, medium -1.6, heavy -0.4 after
const LIGHT_TRIM = 10 ** (-1.5 / 20), HEAVY_TRIM = 10 ** (3 / 20);
export const CRASH_TIERS: CrashTier[] = [
  { name: 'light', from: 1.5, to: 5, key: 'light', gain: [0.5 * LIGHT_TRIM, 0.9 * LIGHT_TRIM] },
  { name: 'medium', from: 5, to: 10, key: 'medium', gain: [0.7, 1.0] },
  { name: 'heavy', from: 10, to: 16, key: 'heavy', gain: [1.2 * HEAVY_TRIM, 2.2 * HEAVY_TRIM] },
];

// THE TYRE THUD: a car hitting a loose tyre or a tyre stack (a tyre wall is a field of them), or
// two of them knocking (a burst tyre rolling into another), plays the tyre barrier sound. SIZE is
// the closing speed (m/s) at the object, from cones/coneCar.ts hitByCar and cones/coneGrid.ts
// respond - NOT the car's own speed change (a car loses almost none to a 38 kg stack). Gain
// rises from..to; a tyre-on-tyre knock plays at knockGain times that; one object sounds at most
// once every cooldownS of sim time (a car pushing a stack does not machine-gun it); an open
// wheel struck (damage.ts) plays it too.
// dB added to the tyre-on-tyre knock (owner 12-07: +4)
const KNOCK_BOOST_DB = 4;
export const CRASH_TYRE = { key: 'tyre', kinds: ['tyre', 'tyrestack'], from: 1.0, to: 20,
  gain: [0.5, 1.0] as [number, number], knockGain: 0.5 * 10 ** (KNOCK_BOOST_DB / 20),
  cooldownS: 0.25 };

// the levels pass (passed 12-13). poleDb is added to the pole layer (a chevron
// board, a lamp, a pylon): measured in the real game it sits level with the tyre thud at 30 and
// 60 km/h (chevron -14.1 / -12.4 dB, tyre -11.5 / -8.9 against the i4 at cruise, before; +3.5 dB
// makes -10.6 / -8.9). A light soft thing a car hits that played nothing (thudKinds: a cone, a
// tape post, a bin, a sandbag, a box) plays the tyre thud trimmed by its mass against a tyre
// (tyreKg): massDb dB for each tenfold of mass, never under minDb, so a cone is -3.9 dB under a
// tyre thud at the same closing speed. Not under thudMinCarMs: a still car beside it is silent.
export const SOUND_LEVELS = { poleDb: 3.5, tyreKg: 12, massDb: 5, minDb: -9,
  thudKinds: ['cone', 'tapepost', 'bin', 'sandbag', 'box'], thudMinCarMs: 0.5 };

// a bigger hit drops the pitch: playbackRate 1 at the floor down to this at CRASH_PITCH_SIZE (m/s)
export const CRASH_PITCH_MIN = 0.85, CRASH_PITCH_SIZE = 14;

// crash voices at once at most (the oldest is faded out for a new one)
export const MAX_CRASH_VOICES = 4;

// every crash sound's level: 0.8 is 2 dB under the tiers' own gains (the owner 12-06: "ever so
// slightly too loud"); the one number to tune all crash tiers and the tyre thud together
export const CRASH_MASTER = 0.8;
// s: every crash ends with a quick fade, a voice that finishes or one taken for a new crash, so
// none ever cuts out
export const CRASH_FADE_S = 0.15;

// THE SCRAPE (owner 12-06: a loop only while scraping a HARD thing - a wall, a rail, another car,
// a lamppost; a tyre wall only thumps): sliding contact (damage.ts: a touch under the impact
// floor, car speed at least 3 m/s) plays the file `key`; gain and a slight pitch rise by the
// sliding speed; faded in over attackS and out over releaseS
export const CRASH_SCRAPE = { key: 'scrape', speedFrom: 3, speedTo: 30, gain: [0.25, 0.8] as
  [number, number], rateMax: 1.15, attackS: 0.05, releaseS: 0.15, maxVoices: 3 };

// what a car hitting it scrapes on (the HARD kinds: physics/punctures.ts noteHit kinds and
// world/types.ts BarrierKind); every other kind is soft or breaks and does not scrape.
// tools/crashcheck.mjs walks every known kind and fails on one in neither list.
export const SCRAPE_HARD_KINDS = ['car', 'banger', 'truck', 'caravan', 'armco', 'wall', 'pitwall',
  'building', 'grandstand', 'rock', 'tree', 'block', 'tower', 'sculpture', 'gantry', 'pylon',
  'lamp', 'chevron', 'jersey',
  // (a trailer's load come off: steel pipes, logs, a container)
  'pipe', 'log', 'container',
  // (the rest of the solid things, crashmaterials.ts)
  'streetlight', 'floodlight', 'parkedcar', 'plane', 'hangar', 'garagerow', 'bridge', 'tunnel'];
// the soft or breakable kinds (listed so the coverage check can tell "soft" from "forgotten")
export const SCRAPE_SOFT_KINDS = ['tyre', 'tyrestack', 'bale', 'straw', 'tarp', 'cone', 'box',
  'cardboard', 'sheep', 'fluff', 'cushion', 'cushionpop', 'barrel', 'bin', 'sandbag', 'sand',
  'cow', 'fence', 'catchfence', 'woodfence', 'line', 'board', 'flag', 'tapepost', 'windsock',
  'pallet', 'palletstack', 'crate', 'splinters', 'exhaust', 'bumper', 'wing', 'panel', 'bonnet',
  'boot',
  'spoiler', 'mirror', 'wishbone', 'strut', 'engine', 'cactus', 'barrelcactus', 'skull',
  // (a wooden hut that smashes, a fence slat, bits of a broken fence and the loose
  // parts and stones the loose-object tables name)
  'marshal', 'slat', 'pulp', 'bones', 'woodrail', 'woodpost', 'woodchip', 'fencepost', 'mesh',
  'shaft', 'rod', 'stone', 'stonemid', 'stonebig', 'tumbleweed'];

// CAR PARTS (owner 12-06: "each car part that comes off / is emitted makes one of the light to
// medium impact sounds if coming off or hitting something or another car"; "driving over should
// make a small light impact"; "parts sliding can use a quiet version of the scrape sounds"). A
// loose part (a cones.ts object with part set) sounds when it COMES OFF (world/debris.ts
// throwParts), when it HITS a wall, a car or another loose object above hitFloor m/s of closing
// speed, when a car DRIVES OVER it, and while it SLIDES above slideFrom m/s (the scrape loop,
// quiet). By kind: a light part plays the light crash file, a medium part the medium file, a
// heavy one (the engine, a shaft, a wheel) the medium file lower. Part gains stay under the
// medium tier's low gain (0.7: a part never sounds like the hit that threw it).
export interface PartTier { key: string; rate: number; gain: [number, number] }
export const PART_TIERS: Record<string, PartTier> = {
  light: { key: 'light', rate: 1, gain: [0.3, 0.5] },
  medium: { key: 'medium', rate: 1, gain: [0.5, 0.7] },
  heavy: { key: 'medium', rate: 0.85, gain: [0.5, 0.7] },
};
// (chevron: a flattened board a car drives over)
export const PART_KINDS: Record<string, string> = { mesh: 'light', chevron: 'light',
  mirror: 'light', panel: 'light', wing: 'light', spoiler: 'light', strut: 'light', rod: 'light',
  wishbone: 'light', fencepost: 'light', exhaust: 'light', bumper: 'medium', bonnet: 'medium',
  boot: 'medium', door: 'medium', engine: 'heavy', shaft: 'heavy', wheel: 'heavy' };
// loose debris kinds that are not car parts (cones/coneConsts.ts DEBRIS): they have no part sound
export const NON_PART_KINDS = ['pallet', 'palletstack', 'box', 'crate', 'bin', 'sandbag', 'barrel',
  'stone',
  'stonemid', 'stonebig', 'tarp', 'woodrail', 'woodpost', 'woodchip', 'cactus', 'barrelcactus',
  'tumbleweed', 'skull', 'cushion', 'pipe', 'log', 'container'];
export const CRASH_PARTS = {
  // m/s of closing speed under which a part hitting something is silent; the gain's top at topAt
  hitFloor: 2, topAt: 12,
  // a part coming off: the light file at this gain; a part driven over: the light file's low
  // gain x overK (0.4 x 0.5 = 0.2)
  offGain: 0.35, overK: 0.4,
  // s of sim time a part is silent after sounding (a car driving over it: per car)
  cooldownS: 0.3,
  // the part scrape: sliding from this speed (m/s), at this share of a car's scrape at the same
  // speed, from at most this many voices (the car scrapes have their own)
  // (slideK: 0.3 x 2 = +6 dB, sound polish pass: a bumper pushed along measured -22.2 dB against
  // the i4 at cruise, a wall scrape -5.7)
  slideFrom: 3, slideK: 0.6, slideVoices: 2,
  // part sounds at most perSecond a second on average (a pile-up of parts is not a drum roll),
  // in bursts of at most burst; when there are more, a part coming off or hitting something goes
  // before one driven over, then the nearest
  perSecond: 8, burst: 4,
};

// ?soundvariants: the extra recordings of the car's crash tiers and the tyre thud, each a key of
// the
// manifest's `crash` (tools/lib/variantbake.mjs). A hit picks one of [the tier's own key, these] at
// random; the baked files are level-matched to the tier's own, and CRASH_VARIANT_TRIM_DB is the dB
// they still lack where the file's peak (-1 dBFS) stopped the match (light-B 4.3, light-C 5.9,
// medium 1.6 and 1.4 dB; light is held to +3 so a top-of-tier hit stays under full scale)
export const CRASH_VARIANT_KEYS: Record<string, string[]> = {
  light: ['light-B', 'light-C'], medium: ['medium-B', 'medium-C'],
  heavy: ['heavy-B', 'heavy-C'], tyre: ['tyre-B', 'tyre-C'],
};
export const CRASH_VARIANT_TRIM_DB: Record<string, number> = { 'light-B': 3, 'light-C': 3,
  'medium-B': 1.6, 'medium-C': 1.4 };

/**
 * The files a crash tier or the tyre thud may play: its own, and its variants with the switch.
 * @param key the tier's own key (a key of the manifest's crash)
 * @returns the keys to pick from
 */
export function crashKeysOf(key: string): string[] {
  return FIX.soundvariants ? [key, ...(CRASH_VARIANT_KEYS[key] ?? [])] : [key];
}

// A HIT ON A RAIL (?soundvariants; owner 12-22: the rail's sound is for scraping down it at speed,
// a straight hit is the car's crash alone): a barrier of the rail material (armco, fence,
// catchfence) plays its layer only when the hit is a GLANCE: its angle to the barrier, from
// atan(speed into it / speed along it), at most maxAngleDeg, and the speed along it at least
// minAlongMs (m/s; 6 is 22 km/h)
export const CRASH_GLANCE = { maxAngleDeg: 25, minAlongMs: 6 };

/**
 * Whether a hit glances along a barrier (a scrape) rather than meeting it head on.
 * @param intoMs the speed into the barrier before the hit, m/s
 * @param alongMs the speed along it, m/s
 * @returns true for a glance
 */
export function isGlancingHit(intoMs: number, alongMs: number): boolean {
  return alongMs >= CRASH_GLANCE.minAlongMs
    && intoMs <= alongMs * Math.tan(CRASH_GLANCE.maxAngleDeg * Math.PI / 180);
}

// ?soundvariants: the solid kinds that had no sound are hard things a car scrapes along (a hull, a
// canopy, a bridge, a rock arch); a podium is a loose soft one (SCRAPE_HARD_KINDS / SOFT above)
if (FIX.soundvariants) {
  SCRAPE_HARD_KINDS.push('arch', 'butte', 'hoodoo', 'shack', 'footbridge', 'gate', 'yacht', 'wreck',
    'gasstation', 'canopy', 'services');
  SCRAPE_SOFT_KINDS.push('podium');
}
