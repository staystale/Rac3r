// registers CAR BATCH 11's ten cars (newcars14.ts rows, then each map a car lives in): one-shot,
// node tools/scratch/_addcars11.mjs (re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';
import { CARS, FOUR } from './_cars11data.mjs';

const tyreD = (w, a, r) => +(2 * w * a / 100000 + r * 0.0254).toFixed(4);
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  const lineStart = text.lastIndexOf('\n', at) + 1;
  return text.slice(0, lineStart) + add + text.slice(lineStart);
};
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from);
  return text.replace(from, to);
};
const each = (fn) => CARS.map(fn).join('');
// the final drive: the engine's rpm near the power peak at the real top speed, over the top gear
for (const c of CARS) {
  const r = (2 * c.tyre[0] * c.tyre[1] / 100000 + c.tyre[2] * 0.0254) / 2;
  const wheelRpm = (c.top / 3.6) / (2 * Math.PI * r) * 60;
  const kwAt = Number(/kwAt: (\d+)/.exec(c.curve)[1]);
  c.final = +(kwAt * 0.85 / (wheelRpm * c.gears[c.gears.length - 1])).toFixed(2);
}
const rowOf = (c) => `${c.comment}
const ${c.kind.toUpperCase()}: RosterRow = {
  id: '${c.id}', name: '${c.name}', kind: '${c.kind}', cls: '${c.cls}',
  rimIn: ${c.tyre[2]},   // its real rim, inches (what tyres fit)
  cg: ${c.cg}, rideH: ${c.rideH}, cyl: ${c.cyl},
  aids: { ${c.aids} },
  mass: ${c.mass}, lf: ${c.lf}, lr: ${c.lr}, len: ${c.len}, wid: ${c.wid}, trackWidth: ${c.track},
  tyreWidth: ${c.tyre[0] / 1000}, wheelR: tyreR(${c.tyre.join(', ')}),
  drive: ${c.drive}, brakeBiasF: ${c.bias}, caF: ${Math.round(c.mass * 80 / 1000) * 1000},
  caR: ${Math.round(c.mass * 66 / 1000) * 1000}, mu: ${c.mu},
  curve: realCurve({ ${c.curve} }),
  redline: ${c.red[0]}, upshiftRpm: ${c.red[1]}, downshiftRpm: ${c.red[2]}, idleRpm: ${c.red[3]},
  gears: [${c.gears.join(', ')}], finalDrive: ${c.final},
  dragC: dragOf(${c.cd[0]}, ${c.cd[1]}),
  susF: ${c.sus[0]}, susZ: ${c.sus[1]},
  paint: '${c.colours[0]}', trim: '${c.colours[1]}', glass: '${c.colours[2]}', rim: '${c.colours[3]}',
};
`;
writeFileSync('src/newcars14.ts', `// newcars14.ts - CAR BATCH 11, THE THIN ROAD CLASSES (owner: road classes need no race-version
// system; future batches pad thin classes): ten real road cars into the Estate 1.5-1.6 L, 2.0 L and
// over 2.0 L, the Lightweight, the Supercar, the Muscle and the SUV over 2.0 L classes: the
// Pugoat 306 Break, the Folksvagon Passatt Variant and the Fjord Mondayo Estate, the Ordi Arr-Ess4
// Avant (the estates), the Lotuss Too-Eleven and the Bak Monno (the lightweights), the Lamburghini
// Diabolo VT and the Freeari F355 (the supercars), the Doge Challenga R/T 383 (the muscle car) and
// the BMV Eks5 3.0d. Not repeated: the roster has the Volvoh 240 / 740 / 850 / V70 estates, the
// Pugoat 406 Estate, the Octayevia and Loggan estates, the Caterpillar Seven, the Aerial Atomm, the
// Fjord Mustung, the Doge Chargah, the Strange Rover and the Showgun. Each behind its own switch
// (core/fixes.ts) until the owner passes it; the estates and the X5 in the UK traffic at their share
// (SHARE_PER_CAR), the rest in none. The figures are published ones where a page gave them (each
// row's comment names it); every number marked EST is a guess and says why. The names are PROPOSED
// 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each(rowOf)}
/** One batch-11 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch11Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB; no model-level DfT VEH0120 was available offline, so ALL are EST by
// each model's UK sales and age): 306 Break ~6,000, Passat B5.5 estate ~15,000, Mondeo Mk4 estate
// ~60,000, RS4 B5 ~300, X5 E53 ~30,000; the supercars, lightweights and the Challenger none.
const CARS: Batch11Car[] = [
${CARS.map((c) => `  { row: ${c.kind.toUpperCase()}, isOn: FIX.${c.sw}, licensed: ${c.licensed}, from: '${c.from}' },\n`).join('')}];

/** Car batch 11's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH11_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 11's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH11_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 11 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch11Share = (genericId: string): number => BATCH11_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 11 (newcars14.ts; ENGINE by power to weight)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each((c) => `  '${c.id}': { wF: ${c.tyre[0] / 1000}, wR: ${c.tyre[0] / 1000}, dia: ${tyreD(...c.tyre)}, rim: ${+(c.tyre[2] * 0.0254).toFixed(3)} },   // ${c.tyre[0]}/${c.tyre[1]} R${c.tyre[2]}\n`));
});
const sizeOf = (c) => `{ len: ${c.len}, wid: ${c.wid}, lf: ${c.lf}, lr: ${c.lr}, trackWidth: ${c.track} }`;
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => `  '${c.id}': ${sizeOf(c)},\n`)));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.used},\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", CARS.filter((c) => c.turbo).map((c) => `  '${c.id}': ${c.turbo},\n`).join('')));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // car batch 11 (EST from photos): each its own roof line\n' + each((c) => `  '${c.id}': { len: ${c.len}, waist: ${c.pwaist}, glass: ${c.pglass},\n    roof: ${c.profile.replace(/(\[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], )/, '$1\n      ')} },\n`) + s.slice(i);
});
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': null,\n`)));
edit('src/render/carsprite.ts', (s) => before(s, "    roadstar: [0.66, 1],", each((c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': { real: '${c.real}', topKph: ${c.top},\n    zeroTo100: ${c.zero}, note: '${c.realNote}' },\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // CAR BATCH 11 (the thin road classes; newcars14.ts, render/newcarlooks14.ts), each its own\n  // switch\n" + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
const door = (c) => (c.doors === FOUR ? 'FOUR' : 'TWO');
const doorsOf = (c) => (c.doors === 'OPEN' ? "{ doors: [], bumper: 'none', mirrors: 'none' }" : `{ doors: ${door(c)}, mirrors: PAINT }`);
const bitsOf = (c) => {
  if (c.doors === 'OPEN') {
    return `  '${c.id}': { pipes: 1, pipesAt: 'right', front: 'none', rear: 'none', engine: 'mid',\n    cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}', radiator: 'front' },\n`;
  }
  if (c.engine === 'mid') {
    return `  '${c.id}': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'none', engine: 'mid',\n    cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}', radiator: 'sides' },\n`;
  }
  return `  '${c.id}': { ...FRONT, cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}' },\n`;
};
writeFileSync('src/carbits11.ts', `// carbits11.ts - CAR BATCH 11's doors, mirrors and crash parts (newcars14.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 11's cars. */
export const BATCH11_DOORS: Record<string, CarDoors> = {
${each((c) => `  '${c.id}': ${doorsOf(c)},\n`)}};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 11's cars. */
export const BATCH11_BITS: Record<string, CarBits> = {
${each(bitsOf)}};
`);
edit('src/carbits.ts', (s) => {
  s = swap(s, "import { BATCH10_BITS, BATCH10_DOORS } from './carbits10.ts';", "import { BATCH10_BITS, BATCH10_DOORS } from './carbits10.ts';\nimport { BATCH11_BITS, BATCH11_DOORS } from './carbits11.ts';");
  s = swap(s, "...BATCH10_DOORS,", "...BATCH10_DOORS, ...BATCH11_DOORS,");
  return swap(s, "...BATCH10_BITS,", "...BATCH10_BITS, ...BATCH11_BITS,");
});
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { BATCH10_CARS } from './newcars13.ts';", "import { BATCH10_CARS } from './newcars13.ts';\nimport { BATCH11_CARS } from './newcars14.ts';");
  return swap(s, "  ...BATCH10_CARS];", "  ...BATCH10_CARS, ...BATCH11_CARS];");
});
edit('src/ai/trafficCtx.ts', (s) => {
  s = swap(s, "import { BATCH10_TRAFFIC, batch10Share } from '../newcars13.ts';", "import { BATCH10_TRAFFIC, batch10Share } from '../newcars13.ts';\nimport { BATCH11_TRAFFIC, batch11Share } from '../newcars14.ts';");
  s = swap(s, "- batch6Share('estate-4x4') - batch6bShare('estate-4x4') - batch7Share('estate-4x4')],", "- batch6Share('estate-4x4') - batch6bShare('estate-4x4') - batch7Share('estate-4x4')\n    - batch11Share('estate-4x4')],");
  return swap(s, "  // car batch 10, each at its share", "  // car batch 11, each at its share while its switch is on (newcars14.ts)\n  ...BATCH11_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 10, each at its share");
});
edit('src/render/carlooks.ts', (s) => {
  s = swap(s, 'import { BATCH10_LOOKS } from "./newcarlooks13.ts";', 'import { BATCH10_LOOKS } from "./newcarlooks13.ts";\nimport { BATCH11_LOOKS } from "./newcarlooks14.ts";');
  return swap(s, '...BATCH10_LOOKS,', '...BATCH10_LOOKS, ...BATCH11_LOOKS,');
});
edit('src/carclass.ts', (s) => {
  s = swap(s, "    cars: ['octayevia-mk3', 'darcia-loggan'] },", "    cars: ['octayevia-mk3', 'darcia-loggan', ...whileOn(FIX.break306, 'pugoat-306est')] },");
  s = swap(s, "    cars: ['ordi-a4', 'pugoat-406est'] },", "    cars: ['ordi-a4', 'pugoat-406est', ...whileOn(FIX.passatt, 'folks-passatt20'),\n      ...whileOn(FIX.mondayoest, 'fjord-mondayoest')] },");
  s = swap(s, "    cars: ['estate-4x4', 'volvoh-850t5r'] },", "    cars: ['estate-4x4', 'volvoh-850t5r', ...whileOn(FIX.rs4, 'ordi-arrs4avant')] },");
  s = swap(s, "    cars: ['seven-420r', 'aerial-atomm'] },", "    cars: ['seven-420r', 'aerial-atomm', ...whileOn(FIX.eleven, 'lotuss-eleven'),\n      ...whileOn(FIX.monno, 'bak-monno')] },");
  s = swap(s, "    cars: ['lambo-awd', 'ordi-arr8',\n      'nissun-gtarr'] },", "    cars: ['lambo-awd', 'ordi-arr8',\n      'nissun-gtarr', ...whileOn(FIX.diabolo, 'lamburghini-diabolo'),\n      ...whileOn(FIX.f355, 'freeari-f355')] },");
  s = swap(s, "    cars: ['muscle-rwd', 'fjord-mustung',\n      'doge-chargah'] },", "    cars: ['muscle-rwd', 'fjord-mustung',\n      'doge-chargah', ...whileOn(FIX.challenga, 'doge-challenga383')] },");
  return swap(s, "cars: ['strange-l322', 'mitsubushy-showgun', ...whileOn(FIX.hylux, 'toyoter-hylux')] },", "cars: ['strange-l322', 'mitsubushy-showgun', ...whileOn(FIX.hylux, 'toyoter-hylux'),\n      ...whileOn(FIX.eks5, 'bmv-eks5d')] },");
});
const entries = CARS.map((c) => `  {\n    id: '${c.sw}',\n    added: '2026-12-08',\n    name: 'Car batch 11: the ${c.name}',\n    where: 'Test link + &${c.sw}=1: pick it in the garage '\n      + '(see its class in the garage); a race in its class',\n    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '\n      + 'and sound against the real car; a crash for its parts; a roll.',\n    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '\n      + 'missing or wrong in a crash, a wrong size beside other cars.',\n  },\n`).join('');
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entries));
console.log('done\n' + CARS.map((c) => c.id + ' final ' + c.final).join('\n'));
