// crashmaterials.ts - THE OBJECT'S SOUND IN A CRASH, by its material (owner 12-06:
// "the light crash sound should come from the car, and the wood sound should come from hitting a
// wooden object"). Every hit plays TWO layers: the car's own crash (crashtable.ts: light, medium,
// heavy, by the car's speed change), and the OBJECT's layer here - the material of what was hit -
// by the closing speed, even when the car barely slows (a pallet smashed at speed). All of it is
// data:
//  - CRASH_MATERIAL: every thing a car can hit (physics/punctures.ts kinds, world/types.ts
//    BarrierKind, the lamp post, the loose objects of cones/, the extras below) has a material or
//    'none'. tools/crashcheck.mjs walks them all and fails on a kind with no material.
//  - MATERIAL_LAYER: each material's recordings (the KEYS of the manifest's `layers`, baked by
//    tools/lib/crashlayersfx.mjs from tools/sounds/rec/layer-*.wav) and its level. One pick from
//    the keys at random each hit. EMPTY keys = silent: a material waiting for the owner's pick, or
//    one he chose to leave bare (concrete). Picking a recording is one key here (and a bake entry).
// The glass, the rollover crunch, a broken wooden fence and a smashed marshal hut have no hit kind:
// the sim calls them by material (world/debris.ts, damage.ts hitRoll, world/armcodent.ts,
// world/marshalbox.ts through crashqueue.ts noteLayer).

import { SOUND_LEVELS } from './crashtable.ts';
import { FIX } from './core/fixes.ts';

/** The materials a layer can have. */
export type MaterialId = 'concrete' | 'rail' | 'pole' | 'car' | 'wood' | 'fence' | 'smash' | 'hut'
  | 'plastic' | 'glass' | 'roll' | 'rockheavy' | 'rocklight' | 'bush' | 'metal' | 'paper' | 'cloth'
  | 'carpart';

/** What a thing is for the object's layer: a material, or none. */
export type MaterialOf = MaterialId | 'none';

// every kind a car can hit, by material:
//   concrete  a wall, a stone (the owner heard no difference: silent for now)
//   rail      a steel rail, a wire fence, a drum (the SCRAPE recording's own cut: rail-a/b/c)
//   pole      lamps, pylons, gantries, signs on posts
//   car       another car, a car part
//   wood      a tree
//   fence     a wooden fence's knock, a marshal hut's knock, a fence post (the L pair)
//   smash     what breaks: a pallet, a crate, a board, splinters (the K pair)
//   hut       a marshal hut SMASHED, a wooden fence BROKEN (the M smash; from the hooks)
//   plastic   hollow plastic (a cone, a bin, a crash cushion)
export const CRASH_MATERIAL: Record<string, MaterialOf> = {
  wall: 'concrete', pitwall: 'concrete', building: 'concrete', grandstand: 'concrete',
  block: 'concrete', tower: 'concrete', sculpture: 'concrete', rock: 'rockheavy',
  jersey: 'concrete', hangar: 'concrete', garagerow: 'concrete', bridge: 'concrete',
  tunnel: 'concrete', stone: 'rocklight', stonemid: 'rocklight', stonebig: 'rockheavy',
  armco: 'rail', fence: 'rail', catchfence: 'rail', barrel: 'rail',
  lamp: 'pole', streetlight: 'pole', floodlight: 'pole', pylon: 'pole', gantry: 'pole',
  chevron: 'pole',
  car: 'car', banger: 'car', truck: 'car', caravan: 'car', parkedcar: 'car', plane: 'car',
  exhaust: 'car', bumper: 'car', wing: 'car', panel: 'car', bonnet: 'car', boot: 'car',
  spoiler: 'car', wishbone: 'car', strut: 'car', engine: 'car', shaft: 'car', rod: 'car',
  tree: 'wood', log: 'wood', pipe: 'car', container: 'car',
  woodfence: 'fence', slat: 'fence', marshal: 'fence', fencepost: 'fence', woodrail: 'fence',
  woodpost: 'fence',
  board: 'smash', pallet: 'smash', palletstack: 'smash', crate: 'smash', splinters: 'smash',
  woodchip: 'smash',
  cone: 'plastic', bin: 'plastic', cushion: 'plastic', cushionpop: 'plastic',
  // soft things and the tyre wall (its own thud: crashtable.ts CRASH_TYRE) have no layer
  tyre: 'none', tyrestack: 'none', bale: 'none', straw: 'none', tarp: 'none', box: 'none',
  cardboard: 'none', sheep: 'none', cow: 'none', fluff: 'none', sandbag: 'none', sand: 'none',
  line: 'none', flag: 'none', tapepost: 'none', windsock: 'none', mirror: 'none', cactus: 'none',
  barrelcactus: 'none', skull: 'none', pulp: 'none', bones: 'none', mesh: 'none',
  tumbleweed: 'none',
};

