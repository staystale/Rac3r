// registers the three Next Gen Cup cars (newcars15.ts rows, then each map a car lives in): one-shot,
// node tools/scratch/_addnextgen.mjs (re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';

const CARS = [
  { id: 'naffcar-chevvy', sw: 'nextgen1', name: 'Naffcar Chevvy Camarro ZL1', paint: '#f2c500',
    trim: '#16181d', third: '#16181d', maker: 'Chevrolet Camaro ZL1' },
  { id: 'naffcar-fjord', sw: 'nextgen2', name: 'Naffcar Fjord Mustung Dark Hoarse', paint: '#1f4e9c',
    trim: '#f0f0f0', third: '#f0f0f0', maker: 'Ford Mustang Dark Horse' },
  { id: 'naffcar-toyoter', sw: 'nextgen3', name: 'Naffcar Toyoter Camree XSE', paint: '#c42a22',
    trim: '#f0f0f0', third: '#16181d', maker: 'Toyota Camry XSE' },
];
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  return text.slice(0, text.lastIndexOf('\n', at) + 1) + add + text.slice(text.lastIndexOf('\n', at) + 1);
};
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from);
  return text.replace(from, to);
};
const each = (fn) => CARS.map(fn).join('');

const SPEC = `  rimIn: 18,   // its real rim, inches (what tyres fit)
  cyl: 8, cg: 0.48, rideH: 0.1,
  aids: { abs: false, tcs: false },
  mass: 1542, lf: 1.35, lr: 1.444, len: 4.912, wid: 1.996, trackWidth: 1.85,
  tyreWidth: 0.33, wheelR: 0.356,
  drive: 0.0, brakeBiasF: 0.65, caF: 139244, caR: 149559, mu: 1.74,
  curve: realCurve({ idle: 1500, low: 0.6, nm: 610, nmFrom: 6500, nmTo: 7500,
    kw: 500, kwAt: 9000, redline: 9500 }),
  redline: 9500, upshiftRpm: 9200, downshiftRpm: 5500, idleRpm: 1500,
  gears: [2.85, 1.97, 1.49, 1.2, 1.0], finalDrive: 3.9, dragC: dragOf(1.0, 0.9),
  aeroK: 1.1, downforceF: 0.8, downforceR: 1.2,
  susF: 2.1, susZ: 0.35,`;
