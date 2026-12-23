// crashcheck.mjs - COVERAGE of the crash sounds' data (CLAUDE.md sim rule 12): every thing a car
// can hit (physics/punctures.ts kinds, world/types.ts BarrierKind, the lamp post) is in exactly
// one of the scrape table's HARD or SOFT lists (src/crashtable.ts), the weight tiers cover sizes
// without a gap, and every file key they use is in the baked manifest. Fails on a gap.
import { readFileSync } from 'node:fs';
import { BIG_HIT_CHANCE } from '../src/physics/punctures.ts';
import { CRASH_TIERS, CRASH_TYRE, CRASH_SCRAPE, SCRAPE_HARD_KINDS, SCRAPE_SOFT_KINDS, PART_KINDS,
  PART_TIERS, NON_PART_KINDS } from '../src/crashtable.ts';
import { DEBRIS, OBJ_REST } from '../src/cones/coneConsts.ts';
import { CRASH_MATERIAL, CRASH_LOOSE_KINDS, CRASH_SMASH_AT, MATERIAL_LAYER, LAYER_TRIM,
  VARIANT_KIND_MATERIAL } from '../src/crashmaterials.ts';
import { FIX } from '../src/core/fixes.ts';

const types = readFileSync(new URL('../src/world/types.ts', import.meta.url), 'utf8');
const barrierKinds = [...(/export type BarrierKind = ([^;]*);/.exec(types)?.[1] ?? '')
  .matchAll(/'([a-z]+)'/g)].map((match) => match[1]);
// (the solids and props noteHit sees that no table lists: world/barriers.ts solidsFromProps, the marshal hut,
// the street and flood lamps, parked cars, planes, hangars, bridges, tunnels; the debris a fence or a
// bone sheds; and every loose object of cones/)
const EXTRA_KINDS = ['marshal', 'streetlight', 'floodlight', 'parkedcar', 'plane', 'hangar', 'garagerow',
  'slat', 'bridge', 'tunnel', 'pulp', 'bones'];
// (with ?soundvariants / SOUNDVARIANTS=1: the kinds the solid builders make that had no sound)
const universe = new Set([...Object.keys(BIG_HIT_CHANCE), ...barrierKinds, 'lamp', ...EXTRA_KINDS,
  ...(FIX.soundvariants ? Object.keys(VARIANT_KIND_MATERIAL) : []),
  ...Object.keys(DEBRIS), ...Object.keys(OBJ_REST)]);
const manifest = JSON.parse(readFileSync(new URL('../assets/sound/manifest.json',
  import.meta.url), 'utf8'));
let bad = 0;
const fail = (what) => { bad++; console.log('FAIL', what); };
for (const kind of universe) {
  const isHard = SCRAPE_HARD_KINDS.includes(kind), isSoft = SCRAPE_SOFT_KINDS.includes(kind);
  if (!isHard && !isSoft) fail('kind in neither the hard nor the soft list: ' + kind);
  if (isHard && isSoft) fail('kind in both lists: ' + kind);
}
for (let i = 1; i < CRASH_TIERS.length; i++) {
  if (CRASH_TIERS[i].from !== CRASH_TIERS[i - 1].to) fail('gap between tiers ' + i);
}
for (const key of [...CRASH_TIERS.map((tier) => tier.key), CRASH_TYRE.key, CRASH_SCRAPE.key]) {
  if (!manifest.crash?.[key]) fail('no baked file for key ' + key);
}
// the loose parts: every DEBRIS kind is a part with a tier or on the not-a-part list, every tier
// has a file, and no part gain is above the medium crash tier's low gain
for (const kind of Object.keys(DEBRIS)) {
  const isPart = kind in PART_KINDS, isOther = NON_PART_KINDS.includes(kind);
  if (!isPart && !isOther) fail('debris kind in neither PART_KINDS nor NON_PART_KINDS: ' + kind);
  if (isPart && isOther) fail('debris kind in both part lists: ' + kind);
}
for (const [kind, tier] of Object.entries(PART_KINDS)) {
  if (!PART_TIERS[tier]) fail('part kind ' + kind + ' has an unknown tier ' + tier);
}
const mediumLow = CRASH_TIERS.find((tier) => tier.name === 'medium').gain[0];
for (const [name, tier] of Object.entries(PART_TIERS)) {
  if (!manifest.crash?.[tier.key]) fail('part tier ' + name + ' has no baked file ' + tier.key);
  if (Math.max(...tier.gain) > mediumLow) fail('part tier ' + name + ' is louder than the medium tier');
}
// THE OBJECT'S LAYER (?crashlayers, crashmaterials.ts): every kind has a material or 'none', every material a layer,
// every layer key a baked file, and every kind of a hard / soft scrape class
for (const kind of universe) {
  if (!(kind in CRASH_MATERIAL)) fail('kind with no material (crashmaterials.ts): ' + kind);
}
for (const [kind, material] of Object.entries(CRASH_MATERIAL)) {
  if (material !== 'none' && !MATERIAL_LAYER[material]) fail('kind ' + kind + ' has an unknown material ' + material);
  if (!universe.has(kind)) fail('material for a kind nothing hits: ' + kind);
}
for (const kind of Object.keys(CRASH_SMASH_AT)) if (!(kind in CRASH_MATERIAL)) fail('smash kind not a kind: ' + kind);
for (const kind of CRASH_LOOSE_KINDS) if (!(kind in CRASH_MATERIAL)) fail('loose kind with no material: ' + kind);
for (const [material, layer] of Object.entries(MATERIAL_LAYER)) {
  for (const key of layer.keys) {
    if (!manifest.layers?.[key]) fail('material ' + material + ' names a layer key that is not baked: ' + key);
  }
}
for (const key of Object.keys(LAYER_TRIM)) if (!manifest.layers?.[key]) fail('trim for an unbaked key ' + key);
const silent = Object.entries(MATERIAL_LAYER).filter(([, layer]) => !layer.keys.length).map(([name]) => name);
console.log('layers: ' + Object.keys(MATERIAL_LAYER).length + ' materials, silent (no pick yet): ' + silent.join(', '));
console.log(`crash data: ${universe.size} kinds (${SCRAPE_HARD_KINDS.length} hard), `
  + `${CRASH_TIERS.length} tiers, ${Object.keys(manifest.crash ?? {}).length} files`);
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
