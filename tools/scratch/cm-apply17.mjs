// cm-apply17.mjs - one-shot: registers CAR BATCH 17 in the existing tables (run once from the repo root)
import { readFileSync, writeFileSync } from 'node:fs';
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from);
  return text.replace(from, () => to);
};
const endOf = (text, decl, add) => {
  const at = text.indexOf(decl);
  if (at < 0) throw new Error('decl missing: ' + decl);
  const end = text.indexOf('\n};', at);
  return text.slice(0, end + 1) + add + text.slice(end + 1);
};
const SW = [['twingo', 'the new road Renolt Twingo RS 133 joins the roster with its Twingo R2 build, reached by levels (newcars25.ts)'],
  ['fiestar4', 'the Rally4 build of the roster\'s Fjord Fiester, reached by levels (newcars25.ts); its engine-swap path to the RX car is kept'],
  ['porch962', 'the Porch 962C joins the roster (Group C; newcars24.ts)'],
  ['madza787', 'the Madza 787B joins the roster (Group C; no rotary sound: the four-cylinder note)'],
  ['ordir10', 'the Ordi R10 TDI joins the roster (LMP1)'],
  ['tundratt', 'the Toyoter Tundrah Trophy Truck joins the roster'],
  ['torolocko', 'El Torro Locko monster truck joins the roster'],
  ['jondear', 'the Jon Dear 8R 410 tractor joins the roster'],
  ['passattfr', 'the Folkrace build of the roster\'s Folksvagon Passatt Variant, reached by levels (newcars25.ts)'],
  ['idr', 'the Folksvagon I.D. Arr electric hill-climb car joins the roster (Hillclimb Unlimited)'],
  ['s800', 'the Honder S800 roadster joins the roster (Sports up to 1.2 L)']];
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // CAR BATCH 17, THE THIN CLASSES (newcars24.ts, newcars25.ts, render/newcarlooks21.ts), each its\n  // own switch; off, the car is as before (a new car is not in the roster)\n'
    + SW.map(([name, text]) => `  // ?${name}=1: ${text}\n  ${name}: atLoad('${name}'),\n`).join('') + s.slice(i);
});
edit('src/carbits.ts', (s) => {
  s = swap(s, "import { BATCH16_BITS, BATCH16_DOORS, BATCH16_BOLTED } from './carbits16.ts';", "import { BATCH16_BITS, BATCH16_DOORS, BATCH16_BOLTED } from './carbits16.ts';\nimport { BATCH17_BITS, BATCH17_DOORS, BATCH17_BOLTED } from './carbits17.ts';");
  s = swap(s, '...BATCH14_DOORS, ...BATCH16_DOORS,', '...BATCH14_DOORS, ...BATCH16_DOORS,\n  ...BATCH17_DOORS,');
  s = swap(s, '...BATCH14_BITS, ...BATCH16_BITS,', '...BATCH14_BITS, ...BATCH16_BITS,\n  ...BATCH17_BITS,');
  return swap(s, '...BATCH15_BOLTED, ...BATCH16_BOLTED]);', '...BATCH15_BOLTED, ...BATCH16_BOLTED,\n  ...BATCH17_BOLTED]);');
});
const addImport = (text, line) => {
  const lines = text.split('\n');
  let at = lines.findIndex((each) => each.startsWith('import '));
  if (at >= 0) {
    while (!lines[at].includes(' from ')) at++;
    lines.splice(at + 1, 0, line);
  } else {
    at = lines.findIndex((each) => each !== '' && !each.startsWith('//') && !each.startsWith('/*') && !each.startsWith(' *'));
    lines.splice(at, 0, line, '');
  }
  return lines.join('\n');
};
const imp = (s, after, line) => swap(s, after, after + '\n' + line);
edit('src/carpaint.ts', (s) => {
  s = swap(s, "import { FIX } from './core/fixes.ts';", "import { FIX } from './core/fixes.ts';\nimport { BATCH17_PAINT, BATCH17_TYRES } from './cars17tables.ts';");
  s = endOf(s, 'export const PAINT_STOCK', '  ...BATCH17_PAINT,\n');
  return endOf(s, 'export const TYRE_LOOK', '  // car batch 17: the Twingo\'s and the Fiester\'s race (gravel) set, the new cars\' own\n  ...BATCH17_TYRES,\n');
});
edit('src/carreal.ts', (s) => {
  s = addImport(s, "import { BATCH17_SIZES } from './cars17tables.ts';");
  return endOf(s, 'const REAL_SIZE', '  ...BATCH17_SIZES,\n');
});
edit('src/carvalues.ts', (s) => {
  s = addImport(s, "import { BATCH17_VALUES } from './cars17tables.ts';");
  return endOf(s, 'export const CAR_VALUES', '  ...BATCH17_VALUES,\n');
});
edit('src/carlevels.ts', (s) => {
  s = swap(s, "import { BATCH16_RALLY } from './newcars23.ts';", "import { BATCH16_RALLY } from './newcars23.ts';\nimport { BATCH17_RALLY } from './newcars25.ts';\nimport { BATCH17_LEVELS, BATCH17_ENGINES } from './cars17tables.ts';");
  s = endOf(s, 'const STOCK_LEVELS', '  // car batch 17: the new cars\' stock levels, the race builds\' race levels (core/fixes.ts)\n  ...BATCH17_LEVELS,\n');
  s = endOf(s, 'const ENGINE_SPECS', '  ...BATCH17_ENGINES,\n');
  s = swap(s, '    ...BATCH15_RALLY, ...BATCH16_RALLY]', '    ...BATCH15_RALLY, ...BATCH16_RALLY, ...BATCH17_RALLY]');
  // a road version that also has a race build with another engine (the Fiester's RX car) keeps that swap
  s = swap(s, "  if (rally && rally.level >= PEAK_LEVEL) return { anchor: null, peak: rally.ratio, swap: null };",
    "  const swap = rally ? buildSwapOf(carId, own) : null;\n  if (rally && rally.level >= PEAK_LEVEL) return { anchor: null, peak: rally.ratio, swap };");
  s = swap(s, "peak: Math.max(own, past), swap: null };", "peak: Math.max(own, past), swap };");
  s = swap(s, "  const build = engineAnchor(carId);\n  const buildId = RACE_BUILDS[carId];\n  if (!build || !buildId) return { anchor: null, peak: own, swap: null };\n  const road = ENGINE_SPECS[carId], race = ENGINE_SPECS[buildId];\n  const swapped = !road || !race || road[0] !== race[0] || road[1] !== race[1];\n  if (swapped) {\n    return { anchor: null, peak: own, swap: Math.max(build.ratio, own * SWAP_HEADROOM[0]) };\n  }\n",
    "  const build = engineAnchor(carId);\n  const buildId = RACE_BUILDS[carId];\n  if (!build || !buildId) return { anchor: null, peak: own, swap: null };\n  const swapPower = buildSwapOf(carId, own);\n  if (swapPower !== null) return { anchor: null, peak: own, swap: swapPower };\n");
  s = swap(s, "/**\n * A car's ENGINE climb. Its race build in the roster",
    "/**\n * The power over stock of an engine swap from a race build in the roster with ANOTHER engine (the\n * Fiester RX's 2.0 turbo in the 1.25 Fiester), or null (no such build, or the same engine).\n * @param carId the roster id\n * @param own the car's own peak power over stock\n * @returns the multiplier, or null\n */\nfunction buildSwapOf(carId: string, own: number): number | null {\n  const build = engineAnchor(carId), buildId = RACE_BUILDS[carId];\n  if (!build || !buildId) return null;\n  const road = ENGINE_SPECS[carId], race = ENGINE_SPECS[buildId];\n  const swapped = !road || !race || road[0] !== race[0] || road[1] !== race[1];\n  return swapped ? Math.max(build.ratio, own * SWAP_HEADROOM[0]) : null;\n}\n\n/**\n * A car's ENGINE climb. Its race build in the roster");
  return s;
});
edit('src/physics/rollshape.ts', (s) => {
  s = addImport(s, "import { BATCH17_ROLL } from '../cars17tables.ts';");
  return endOf(s, 'const SHAPES', '  ...BATCH17_ROLL,\n');
});
edit('src/physics/wake.ts', (s) => {
  s = addImport(s, "import { BATCH17_WAKE } from '../cars17tables.ts';");
  return endOf(s, 'const SIDE_AIR', '  ...BATCH17_WAKE,\n');
});
edit('src/physics/turbo.ts', (s) => {
  s = addImport(s, "import { BATCH17_TURBO } from '../cars17tables.ts';");
  return endOf(s, 'export const TURBO', '  ...BATCH17_TURBO,\n');
});
edit('src/render/carprofile2.ts', (s) => {
  s = swap(s, 'import type { CarProfile } from "./carprofile.ts";', 'import type { CarProfile } from "./carprofile.ts";\nimport { BATCH17_PROFILES } from "./cars17profiles.ts";');
  return endOf(s, 'export const EXTRA_PROFILES', '  ...BATCH17_PROFILES,\n');
});
edit('src/render/carshade.ts', (s) => {
  s = swap(s, "import type { SpriteCtx } from './carsprite.ts';", "import type { SpriteCtx } from './carsprite.ts';\nimport { BATCH17_SHADE } from './cars17profiles.ts';");
  return endOf(s, 'export const CAR_SHADE', '  ...BATCH17_SHADE,\n');
});
edit('src/render/carsprite.ts', (s) => swap(s, '    citarro: [0.5, 2],\n', '    citarro: [0.5, 2],\n    twingo: [0.38, 2], s800: [0.66, 1], p962: [0.24, 2], m787b: [0.24, 2], r10: [0.24, 2],\n    idr: [0.24, 2], tundratt: [0.5, 2], locko: [0.5, 2], dear8r: [0.78, 2],\n'));
edit('src/render/enginesmoke.ts', (s) => swap(s, '  citarro: { pipes: [[-0.5, -0.3]] },\n', '  citarro: { pipes: [[-0.5, -0.3]] },\n  twingo: { pipes: [[-0.5, 0.3]] },\n  s800: { pipes: [[-0.5, 0.3]] },\n  p962: { pipes: [[-0.45, -0.08], [-0.45, 0.08]] },\n  m787b: { pipes: [[-0.5, -0.08], [-0.5, 0.08]] },\n  r10: { pipes: [[-0.45, -0.06], [-0.45, 0.06]] },\n  idr: { pipes: [] },\n  tundratt: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },\n  locko: { pipes: [[-0.25, -0.5], [-0.25, 0.5]] },\n  dear8r: { pipes: [[0.28, -0.3]], up: true },\n'));
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { BATCH16_PAIR_CARS } from './newcars23.ts';", "import { BATCH16_PAIR_CARS } from './newcars23.ts';\nimport { BATCH17_CARS } from './newcars24.ts';\nimport { BATCH17_PAIR_CARS } from './newcars25.ts';");
  return swap(s, '  ...BATCH16_PAIR_CARS];', '  ...BATCH16_PAIR_CARS, ...BATCH17_CARS, ...BATCH17_PAIR_CARS];');
});
edit('src/ai/trafficCtx.ts', (s) => {
  s = swap(s, "import { BATCH16_PAIR_TRAFFIC, batch16PairShare } from '../newcars23.ts';", "import { BATCH16_PAIR_TRAFFIC, batch16PairShare } from '../newcars23.ts';\nimport { BATCH17_TRAFFIC, batch17Share } from '../newcars24.ts';\nimport { BATCH17_PAIR_TRAFFIC, batch17PairShare } from '../newcars25.ts';");
  s = swap(s, "    - batch14PairShare('hatch-fwd')\n", "    - batch14PairShare('hatch-fwd') - batch17PairShare('hatch-fwd')\n");
  s = swap(s, "- batch16PairShare('hatch-rwd')\n", "- batch16PairShare('hatch-rwd')\n    - batch17Share('hatch-rwd')\n");
  return swap(s, "  ...BATCH16_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n", "  ...BATCH16_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  ...BATCH17_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  ...BATCH17_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n");
});
edit('src/render/carlooks.ts', (s) => {
  s = swap(s, 'import { BATCH16_LOOKS } from "./newcarlooks20.ts";', 'import { BATCH16_LOOKS } from "./newcarlooks20.ts";\nimport { BATCH17_LOOKS } from "./newcarlooks21.ts";');
  return swap(s, '  ...BATCH16_LOOKS,\n', '  ...BATCH16_LOOKS, ...BATCH17_LOOKS,\n');
});
edit('src/carclass.ts', (s) => {
  s = swap(s, "      'fiester-mk7',\n", "      ...listIf(!FIX.fiestar4, 'fiester-mk7'),\n");
  s = swap(s, "'folks-passatt20',\n", "...listIf(!FIX.passattfr, 'folks-passatt20'),\n");
  s = swap(s, "    cars: ['smurt-roadstar'] },", "    cars: ['smurt-roadstar', ...listIf(FIX.s800, 'honder-s800')] },");
  s = swap(s, "    cars: ['adumb-r2', 'pugoat-208r4'] },", "    cars: ['adumb-r2', 'pugoat-208r4', ...listIf(FIX.twingo, 'renolt-twingo'),\n      ...listIf(FIX.fiestar4, 'fiester-mk7')] },");
  s = swap(s, "      'volvoh-740folk'] },", "      'volvoh-740folk', ...listIf(FIX.passattfr, 'folks-passatt20')] },");
  s = swap(s, "    cars: ['tractor', 'fent-942',\n      'massie-8s265'] },", "    cars: ['tractor', 'fent-942',\n      'massie-8s265', ...listIf(FIX.jondear, 'jondear-8r410')] },");
  s = swap(s, "cars: ['effing-tt', 'chevvy-silverardo'] },", "cars: ['effing-tt', 'chevvy-silverardo', ...listIf(FIX.tundratt, 'toyoter-tundratt')] },");
  s = swap(s, "cars: ['gravedigga-monsta', 'bigfut-monsta'] },", "cars: ['gravedigga-monsta', 'bigfut-monsta', ...listIf(FIX.torolocko, 'torro-locko')] },");
  s = swap(s, "      'sowber-c9'] },", "      'sowber-c9', ...listIf(FIX.porch962, 'porch-962c'),\n      ...listIf(FIX.madza787, 'madza-787b')] },");
  s = swap(s, "      'pugoat-908'] },", "      'pugoat-908', ...listIf(FIX.ordir10, 'ordi-r10')] },");
  s = swap(s, "cars: ['bmv-e36peak'] },", "cars: ['bmv-e36peak', ...listIf(FIX.idr, 'folks-idr')] },");
  s = swap(s, "  'em3-e46': ['Sports', OVER_20],\n};", "  'em3-e46': ['Sports', OVER_20], 'renolt-twingo': ['Hatch', B15_16 + SPORT],\n  'fiester-mk7': ['Hatch', UP_TO_12], 'folks-passatt20': ['Estate', B20],\n};");
  return swap(s, "  'em3-e46': 'DRIFT',\n};", "  'em3-e46': 'DRIFT', 'renolt-twingo': 'R2', 'fiester-mk7': 'RALLY4',\n  'folks-passatt20': 'FOLKRACE',\n};");
});
edit('src/roadrows.ts', (s) => {
  s = swap(s, "import { BATCH16_ROAD_ROWS, BATCH16_ROAD_TYRE } from './roadrows16.ts';", "import { BATCH16_ROAD_ROWS, BATCH16_ROAD_TYRE } from './roadrows16.ts';\nimport { BATCH17_ROAD_ROWS, BATCH17_ROAD_TYRE } from './roadrows17.ts';");
  s = swap(s, '...BATCH14_ROAD_ROWS, ...BATCH16_ROAD_ROWS,', '...BATCH14_ROAD_ROWS, ...BATCH16_ROAD_ROWS,\n  ...BATCH17_ROAD_ROWS,');
  return swap(s, '  ...BATCH16_ROAD_TYRE,\n', '  ...BATCH16_ROAD_TYRE, ...BATCH17_ROAD_TYRE,\n');
});
edit('src/roadversions.ts', (s) => {
  s = swap(s, "  ...(FIX.e46drift ? { 'em3-e46': [7, 3, 4, 4, 8] } : {}),\n};", "  ...(FIX.e46drift ? { 'em3-e46': [7, 3, 4, 4, 8] } : {}),\n  // car batch 17: the new road Twingo's stock, and the Fiester's and Passatt's (their roster\n  // levels) while their switch is on\n  ...(FIX.twingo ? { 'renolt-twingo': [4, 3, 4, 4, 8] } : {}),\n  ...(FIX.fiestar4 ? { 'fiester-mk7': [3, 3, 3, 3, 8] } : {}),\n  ...(FIX.passattfr ? { 'folks-passatt20': [3, 3, 3, 4, 8] } : {}),\n};");
  s = swap(s, "const FOLK_IDS = new Set(['volvoh-240folk', 'sarb-900folk', 'volvoh-740folk']);", "const FOLK_IDS = new Set(['volvoh-240folk', 'sarb-900folk', 'volvoh-740folk',\n  ...(FIX.passattfr ? ['folks-passatt20'] : [])]);");
  return s;
});
edit('src/racegrip.ts', (s) => swap(s, "  'volvoh-240folk': 'folk',", "  ...(FIX.twingo ? { 'renolt-twingo': 'rally' } : {}),\n  ...(FIX.fiestar4 ? { 'fiester-mk7': 'rally' } : {}),\n  ...(FIX.passattfr ? { 'folks-passatt20': 'folk' } : {}),\n  'volvoh-240folk': 'folk',"));
edit('src/render/newcarlooks16.ts', (s) => swap(swap(swap(swap(s, 'function paintProto(', 'export function paintProto('), 'function paintTractorLook(', 'export function paintTractorLook('), 'interface ProtoStyle', 'export interface ProtoStyle'), 'interface TractorStyle', 'export interface TractorStyle'));
edit('src/render/newcarlooks4.ts', (s) => swap(s, 'function paintFiester(', 'export function paintFiester('));
edit('src/render/newcarlooks14.ts', (s) => swap(s, 'function paintPassatt(', 'export function paintPassatt('));
console.log('applied');
