// crashtable.ts - WHICH CRASH SOUND A HIT PLAYS, as data: change a number or a file
// key here, not the code. A hit's SIZE is damage.ts hit()'s speed change in m/s (DMG_FLOOR 1.5 is
// where damage starts: head-on, 20 km/h is about 5.6, 50 km/h about 14). The files are the keys of
// the manifest's `crash` (tools/soundbake.mjs bakes them from tools/sounds/rec/), so pointing a
// tier at another recording is a bake change plus a key here.

/** One weight tier: sizes from..to (m/s) play the file `key`, gain rising across the range. */
export interface CrashTier {
  name: string; from: number; to: number; key: string; gain: [number, number];
}

// light, medium and heavy hits (the owner's picks, option A of each: crash-light-A, -medium-A,
// -heavy-A). The heavy file is mixed 9 dB quieter than the light one, so its gain is above 1
// (peaks stay under -2 dBFS: light 0.9 x -1.8, medium 1.0 x -2.7, heavy 2.2 x -9.3 dB)
export const CRASH_TIERS: CrashTier[] = [
  { name: 'light', from: 1.5, to: 5, key: 'light', gain: [0.5, 0.9] },
  { name: 'medium', from: 5, to: 10, key: 'medium', gain: [0.7, 1.0] },
  { name: 'heavy', from: 10, to: 16, key: 'heavy', gain: [1.2, 2.2] },
];

// THE TYRE THUD: a car hitting a loose tyre or a tyre stack (a tyre wall is a field of them), or
// two of them knocking (a burst tyre rolling into another), plays the tyre barrier sound. SIZE is
// the closing speed (m/s) at the object, from cones/coneCar.ts hitByCar and cones/coneGrid.ts
// respond - NOT the car's own speed change (a car loses almost none to a 38 kg stack). Gain
// rises from..to; a tyre-on-tyre knock plays at knockGain times that; one object sounds at most
// once every cooldownS of sim time (a car pushing a stack does not machine-gun it); an open
// wheel struck (damage.ts) plays it too.
export const CRASH_TYRE = { key: 'tyre', kinds: ['tyre', 'tyrestack'], from: 1.0, to: 20,
  gain: [0.5, 1.0] as [number, number], knockGain: 0.5, cooldownS: 0.25 };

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
  'lamp', 'chevron', 'jersey'];
// the soft or breakable kinds (listed so the coverage check can tell "soft" from "forgotten")
export const SCRAPE_SOFT_KINDS = ['tyre', 'tyrestack', 'bale', 'straw', 'tarp', 'cone', 'box',
  'cardboard', 'sheep', 'fluff', 'cushion', 'cushionpop', 'barrel', 'bin', 'sandbag', 'sand',
  'cow', 'fence', 'catchfence', 'woodfence', 'line', 'board', 'flag', 'tapepost', 'windsock',
  'pallet', 'crate', 'splinters', 'exhaust', 'bumper', 'wing', 'panel', 'bonnet', 'boot',
  'spoiler', 'mirror', 'wishbone', 'strut', 'engine', 'cactus', 'barrelcactus', 'skull'];
