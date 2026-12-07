// registers CAR BATCH 9's ten cars in the places a car lives (insert-before each batch 6's last
// entry): node tools/scratch/_addcars9.mjs  (one-shot; re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';
const FOUR = 'FOUR', TWO = 'TWO';
const SALOON = "[[0, 0.62], [0.02, 0.98], [0.14, 1.0], [0.3, 1.38], [0.55, 1.38], [0.68, 1.0],\n    [0.95, 0.8], [1, 0.55]]";
const HATCH = "[[0, 0.7], [0.02, 1.05], [0.08, 1.35], [0.55, 1.4], [0.7, 1.0], [0.95, 0.8], [1, 0.55]]";
const CARS = [
  { id: 'ordi-kwattro', kind: 'kwattro', sw: 'kwattro', cyl: 5, mount: 'long', doors: TWO, stock: '[5, 4, 4, 4, 7]', eng: "[2.1, 'turbo']", third: '#16181d',
    tyre: [0.205, 0.627, 0.381, '205/60 R15'], size: '{ len: 4.404, wid: 1.723, lf: 1.01, lr: 1.514, trackWidth: 1.455 }',
    used: "{ used: 35000, parts: 'dear' }", roll: '{ round: 0.45, side: 0.55 }', wake: 0.5, turbo: '{ spoolS: 0.9, naShare: 0.45 }',
    profile: "{ len: 4.404, waist: 0.9, glass: [0.12, 0.66], roof: [[0, 0.7], [0.02, 1.1], [0.12, 1.2],\n    [0.3, 1.34], [0.55, 1.34], [0.7, 1.0], [0.95, 0.8], [1, 0.6]] }",
    spot: '[0.34, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Audi Quattro 2.1 Turbo 200 PS (1980-91, 5MT, permanent 4WD)', topKph: 221, zeroTo100: 7.3,\n    note: 'auto-data.net Quattro Typ 85 2.1 turbo 200hp: 221 km/h, 7.3 s' }" },
  { id: 'emgee-metro', kind: 'metro', sw: 'metro', cyl: 4, mount: 'trans', doors: TWO, stock: '[4, 3, 3, 3, 7]', eng: "[1.3, 'turbo']", third: '#c9ccd4',
    tyre: [0.165, 0.528, 0.33, '165/60 R13'], size: '{ len: 3.403, wid: 1.546, lf: 0.855, lr: 1.395, trackWidth: 1.33 }',
    used: "{ used: 6000 }", roll: '{ round: 0.55, side: 0.5 }', wake: 0.4, turbo: '{ spoolS: 0.7, naShare: 0.5 }',
    profile: "{ len: 3.403, waist: 0.85, glass: [0.08, 0.7], roof: [[0, 0.8], [0.03, 1.2], [0.1, 1.38],\n    [0.55, 1.4], [0.7, 1.0], [0.95, 0.8], [1, 0.6]] }",
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'MG Metro Turbo 94 PS (1982-89, 4MT, FWD)', topKph: 180, zeroTo100: 9.9,\n    note: 'ultimatespecs.com MG Metro Turbo: 180 km/h, 9.9 s (Autocar 9.4)' }" },
  { id: 'fjord-rs200', kind: 'rs200', sw: 'rs200', cyl: 4, mount: 'long', engine: 'mid', doors: TWO, stock: '[7, 4, 5, 5, 7]', eng: "[1.8, 'turbo']", third: '#1f4e8c',
    tyre: [0.225, 0.631, 0.406, '225/50 R16'], size: '{ len: 4.0, wid: 1.753, lf: 1.29, lr: 1.24, trackWidth: 1.5 }',
    used: "{ used: 350000, parts: 'dear' }", roll: '{ round: 0.6, side: 0.4 }', wake: 0.45, turbo: '{ spoolS: 1.0, naShare: 0.4 }',
    profile: "{ len: 4.0, waist: 0.85, glass: [0.3, 0.66], roof: [[0, 0.6], [0.05, 1.0], [0.2, 1.1],\n    [0.4, 1.32], [0.55, 1.32], [0.68, 0.95], [0.95, 0.7], [1, 0.5]] }",
    spot: '[0.5, 2]', smoke: '{ pipes: [[-0.5, -0.1], [-0.5, 0.1]] }',
    real: "{ real: 'Ford RS200 road car 250 hp (1984-86, 5MT, 4WD)', topKph: 225, zeroTo100: 5.8,\n    note: 'supercars.net / evo: Ford 241 (independent ~225), 0-60 mph 5.0 - 6 s; EST mid' }" },
  { id: 'bmv-em3e30', kind: 'em3e30', sw: 'em3e30', cyl: 4, mount: 'long', doors: TWO, stock: '[6, 3, 5, 4, 8]', eng: "[2.3, 'na']", third: '#16181d',
    tyre: [0.205, 0.6065, 0.381, '205/55 R15'], size: '{ len: 4.345, wid: 1.68, lf: 1.281, lr: 1.281, trackWidth: 1.418 }',
    used: "{ used: 55000, parts: 'dear' }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null,
    profile: "{ len: 4.345, waist: 0.9, glass: [0.16, 0.66], roof: [[0, 0.65], [0.02, 1.0], [0.12, 1.02],\n    [0.3, 1.37], [0.55, 1.37], [0.68, 1.0], [0.95, 0.8], [1, 0.55]] }",
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'BMW M3 E30 195 PS (1986-91, 5MT, RWD)', topKph: 230, zeroTo100: 6.8,\n    note: 'auto-data.net M3 coupe E30 2.3 195hp cat: 230 km/h, 6.8 s' }" },
  { id: 'alpha-155ts', kind: 'alfa155', sw: 'alfa155', cyl: 4, mount: 'trans', doors: FOUR, stock: '[4, 3, 4, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.205, 0.586, 0.381, '205/50 R15'], size: '{ len: 4.443, wid: 1.7, lf: 0.965, lr: 1.575, trackWidth: 1.444 }',
    used: "{ used: 3000 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null, profile: `{ len: 4.443, waist: 0.95, glass: [0.2, 0.66], roof: ${SALOON} }`,
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Alfa Romeo 155 2.0 Twin Spark 16V 150 PS (1995-98, 5MT, FWD)', topKph: 208,\n    zeroTo100: 9.0, note: 'ultimatespecs.com 155 2.0 16v TS: 208 km/h, 9.0 s' }" },
  { id: 'honder-accord', kind: 'accord', sw: 'accord', cyl: 4, mount: 'trans', doors: FOUR, stock: '[4, 3, 3, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.195, 0.615, 0.381, '195/60 R15'], size: '{ len: 4.595, wid: 1.75, lf: 1.015, lr: 1.655, trackWidth: 1.5 }',
    used: "{ used: 1500 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null, profile: `{ len: 4.595, waist: 0.95, glass: [0.2, 0.66], roof: ${SALOON} }`,
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Honda Accord 2.0i 147 hp (6th gen, 1998-2002, 5MT, FWD)', topKph: 210,\n    zeroTo100: 10.6, note: 'auto-data.net Accord VI hatchback 2.0i 16v 147hp: 210 km/h, 10.6 s' }" },
  { id: 'nissun-primerah', kind: 'primerah', sw: 'primerah', cyl: 4, mount: 'trans', doors: FOUR, stock: '[4, 3, 4, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.195, 0.59, 0.356, '195/60 R14'], size: '{ len: 4.4, wid: 1.7, lf: 1.02, lr: 1.53, trackWidth: 1.465 }',
    used: "{ used: 1500 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null, profile: `{ len: 4.4, waist: 0.95, glass: [0.2, 0.66], roof: ${SALOON} }`,
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Nissan Primera 2.0 GT P10 150 PS (1990-96, 5MT, FWD)', topKph: 220, zeroTo100: 8.4,\n    note: 'auto-data.net Primera P10 2.0 GT 150hp: 220 km/h, 8.4 s' }" },
  { id: 'vaxhaul-vectrah', kind: 'vectrah', sw: 'vectrah', cyl: 4, mount: 'trans', doors: FOUR, stock: '[3, 3, 3, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.195, 0.6345, 0.381, '195/65 R15'], size: '{ len: 4.495, wid: 1.71, lf: 1.055, lr: 1.582, trackWidth: 1.466 }',
    used: "{ used: 800 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null, profile: `{ len: 4.495, waist: 0.95, glass: [0.2, 0.66], roof: ${SALOON} }`,
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Vauxhall Vectra B 2.0 16V 136 PS (1995-2002, 5MT, FWD)', topKph: 215, zeroTo100: 10,\n    note: 'auto-data.net Vectra B 2.0i 16v 136hp: 215 km/h, 10 s' }" },
  { id: 'renolt-lagoona', kind: 'lagoona', sw: 'lagoona', cyl: 4, mount: 'trans', doors: FOUR, stock: '[4, 3, 3, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.195, 0.615, 0.381, '195/60 R15'], size: '{ len: 4.508, wid: 1.752, lf: 1.041, lr: 1.629, trackWidth: 1.476 }',
    used: "{ used: 800 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null, profile: `{ len: 4.508, waist: 0.95, glass: [0.08, 0.66], roof: ${HATCH} }`,
    spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Renault Laguna I 2.0 16V 140 PS (1994-2001, 5MT, FWD)', topKph: 205, zeroTo100: 9.8,\n    note: 'auto-data.net Laguna 2.0 i 16V 140hp: 205 km/h, 9.8 s' }" },
  { id: 'citrone-xsarah', kind: 'xsarah', sw: 'xsarah', cyl: 4, mount: 'trans', doors: TWO, stock: '[5, 3, 4, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: [0.195, 0.5955, 0.381, '195/55 R15'], size: '{ len: 4.188, wid: 1.705, lf: 0.965, lr: 1.575, trackWidth: 1.44 }',
    used: "{ used: 3500 }", roll: '{ round: 0.55, side: 0.5 }', wake: 0.45, turbo: null,
    profile: "{ len: 4.188, waist: 0.9, glass: [0.1, 0.66], roof: [[0, 0.65], [0.03, 1.1], [0.1, 1.3],\n    [0.5, 1.37], [0.66, 1.0], [0.95, 0.8], [1, 0.55]] }",
    spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Citroen Xsara VTS 167 PS (1998-2004, 5MT, FWD)', topKph: 220, zeroTo100: 8.0,\n    note: 'cars-data.com Xsara coupe 2.0i 16V 167hp VTS: 220 km/h, 8.0 s' }" },
];
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  const lineStart = text.lastIndexOf('\n', at) + 1;
  return text.slice(0, lineStart) + add + text.slice(lineStart);
};
const each = (fn) => CARS.map(fn).join('');
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 9 (newcars10.ts; ENGINE by power to weight)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each((c) => `  '${c.id}': { wF: ${c.tyre[0]}, wR: ${c.tyre[0]}, dia: ${c.tyre[1]}, rim: ${c.tyre[2]} },   // ${c.tyre[3]}\n`));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => `  '${c.id}': ${c.size},\n`)));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.used},\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", '  // CAR BATCH 9 (EST: the Quattro\'s and the RS200\'s big laggy turbos, the Metro\'s T3)\n' + CARS.filter((c) => c.turbo).map((c) => `  '${c.id}': ${c.turbo},\n`).join('')));
edit('src/render/carprofile.ts', (s) => before(s, "  'smurt-roadstar': { len:", each((c) => `  '${c.id}': ${c.profile},\n`)));
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': null,\n`)));
edit('src/render/carsprite.ts', (s) => before(s, "    roadstar: [0.66, 1],", each((c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': ${c.real},\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // CAR BATCH 9 (owner 12-07: the road base cars of the touring, rally, RX and Group B cars;\n  // newcars10.ts, render/newcarlooks10.ts), each its own switch\n" + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
// carbits8.ts: doors and crash parts
const door = (c) => (c.doors === FOUR ? 'FOUR' : 'TWO');
writeFileSync('src/carbits8.ts', `// carbits8.ts - CAR BATCH 9's doors, mirrors and crash parts (newcars10.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 9's cars. */
export const BATCH9_DOORS: Record<string, CarDoors> = {
${each((c) => `  '${c.id}': { doors: ${door(c)}, mirrors: PAINT },\n`)}};

// the common front-engined body: bonnet, a pipe on the right, the engine under it
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 9's cars. */
export const BATCH9_BITS: Record<string, CarBits> = {
${each((c) => (c.engine === 'mid' ? `  '${c.id}': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',\n    cyl: ${c.cyl}, layout: 'inline', mount: '${c.mount}', radiator: 'front' },\n` : `  '${c.id}': { ...FRONT, rear: 'boot', cyl: ${c.cyl}, layout: 'inline', mount: '${c.mount}' },\n`))}};
`);
edit('src/carbits.ts', (s) => {
  s = s.replace("import { BATCH7_BITS, BATCH7_DOORS } from './carbits7.ts';", "import { BATCH7_BITS, BATCH7_DOORS } from './carbits7.ts';\nimport { BATCH9_BITS, BATCH9_DOORS } from './carbits8.ts';");
  s = s.replace("  ...BATCH7_DOORS,", "  ...BATCH7_DOORS,\n  ...BATCH9_DOORS,");
  return s.replace("  ...BATCH7_BITS,", "  ...BATCH7_BITS,\n  ...BATCH9_BITS,");
});
edit('src/newcars.ts', (s) => s.replace("import { BATCH7_CARS } from './newcars9.ts';", "import { BATCH7_CARS } from './newcars9.ts';\nimport { BATCH9_CARS } from './newcars10.ts';").replace("  ...BATCH7_CARS];", "  ...BATCH7_CARS, ...BATCH9_CARS];"));
edit('src/ai/trafficCtx.ts', (s) => {
  s = s.replace("import { BATCH7_TRAFFIC, batch7Share } from '../newcars9.ts';", "import { BATCH7_TRAFFIC, batch7Share } from '../newcars9.ts';\nimport { BATCH9_TRAFFIC, batch9Share } from '../newcars10.ts';");
  s = s.replace("- batch7Share('saloon-rwd')],", "- batch7Share('saloon-rwd')\n    - batch9Share('saloon-rwd')],");
  s = s.replace("- batch7Share('hatch-rwd')],", "- batch7Share('hatch-rwd')\n    - batch9Share('hatch-rwd')],");
  return s.replace("  ...BATCH7_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n", "  ...BATCH7_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 9, each at its share while its switch is on (newcars10.ts)\n  ...BATCH9_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n");
});
edit('src/render/carlooks.ts', (s) => s.replace('import { BATCH7_LOOKS } from "./newcarlooks9.ts";', 'import { BATCH7_LOOKS } from "./newcarlooks9.ts";\nimport { BATCH9_LOOKS } from "./newcarlooks10.ts";').replace("...BATCH7_LOOKS,", "...BATCH7_LOOKS, ...BATCH9_LOOKS,"));
console.log('done');
