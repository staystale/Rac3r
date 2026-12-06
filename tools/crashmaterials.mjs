// crashmaterials.mjs - THE OBJECT'S IMPACT SOUND BY MATERIAL (proposal; nothing in the game reads it yet): every thing a car
// can hit (physics/punctures.ts BIG_HIT_CHANCE, world/types.ts BarrierKind, the lamp post, and the solids/props of
// cones/ and world/ that noteHit sees) has a MATERIAL for the object's layer of a crash, or 'none'. The CAR's own
// light/medium/heavy crash is a second layer (crashtable.ts CRASH_TIERS) and is not decided here. Same idea as crashcheck.mjs:
// fails on a kind with no material. A 'break' flag marks what smashes (a pallet, a crate, a marshal hut at 8 m/s), which uses
// the wood SMASH sound instead of the wood KNOCK.
//   node tools/crashmaterials.mjs          (prints the table and the coverage)
import { readFileSync } from 'node:fs';
import { BIG_HIT_CHANCE } from '../src/physics/punctures.ts';
import { SCRAPE_HARD_KINDS, SCRAPE_SOFT_KINDS } from '../src/crashtable.ts';

// material: concrete (thud), rail (metal rail / drum clang), pole (metal pole clang), car (metal crunch), wood (knock / crack),
// plastic (a hollow plastic knock: cones, bins, crash cushions), none. [material, breaks?, note]
export const MATERIAL = {
  // concrete, stone, brick
  wall: ['concrete'], pitwall: ['concrete'], building: ['concrete'], grandstand: ['concrete', false, 'steel and concrete: a thud'],
  block: ['concrete'], tower: ['concrete'], sculpture: ['concrete', false, 'stone'], rock: ['concrete', false, 'stone'],
  jersey: ['concrete'], hangar: ['concrete'], garagerow: ['concrete'], bridge: ['concrete'], tunnel: ['concrete'],
  // metal rails, fences, drums
  armco: ['rail'], fence: ['rail', false, 'wire/post fence: a rattle-clang'], catchfence: ['rail', false, 'wire catch fence'],
  barrel: ['rail', false, 'an oil drum'],
  // poles: lamp posts, pylons, gantries, signs on posts
  lamp: ['pole'], streetlight: ['pole'], floodlight: ['pole'], pylon: ['pole'], gantry: ['pole'], chevron: ['pole', false, 'a sign on a post'],
  // another car or a car part
  car: ['car'], banger: ['car'], truck: ['car'], caravan: ['car'], parkedcar: ['car'], plane: ['car'],
  exhaust: ['car', false, 'loose part: a light crunch'], bumper: ['car'], wing: ['car'], panel: ['car'], bonnet: ['car'], boot: ['car'],
  spoiler: ['car'], wishbone: ['car'], strut: ['car'], engine: ['car', false, 'heavy'],
  // wood: a tree or post, a solid fence, boards; BREAKS: pallet, crate, the marshal hut (closing speed >= 8 m/s), splinters
  tree: ['wood', false, 'a trunk: a deep knock, no break'], woodfence: ['wood', false, 'a solid fence knock (check render/props/fence.ts for broken pieces)'],
  board: ['wood', true, 'a hoarding board'], pallet: ['wood', true], crate: ['wood', true], splinters: ['wood', true, 'already broken bits: a small crack'],
  marshal: ['wood', true, 'knock below 8 m/s, smash at or above (world/marshalbox.ts BREAK_V)'], slat: ['wood', false, 'a fence slat'],
  // hollow plastic
  cone: ['plastic', false, 'a traffic cone'], bin: ['plastic'], cushion: ['plastic', false, 'a crash cushion barrel'], cushionpop: ['plastic'],
  // none: soft things, the tyre wall (it has its own thud, crashtable.ts CRASH_TYRE), the lines
  tyre: ['none', false, 'CRASH_TYRE'], tyrestack: ['none', false, 'CRASH_TYRE'], bale: ['none'], straw: ['none'], tarp: ['none'],
  box: ['none', false, 'a cardboard-like box'], cardboard: ['none'], sheep: ['none'], cow: ['none'], fluff: ['none'], sandbag: ['none'],
  sand: ['none'], line: ['none', false, 'a painted or taped line'], flag: ['none'], tapepost: ['none'], windsock: ['none'],
  mirror: ['none'], cactus: ['none'], barrelcactus: ['none'], skull: ['none'], pulp: ['none'], bones: ['none'],
};

const types = readFileSync(new URL('../src/world/types.ts', import.meta.url), 'utf8');
const barrierKinds = [...(/export type BarrierKind = ([^;]*);/.exec(types)?.[1] ?? '').matchAll(/'([a-z]+)'/g)].map((m) => m[1]);
// solids and props the hit noter sees that are not in the two lists above (world/barriers.ts solidKinds, cones/, marshalbox.ts)
const EXTRA = ['lamp', 'marshal', 'parkedcar', 'streetlight', 'floodlight', 'hangar', 'garagerow', 'plane', 'slat', 'bridge', 'tunnel',
  'pulp', 'bones'];
const universe = new Set([...Object.keys(BIG_HIT_CHANCE), ...barrierKinds, ...SCRAPE_HARD_KINDS, ...SCRAPE_SOFT_KINDS, ...EXTRA]);
let bad = 0;
for (const kind of universe) if (!MATERIAL[kind]) { bad++; console.log('FAIL kind with no material:', kind); }
for (const kind of Object.keys(MATERIAL)) if (!universe.has(kind)) { bad++; console.log('FAIL material for an unknown kind:', kind); }
const by = {};
for (const kind of [...universe].sort()) { const [mat, breaks, note] = MATERIAL[kind] || ['?']; (by[mat] ||= []).push(kind + (breaks ? '*' : '') + (note ? ' (' + note + ')' : '')); }
for (const [mat, list] of Object.entries(by)) console.log(mat.padEnd(9), list.join(', '));
console.log(`${universe.size} kinds, ${Object.keys(by).length} materials, * = breaks`);
console.log(bad ? bad + ' FAILED' : 'all ok');
process.exitCode = bad ? 1 : 0;