// loose things a car hit that played nothing (material 'none'), given the nearest
// sound by material and mass: its layer and its dB trim (10 log10 of its mass over the chevron's
// 45 kg for a flag pole; a tumbleweed is a light dry brush, a cattle skull a light bone)
export const SILENT_FIX: Record<string, { material: MaterialId; db: number }> = {
  flag: { material: 'pole', db: -5.7 }, cactus: { material: 'bush', db: 0 },
  barrelcactus: { material: 'bush', db: -3 }, tumbleweed: { material: 'bush', db: -6 },
  skull: { material: 'rocklight', db: -3 },
};

// the kinds that are LOOSE OBJECTS (cones/): their layer comes from the object's own hit
// (crashqueue.ts noteObjectHit, by the closing speed at it), not from the car's speed change, so a
// car that barely slows still sounds the pallet; the car-side hit does not play them again
export const CRASH_LOOSE_KINDS = new Set(['pallet', 'palletstack', 'crate', 'board', 'splinters',
  'woodchip',
  'woodrail', 'woodpost', 'fencepost', 'cone', 'bin', 'barrel', 'cushion', 'cushionpop', 'box',
  'tarp', 'sandbag', 'bale', 'tyre', 'tyrestack', 'sheep', 'cow', 'mesh', 'tumbleweed',
  'cactus', 'barrelcactus', 'skull', 'stone', 'stonemid', 'stonebig', 'exhaust', 'bumper', 'wing',
  'panel', 'bonnet', 'boot', 'spoiler', 'mirror', 'wishbone', 'strut', 'engine', 'shaft', 'rod']);

// a hit SMASHES a kind at or above this size (m/s of the car's speed change): the marshal hut
// (world/marshalbox.ts BREAK_V 8 m/s closing x BREAK_LOSS 0.45) - the hut's smash itself is
// called from there; a knock below it plays the fence layer
export const CRASH_SMASH_AT: Record<string, number> = { marshal: 3.5 };

/** One material's layer: its recordings (random pick), the sizes it spans and its gain. */
export interface LayerSpec {
  keys: string[]; gain: [number, number];
  // recordings played WITH the pick every hit (a tree: its wood knock and its leaves)
  plus?: string[];
  // recordings that already hold the companions (a tree mix of wood and leaves): none added to them
  mixed?: string[];
  // a recording that comes now and then on a big hit: its key, the chance, the size (m/s) from
  rare?: { key: string; chance: number; from: number };
}

// sizes (m/s) the layers span: below FROM silent (the damage floor), the full gain from TO
export const LAYER_FROM = 1.5, LAYER_TO = 14;
// s: a layer ends with this quick fade (it starts hard, no fade in)
export const LAYER_FADE_S = 0.08;
// gain of each layer across its sizes, before CRASH_MASTER: the crash tiers' own gains are 0.5-1.0
// at the low and 0.9-2.2 at the top; the layer files peak -3 dBFS, so [0.3, 0.55] sits about 5 dB
// under the tier at the same size (the owner's demos were mixed so)
const LAYER_GAIN: [number, number] = [0.3, 0.55];
const POLE_K = 10 ** (SOUND_LEVELS.poleDb / 20);