writeFileSync('src/newcars15.ts', `// newcars15.ts - THE NEXT GEN CUP CARS (owner 12-07: "a NASCAR rebuild so it's like a modern day
// NASCAR ... 5 different ones for the different manufacturers ... just so there's some variation
// to pick from"): in real life one spec chassis with a manufacturer body, three manufacturers, so
// three cars on ONE shared spec - the Naffcar Chevvy Camarro ZL1, the Naffcar Fjord Mustung Dark
// Hoarse and the Naffcar Toyoter Camree XSE - in the oval class Naffcar beside the older Naffcar
// V8, so a Naffcar race deals a mixed field. Sources (en.wikipedia.org/wiki/Next_Gen_(NASCAR)):
// the 5.86 L naturally aspirated V8 (Chevrolet R07, Ford FR9, Toyota TRD) at 670 hp, rear drive,
// 3,400 lb (1,542 kg) minimum with the driver, a five-speed sequential (Xtrac), independent rear
// suspension, 18-inch single-nut BBS wheels, 110 in (2,794 mm) wheelbase, 193.4 in (4,912 mm) long,
// 78.6 in (1,996 mm) wide, 50.4 in (1,280 mm) high, a rear diffuser. The rows share the Naffcar
// V8's measured spec (src/cars.ts): EST (not on the page) the 670 hp's rpm (9,000: the rev limit 9,500),
// the torque (610 Nm), the ratios and the final drive, the Goodyear slick's grip and width, Cd x A,
// the CG height, the springs. Each behind its own switch (core/fixes.ts) until the owner passes it.
// The names are PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve } from './realcars.ts';

${each((c) => `/** ${c.maker}: the Next Gen body, the one spec. */
const ${c.id.replace(/[^a-z]/g, '').toUpperCase()}: RosterRow = {
  id: '${c.id}', name: '${c.name}', kind: 'stock', cls: 'oval',
${SPEC}
  paint: '${c.paint}', trim: '${c.trim}', glass: '#2a2f38', rim: '#16181d',
};
`)}
/** The Next Gen cars that are switched on (newcars.ts NEW_CARS takes them). */
export const NEXTGEN_CARS: RosterRow[] = [
${CARS.map((c) => `  ...(FIX.${c.sw} ? [${c.id.replace(/[^a-z]/g, '').toUpperCase()}] : []),\n`).join('')}];
`);
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // the three Next Gen Cup cars (newcars15.ts, render/newcarlooks15.ts)\n" + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { BATCH11_CARS } from './newcars14.ts';", "import { BATCH11_CARS } from './newcars14.ts';\nimport { NEXTGEN_CARS } from './newcars15.ts';");
  return swap(s, "...BATCH11_CARS];", "...BATCH11_CARS,\n  ...NEXTGEN_CARS];");
});
edit('src/carclass.ts', (s) => swap(s, "{ family: 'oval', type: 'Naffcar', band: '', cars: ['naffcar'] },", "{ family: 'oval', type: 'Naffcar', band: '',\n    cars: ['naffcar', ...whileOn(FIX.nextgen1, 'naffcar-chevvy'),\n      ...whileOn(FIX.nextgen2, 'naffcar-fjord'), ...whileOn(FIX.nextgen3, 'naffcar-toyoter')] },"));
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // the Next Gen Cup cars: the Naffcar V8\'s levels\n' + each((c) => `  '${c.id}': [8, 8, 8, 8, 8],\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': [5.9, 'na'],\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each((c) => `  '${c.id}': { wF: 0.33, wR: 0.33, dia: 0.712, rim: 0.457 },   // EST Next Gen 18-inch\n`));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => `  '${c.id}': { len: 4.912, wid: 1.996, lf: 1.35, lr: 1.444, trackWidth: 1.85 },\n`)));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': { used: 200000 },\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': { round: 0.35, side: 0.35 },\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': 1,\n`)));
edit('src/physics/roofflaps.ts', (s) => swap(s, "const ROOF_CARS = new Set(['naffcar']);", "const ROOF_CARS = new Set(['naffcar', 'naffcar-chevvy', 'naffcar-fjord', 'naffcar-toyoter']);"));
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': crests([0.04, 0.18], [0.32, 0.54], [0.69, 0.95]),\n`)));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // the Next Gen Cup cars: the Naffcar V8\'s roof line\n' + each((c) => `  '${c.id}': { len: 4.912, waist: 0.95, glass: [0.3, 0.62], roof: [[0, 0.72], [0.02, 1.0],\n    [0.14, 1.0], [0.3, 1.3], [0.55, 1.3], [0.66, 0.95], [0.97, 0.8], [1, 0.5]] },\n`) + s.slice(i);
});
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': { real: 'NASCAR Cup Next Gen: ${c.maker} (670 hp 5.86 V8, 5-speed sequential, 1,542 kg)',\n    topKph: 320, zeroTo100: 3.5, note: 'Wikipedia Next Gen (NASCAR): 670 hp, 3,400 lb, 5-speed sequential; top speed and 0-100 EST as the Naffcar V8' },\n`)));
edit('src/carbits.ts', (s) => {
  s = swap(s, "import { BATCH11_BITS, BATCH11_DOORS } from './carbits11.ts';", "import { BATCH11_BITS, BATCH11_DOORS } from './carbits11.ts';\nimport { NEXTGEN_BITS, NEXTGEN_DOORS } from './carbits12.ts';");
  s = swap(s, "...BATCH11_DOORS,", "...BATCH11_DOORS, ...NEXTGEN_DOORS,");
  return swap(s, "...BATCH11_BITS,", "...BATCH11_BITS, ...NEXTGEN_BITS,");
});
writeFileSync('src/carbits12.ts', `// carbits12.ts - THE NEXT GEN CUP CARS' doors, mirrors and crash parts (newcars15.ts), as the
// Naffcar V8's (carbits.ts): carbits.ts spreads them into CAR_DOORS and CAR_BITS (a file of its
// own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

/** The doors and mirrors: a welded door skin with no window, the mirrors in the body's colour. */
export const NEXTGEN_DOORS: Record<string, CarDoors> = {
${each((c) => `  '${c.id}': { doors: [[0.36, 0.64]], sheet: true, mirrors: { at: 0.565, col: 'paint' } },\n`)}};

/** The crash parts: side pipes on the right, the spoiler, the V8 along the car. */
export const NEXTGEN_BITS: Record<string, CarBits> = {
${each((c) => `  '${c.id}': { pipes: 2, pipesAt: 'right', front: 'bonnet', rear: 'spoiler',\n    engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' },\n`)}};
`);
edit('src/render/carlooks.ts', (s) => {
  s = swap(s, 'import { BATCH11_LOOKS } from "./newcarlooks14.ts";', 'import { BATCH11_LOOKS } from "./newcarlooks14.ts";\nimport { NEXTGEN_LOOKS } from "./newcarlooks15.ts";');
  return swap(s, '...BATCH11_LOOKS,', '...BATCH11_LOOKS, ...NEXTGEN_LOOKS,');
});
const entries = CARS.map((c) => `  {\n    id: '${c.sw}',\n    added: '2026-12-08',\n    name: 'Next Gen Cup car: the ${c.name} (${c.maker})',\n    where: 'Test link + &${c.sw}=1: pick it in the garage (OVAL / Naffcar); a race on Dieatona',\n    try: 'Look at it in the garage and in a race (top view): its nose, grille and tail against the '\n      + 'other Naffcars; a mixed Naffcar field on the oval; drive it; a crash for its parts.',\n    wrong: 'Looks like the other Naffcars, a different speed from them (they share one spec), a '\n      + 'part that is missing or wrong in a crash.',\n  },\n`).join('');
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entries));
console.log('done');
