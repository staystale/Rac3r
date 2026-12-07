// registers CAR BATCH 10's ten cars (newcars13.ts rows, then each map a car lives in): one-shot,
// node tools/scratch/_addcars10.mjs (re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';
import { CARS, FOUR } from './_cars10data.mjs';

const tyreD = (w, a, r) => +(2 * w * a / 100000 + r * 0.0254).toFixed(4);
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  const lineStart = text.lastIndexOf('\n', at) + 1;
  return text.slice(0, lineStart) + add + text.slice(lineStart);
};
const each = (fn) => CARS.map(fn).join('');
// the final drive: the engine's rpm near the power peak at the real top speed, over the top gear
for (const c of CARS) {
  const r = (2 * c.tyre[0] * c.tyre[1] / 100000 + c.tyre[2] * 0.0254) / 2;
  const wheelRpm = (c.top / 3.6) / (2 * Math.PI * r) * 60;
  const kwAt = Number(/kwAt: (\d+)/.exec(c.curve)[1]);
  c.final = +(kwAt * (c.kind === 'crex' ? 1.0 : 0.82) / (wheelRpm * c.gears[c.gears.length - 1])).toFixed(2);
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
const LICENSED = [15000, 1500, 12000, 2000, 330000, 20000, 15000, 100000, 400, 150];
writeFileSync('src/newcars13.ts', `// newcars13.ts - CAR BATCH 10, PADDING THE THIN CLASSES (owner rule: future car batches pad thin
// classes - rally, RX and the beginners first; "classes are a career ladder"): ten ROAD cars a
// beginner knows, into the cheapest, slowest bands first and then the bases of rally cars: the
// Folksvagon Beetel 1200 (City tier), the Fyat Uno 1.1, the Renolt Cleo 1.2, the Fyat Pandah 4x4
// and the Toyoter Aygoh (up to 1.2 L), the Nissun Mikra 1.3 and the Fjord Fiestah 1.25 (1.3-1.4
// L), the Fjord Fokuss 1.6 (1.5-1.6 L), the Honder CRX 1.6 VTi (Sports 1.5-1.6 L, a thin class)
// and the Nissun Pulsah GTi-Arr (Hatch over 2.0 L: a Group A rally base). Not repeated: the roster
// already has the Seat Ibeefa, the Fjord Kar, the Honder Jass, the Darcia Sandyro, the Pugoat 106
// and 205, the Citrone Saxo, the Toyoter Yawris, the Vaxhaul Coarsa, the Fiester, the Pollo and the
// Minnie. Each behind its own switch (core/fixes.ts) until the owner passes it, and in the UK
// traffic at its share (SHARE_PER_CAR). The figures are published ones where a page gave them (each
// row's comment names it); every number marked EST is a guess and says why. The names are PROPOSED
// 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each(rowOf)}
/** One batch-10 car: its row, its switch, its UK licensed count and the generic car it comes off. */
interface Batch10Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB; no model-level DfT VEH0120 was available offline, so ALL are EST by
// each model's UK sales and age): Beetle ~15,000 (many SORN), Uno ~1,500, Clio I ~12,000, Panda 4x4
// I ~2,000, Aygo (all) ~330,000, Micra K11 ~20,000, Fiesta Mk4 ~15,000, Focus Mk1 ~100,000, CRX
// ~400, Pulsar GTI-R ~150.
const CARS: Batch10Car[] = [
${CARS.map((c, i) => `  { row: ${c.kind.toUpperCase()}, isOn: FIX.${c.sw}, licensed: ${LICENSED[i]}, from: 'hatch-fwd' },\n`).join('')}];

/** Car batch 10's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH10_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 10's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH10_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 10 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch10Share = (genericId: string): number => BATCH10_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 10 (newcars13.ts; ENGINE by power to weight)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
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
  return s.slice(0, i) + '  // car batch 10 (EST from photos): each its own roof line\n' + each((c) => `  '${c.id}': { len: ${c.len}, waist: ${c.pwaist}, glass: ${c.pglass},\n    roof: ${c.profile} },\n`) + s.slice(i);
});
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': null,\n`)));
edit('src/render/carsprite.ts', (s) => before(s, "    roadstar: [0.66, 1],", each((c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': { real: '${c.real}', topKph: ${c.top},\n    zeroTo100: ${c.zero}, note: '${c.realNote}' },\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // CAR BATCH 10 (padding the thin classes; newcars13.ts, render/newcarlooks13.ts), each its own\n  // switch\n" + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
const door = (c) => (c.doors === FOUR ? 'FOUR' : 'TWO');
const bitsOf = (c) => (c.engine === 'rear'
  ? `  '${c.id}': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'rear',\n    cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}', radiator: 'rear' },\n`
  : `  '${c.id}': { ...FRONT, cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}' },\n`);
writeFileSync('src/carbits10.ts', `// carbits10.ts - CAR BATCH 10's doors, mirrors and crash parts (newcars13.ts): carbits.ts spreads
// them into CAR_DOORS and CAR_BITS (a file of its own: carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 10's cars. */
export const BATCH10_DOORS: Record<string, CarDoors> = {
${each((c) => `  '${c.id}': { doors: ${door(c)}, mirrors: PAINT },\n`)}};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 10's cars. */
export const BATCH10_BITS: Record<string, CarBits> = {
${each(bitsOf)}};
`);
edit('src/carbits.ts', (s) => {
  s = s.replace("import { BATCH8_BITS, BATCH8_DOORS } from './carbits9.ts';", "import { BATCH8_BITS, BATCH8_DOORS } from './carbits9.ts';\nimport { BATCH10_BITS, BATCH10_DOORS } from './carbits10.ts';");
  s = s.replace("  ...BATCH9_DOORS, ...BATCH8_DOORS,", "  ...BATCH9_DOORS, ...BATCH8_DOORS, ...BATCH10_DOORS,");
  return s.replace("  ...BATCH9_BITS, ...BATCH8_BITS,", "  ...BATCH9_BITS, ...BATCH8_BITS, ...BATCH10_BITS,");
});
edit('src/newcars.ts', (s) => s.replace("import { BATCH8_CARS } from './newcars12.ts';", "import { BATCH8_CARS } from './newcars12.ts';\nimport { BATCH10_CARS } from './newcars13.ts';").replace("...SST_CARS, ...BATCH8_CARS];", "...SST_CARS, ...BATCH8_CARS,\n  ...BATCH10_CARS];"));
edit('src/ai/trafficCtx.ts', (s) => {
  s = s.replace("import { BATCH8_TRAFFIC, batch8VanShare } from '../newcars12.ts';", "import { BATCH8_TRAFFIC, batch8VanShare } from '../newcars12.ts';\nimport { BATCH10_TRAFFIC, batch10Share } from '../newcars13.ts';");
  s = s.replace("- NOVICES - GULFMK2S - PUGOAT205S - CINQS - batch5Share('hatch-fwd')],", "- NOVICES - GULFMK2S - PUGOAT205S - CINQS - batch5Share('hatch-fwd')\n    - batch10Share('hatch-fwd')],");
  return s.replace("  // car batch 8 part A's vans", "  // car batch 10, each at its share while its switch is on (newcars13.ts)\n  ...BATCH10_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 8 part A's vans");
});
edit('src/render/carlooks.ts', (s) => s.replace('import { BATCH8_LOOKS } from "./newcarlooks12.ts";', 'import { BATCH8_LOOKS } from "./newcarlooks12.ts";\nimport { BATCH10_LOOKS } from "./newcarlooks13.ts";').replace('  ...SST_LOOKS, ...BATCH8_LOOKS,', '  ...SST_LOOKS, ...BATCH8_LOOKS, ...BATCH10_LOOKS,'));
edit('src/carclass.ts', (s) => {
  s = s.replace("cars: ['pollo-6r', 'yawris-xp90', 'pugoat-106', 'coarsa-c', 'fiester-mk7'] },", "cars: ['pollo-6r', 'yawris-xp90', 'pugoat-106', 'coarsa-c', 'fiester-mk7',\n      ...whileOn(FIX.uno, 'fyat-uno11'), ...whileOn(FIX.cleo12, 'renolt-cleo12'),\n      ...whileOn(FIX.pandah, 'fyat-pandah4x4'), ...whileOn(FIX.aygoh, 'toyoter-aygoh')] },");
  s = s.replace("    cars: ['citrone-2cv', 'fyat-126',\n      'trabunt-601'] },", "    cars: ['citrone-2cv', 'fyat-126',\n      'trabunt-601', ...whileOn(FIX.beetel, 'folks-beetel1200')] },");
  s = s.replace("    cars: ['seat-ibiza', 'fjord-kar', 'honder-jass',\n      'darcia-sandyro'] },", "    cars: ['seat-ibiza', 'fjord-kar', 'honder-jass',\n      'darcia-sandyro', ...whileOn(FIX.mikra13, 'nissun-mikra13'),\n      ...whileOn(FIX.fiestah, 'fjord-fiestah')] },");
  s = s.replace("    cars: ['ashtray-j', 'kiya-seed', 'madza-free'] },", "    cars: ['ashtray-j', 'kiya-seed', 'madza-free', ...whileOn(FIX.fokuss, 'fjord-fokuss')] },");
  s = s.replace("    cars: ['mxfiver-na', 'truenoh-ae86', 'toyoter-emarrtoo'] },", "    cars: ['mxfiver-na', 'truenoh-ae86', 'toyoter-emarrtoo',\n      ...whileOn(FIX.crex, 'honder-crex')] },");
  return s.replace("    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8'] },", "    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8', ...whileOn(FIX.pulsah, 'nissun-pulsah')] },");
});
const entries = CARS.map((c) => `  {\n    id: '${c.sw}',\n    added: '2026-12-08',\n    name: 'Car batch 10: the ${c.name}',\n    where: 'Test link + &${c.sw}=1: pick it in the garage '\n      + '(see its class in the garage); a race in its class',\n    try: 'Look at it in the garage and in a race (top view): does it read as its own car '\n      + 'beside the other small hatches; drive it; its size, weight, power and sound against '\n      + 'the real car; a crash for its parts; a roll.',\n    wrong: 'Looks unlike the real car or like another small hatch, too fast or too slow for its '\n      + 'class, a part that is missing or wrong in a crash, a wrong size beside other cars.',\n  },\n`).join('');
edit('src/testlist.ts', (s) => s.replace("export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entries));
console.log('done\n' + CARS.map((c) => c.id + ' final ' + c.final).join('\n'));