// each material's recordings (keys of the manifest's `layers`)
export const MATERIAL_LAYER: Record<MaterialId, LayerSpec> = {
  // the owner heard no difference with the candidates: none for now
  concrete: { keys: [], gain: LAYER_GAIN },
  // a short section of the scrape recording at a strong onset (tools/railcuts.mjs: a, b, c); the
  // owner picks one of the three
  rail: { keys: ['rail-a'], gain: LAYER_GAIN },
  // F2: impact-car-2 ("car crash", mokasza)
  car: { keys: ['car-2'], gain: LAYER_GAIN },
  // G2: impact-wood-2 ("Cracking wood", JappeHallunken), and the tree's leaves with it (the owner's
  // impact-treeleaves-4, 12-07)
  wood: { keys: ['wood-2'], gain: LAYER_GAIN, plus: ['leaves'] },
  // H: a lamp post, one of the two at random each hit
  // (SOUND_LEVELS.poleDb louder, level with the tyre thud)
  pole: { keys: ['pole-2', 'pole-4'], gain: [LAYER_GAIN[0] * POLE_K, LAYER_GAIN[1] * POLE_K] },
  // L: a wooden fence's knock, one of the two at random
  // (and the plywood crack and splinter, impact-wood-new-3: the owner's pick for fences and small
  // wooden things, 12-07)
  fence: { keys: ['wood-2', 'wood-4', 'plywood'], gain: LAYER_GAIN },
  // K: a smashing pallet, crate or board: woodsmash-3 the body, woodsmash-1 raised to match
  // (LAYER_TRIM), at random
  smash: { keys: ['smash-3', 'smash-1', 'plywood'], gain: LAYER_GAIN },
  // M: the marshal hut smashed, and a wooden fence broken: woodsmash-3
  hut: { keys: ['smash-3'], gain: LAYER_GAIN },
  // not picked yet
  plastic: { keys: [], gain: LAYER_GAIN },
  // the owner's rocks (12-07): the heavy rock is impact-rock-heavy-1 and -3 together, the light
  // (loose) one -1 alone; a bush is one of impact-bush-1, -2, -4 at random, and now and then the
  // plywood crack on a big slow-down
  rockheavy: { keys: ['rock-heavy'], gain: LAYER_GAIN },
  rocklight: { keys: ['rock-light'], gain: LAYER_GAIN },
  bush: { keys: ['bush-1', 'bush-2', 'bush-4'], gain: LAYER_GAIN,
    rare: { key: 'plywood', chance: 0.25, from: 9 } },
  // I: glass-2 ("Glass Shattering on Impact", masterchief121), a window breaking in a big crash
  glass: { keys: ['glass-2'], gain: LAYER_GAIN },
  // J: rollcrunch-1, only when the roof or a side meets the ground
  roll: { keys: ['roll-1'], gain: LAYER_GAIN },
  // (?soundvariants gives these their recordings, VARIANT_LAYER_KEYS: a steel hull or plate, dry
  // paper and straw, a tarp or sail)
  // a loose car part (a bumper, a wing, a panel): ?soundvariants gives it the car's hit and the one
  // made for small things
  carpart: { keys: ['car-2'], gain: LAYER_GAIN },
  metal: { keys: [], gain: LAYER_GAIN },
  paper: { keys: [], gain: LAYER_GAIN },
  cloth: { keys: [], gain: LAYER_GAIN },
};

// a recording's own trim on top of its material's gain: smash-1 is 2.1 dB quieter than smash-3
// (RMS 20.6 against 18.5 dB), so it is raised by that much (owner 12-06: "woodsmash-1 raised to
// match" the body)
export const LAYER_TRIM: Record<string, number> = { 'smash-1': 10 ** (2.1 / 20),
  // the owner's impacts of 12-07 are 5-9 dB under the other layers' level: raised to sit with them
  'rock-heavy': 1.6, 'rock-light': 1.8, 'bush-1': 1.9, 'bush-2': 1.9, 'bush-4': 1.9, leaves: 1.8,
  plywood: 1.5 };

/**
 * The material of what a hit struck.
 * @param kind what it hit (physics/punctures.ts noteHit)
 * @param size the car's speed change, m/s (a marshal hut smashes above CRASH_SMASH_AT)
 * @returns the material, or 'none'
 */
export function materialOf(kind: string | null, size: number): MaterialOf {
  if (!kind) return 'none';
  if (CRASH_SMASH_AT[kind] !== undefined && size >= CRASH_SMASH_AT[kind]) return 'hut';
  return CRASH_MATERIAL[kind] ?? 'none';
}

// ?SOUNDVARIANTS (owner 12-22: sounds vary; every kind has a material with 2 or more recordings,
// picked at random). The extra recordings of each material: generated (tools/lib/gensounds*.mjs)
// and
// baked level-matched to the recording each sits beside (tools/lib/variantbake.mjs), so each takes
// that recording's LAYER_TRIM. Added to MATERIAL_LAYER below when the switch is on.
export const VARIANT_LAYER_KEYS: Record<string, string[]> = {
  concrete: ['concrete-A', 'concrete-B'], plastic: ['plastic-A', 'plastic-B'],
  paper: ['paper-A', 'paper-B'], cloth: ['cloth-A', 'cloth-B'], metal: ['metal-A', 'metal-B'],
  hut: ['hut-B', 'hut-C'], carpart: ['car-B'], rail: ['rail-D', 'rail-E'],
  wood: ['tree-B', 'tree-C', 'tree-D'], rockheavy: ['rockheavy-B', 'rockheavy-C'],
  rocklight: ['rocklight-B', 'rocklight-C'], glass: ['glass-B'], roll: ['roll-B', 'roll-C'],
};
// the trim of each extra key: its reference's (the file it was matched to)
const VARIANT_TRIM: Record<string, number> = { 'concrete-A': 1.6, 'concrete-B': 1.6,
  'plastic-A': 1.9, 'plastic-B': 1.9, 'paper-A': 1.9, 'paper-B': 1.9, 'cloth-A': 1.8,
  'cloth-B': 1.8, 'rockheavy-B': 1.6, 'rockheavy-C': 1.6, 'rocklight-B': 1.8, 'rocklight-C': 1.8 };
// the kinds that had no sound, and the material each takes (the same set as its siblings)
export const VARIANT_KIND_MATERIAL: Record<string, MaterialId> = {
  arch: 'rockheavy', butte: 'rockheavy', hoodoo: 'rockheavy', shack: 'fence', footbridge: 'pole',
  gate: 'pole', yacht: 'metal', wreck: 'metal', podium: 'metal', gasstation: 'concrete',
  canopy: 'concrete', services: 'concrete', mirror: 'plastic', straw: 'paper', cardboard: 'paper',
  fluff: 'paper', pulp: 'paper', mesh: 'paper', bones: 'rocklight', tarp: 'cloth',
  windsock: 'cloth', exhaust: 'carpart', bumper: 'carpart', wing: 'carpart', panel: 'carpart',
  bonnet: 'carpart', boot: 'carpart', spoiler: 'carpart', wishbone: 'carpart', strut: 'carpart',
  rod: 'carpart', shaft: 'carpart',
};
// (a podium is a loose object: its layer comes from its own hit, not the car's)
// ?carstle: the castle's stone is stone (rock-heavy), not silent
if (FIX.carstle) {
  Object.assign(CRASH_MATERIAL, { stonewall: 'rockheavy', roundtower: 'rockheavy',
    keep: 'rockheavy' });
}
if (FIX.soundvariants) {
  for (const [material, keys] of Object.entries(VARIANT_LAYER_KEYS)) {
    MATERIAL_LAYER[material as MaterialId].keys.push(...keys);
  }
  Object.assign(LAYER_TRIM, VARIANT_TRIM);
  Object.assign(CRASH_MATERIAL, VARIANT_KIND_MATERIAL);
  CRASH_LOOSE_KINDS.add('podium');
  MATERIAL_LAYER.wood.mixed = VARIANT_LAYER_KEYS.wood;
}
