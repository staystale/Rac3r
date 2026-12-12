// registers CAR BATCH 13's nine cars: one-shot per mode (re-running would duplicate)
//   node tools/scratch/_addcars13.mjs plain   the seven plain road cars (newcars18.ts, their maps)
//   node tools/scratch/_addcars13.mjs pairs   the two road / rally pairs (newcars19.ts, roadrows13.ts)
import { readFileSync, writeFileSync } from 'node:fs';
import { CARS as ALL } from './_cars13data.mjs';

const MODE = process.argv[2];
const PAIRS = MODE === 'pairs';
const CARS = ALL.filter((c) => PAIRS === !!c.rally);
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
const tyreD = (w, a, r) => +(2 * w * a / 100000 + r * 0.0254).toFixed(4);
const tyreRadius = (w, a, r) => (r * 25.4 + 2 * w * a / 100) / 2000;
const num = (value) => String(+value.toFixed(4));
// the final drive: the engine's rpm near the power peak at the real top speed, over the top gear
const finalOf = (c) => {
  if (c.final !== undefined) return c.final;
  const wheelRpm = (c.top / 3.6) / (2 * Math.PI * tyreRadius(...c.tyre)) * 60;
  const kwAt = Number(/kwAt: (\d+)/.exec(c.curve)[1]);
  return +(kwAt * 0.85 / (wheelRpm * c.gears[c.gears.length - 1])).toFixed(2);
};
const lookOf = (c) => c.look ?? { wF: c.tyre[0] / 1000, wR: c.tyre[0] / 1000,
  dia: tyreD(...c.tyre), rim: +(c.tyre[2] * 0.0254).toFixed(3) };
for (const c of CARS) {
  c.lr = +(c.front * c.wb).toFixed(4);
  c.lf = +(c.wb - c.lr).toFixed(4);
  c.finalDrive = finalOf(c);
  if (c.rally) {
    const r = c.rally;
    r.lr = +(r.front * r.wb).toFixed(4);
    r.lf = +(r.wb - r.lr).toFixed(4);
  }
}
const rowText = (c, rows) => `const ${rows.name}: RosterRow = {
  id: '${c.id}', name: '${rows.nameText}', kind: '${c.kind}', cls: '${rows.cls}',
  rimIn: ${rows.rimIn},   // its real rim, inches (what tyres fit)
  cg: ${rows.cg}, rideH: ${rows.rideH}, cyl: ${rows.cyl},
  aids: { ${rows.aids} },
  mass: ${rows.mass}, lf: ${rows.lf}, lr: ${rows.lr}, len: ${rows.len}, wid: ${rows.wid},
  trackWidth: ${rows.track},${rows.trackR ? ` trackR: ${rows.trackR},` : ''}
  tyreWidth: ${rows.tyre[0] / 1000}, wheelR: tyreR(${rows.tyre.join(', ')}),
  drive: ${rows.drive}, brakeBiasF: ${rows.bias}, caF: ${rows.caF}, caR: ${rows.caR}, mu: ${rows.mu},
  curve: realCurve({ ${rows.curve} }),
  redline: ${rows.red[0]}, upshiftRpm: ${rows.red[1]}, downshiftRpm: ${rows.red[2]}, idleRpm: ${rows.red[3]},
  gears: [${rows.gears.join(', ')}], finalDrive: ${rows.final},
  dragC: dragOf(${rows.cd[0]}, ${rows.cd[1]}),
  susF: ${rows.sus[0]}, susZ: ${rows.sus[1]},
  paint: '${rows.colours[0]}', trim: '${rows.colours[1]}', glass: '${rows.colours[2]}', rim: '${rows.colours[3]}',
};
`;
const roadRowOf = (c) => ({ ...c, name: c.kind.toUpperCase() + (PAIRS ? '_ROAD' : ''), nameText: c.name,
  rimIn: c.tyre[2], final: c.finalDrive,
  caF: c.caF ?? Math.round(c.mass * 80 / 1000) * 1000,
  caR: c.caR ?? Math.round(c.mass * 66 / 1000) * 1000 });
const rallyRowOf = (c) => ({ ...c.rally, id: c.id, name: c.kind.toUpperCase(), nameText: c.rally.name,
  final: c.rally.final });
const comment = (c, key = 'comment') => c[key] + '\n';

if (!PAIRS) {
  writeFileSync('src/newcars18.ts', `// newcars18.ts - CAR BATCH 13, THE PLAIN ROAD CARS (the pairs are newcars19.ts): the Seat Leeon 2.0
// TSI (the Leon Cupra 290) and the Hiyundai i30 N Fastback in the Hatch over 2.0 L, the Mershady-AMG
// GT S, the Aston Martyr Vantage and the MacLaren 720S in the Supercar class, the Mershady 190E
// 2.5-16 Evo II (the Saloon over 2.0 L) and the Renolt Cinq Turbo 2. Their GT3 / BTCC versions
// are a later job (no series gate exists). Not built: the Fjord RS200 (the roster has it), the
// Renolt Cleo V (another Clio) and the Subaroo 22B (another Impreza). Each behind its own switch
// (core/fixes.ts) until the owner passes it; every one in the UK traffic at its licensed share
// (SHARE_PER_CAR; the Cinq Turbo 2's count is an EST). The figures are published ones where a
// page gave them (each row's comment names it); every number marked EST is a guess and says why.
// The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each((c) => comment(c) + rowText(c, roadRowOf(c)) + '\n')}/** One batch-13 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch13Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts (GB, DVLA data via howrareismycar.co.uk / rarityradar.pages.dev, 2025 Q2-Q4,
// every model of the name): Leon 197,211 (Q4), i30 107,194 (Q2), AMG GT 183 (Q4), Vantage 6,879
// (Q4, every Vantage), 720S 520 (Q4), 190E 2.5-16 47 (2022, the base car: the Evo II has 0-2).
// The Cinq Turbo 2's 20 is an EST (no page had it).
const CARS: Batch13Car[] = [
${each((c) => `  { row: ${c.kind.toUpperCase()}, isOn: FIX.${c.sw}, licensed: ${c.licensed}, from: '${c.from}' },\n`)}];

/** Car batch 13's plain road cars that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH13_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 13's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH13_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 13 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch13Share = (genericId: string): number => BATCH13_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);
}
// the tables both modes fill, by id
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 13 (newcars18.ts / newcars19.ts)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.rally ? c.rally.third : c.third}' },\n`));
  const look = (c) => {
    const l = c.rally ? { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 } : lookOf(c);
    return `  '${c.id}': { wF: ${num(l.wF)}, wR: ${num(l.wR)}, dia: ${l.dia}, rim: ${l.rim} },   // ${c.rally ? 'EST 205/65 R15 gravel' : c.tyre.join(' ') + (c.look ? ' (front; the rear wider)' : '')}\n`;
  };
  return before(s, "  'smurt-roadstar': { wF:", each(look));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => {
  const r = c.rally ?? c;
  return `  '${c.id}': { len: ${r.len}, wid: ${r.wid}, lf: ${r.lf}, lr: ${r.lr}, trackWidth: ${r.track} },\n`;
})));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", PAIRS ? '' : each((c) => `  '${c.id}': ${c.used},\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", CARS.filter((c) => c.turbo).map((c) => `  '${c.id}': ${c.turbo},\n`).join('')));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + `  // car batch 13 (${PAIRS ? 'the pairs, ' : ''}EST from photos): each its own roof line\n` + each((c) => `  '${c.id}': { len: ${c.len}, waist: ${c.pwaist}, glass: ${c.pglass},\n    roof: ${c.profile.replace(/(\[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], )/, '$1\n      ')} },\n`) + s.slice(i);
});
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': null,\n`)));
{
  const last = PAIRS ? '    cinqt2: [0.38, 2],\n' : '    eks5: [0.38, 2],\n';
  edit('src/render/carsprite.ts', (s) => swap(s, last, last + each((c) => `    ${c.kind}: ${c.spot},\n`)));
}
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': { real: '${c.real}', topKph: ${c.top},\n    zeroTo100: ${c.zero}, note: '${c.realNote.replace(/'/g, "\\'")}' },\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  const head = PAIRS ? '' : '  // CAR BATCH 13 (newcars18.ts, newcars19.ts, render/newcarlooks17.ts), each its own switch\n';
  return s.slice(0, i) + head + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
const entries = CARS.map((c) => `  {\n    id: '${c.sw}',\n    added: '2026-12-12',\n    name: 'Car batch 13: the ${c.name}${c.rally ? ' and its ' + c.rally.name + ' build' : ''}',\n    where: 'Test link + &${c.sw}=1: pick it in the garage '\n      + '(see its class in the garage); a race in its class${c.rally ? '; upgrade it to its rally spec in the garage and race the 4WD turbo class' : ''}',\n    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '\n      + 'and sound against the real car; a crash for its parts; a roll${c.rally ? '; at the rally levels its body, box and four-wheel drive' : ''}.',\n    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part that is '\n      + 'missing or wrong in a crash, a wrong size beside other cars${c.rally ? ', the rally build not entering the 4WD turbo class' : ''}.',\n  },\n`).join('');
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entries));
console.log('done ' + MODE + '\n' + CARS.map((c) => c.id + ' final ' + c.finalDrive + ' lf ' + c.lf + ' lr ' + c.lr).join('\n'));
if (!PAIRS) {
  const door = (c) => (c.doors === 'FOUR' ? 'FOUR' : 'TWO');
  const bitsOf = (c) => {
    if (c.engine === 'mid') {
      return `  '${c.id}': { pipes: ${c.kind === 'cinqt2' ? 1 : 2}, pipesAt: '${c.kind === 'cinqt2' ? 'right' : 'centre'}', front: 'bonnet', rear: '${c.kind === 'cinqt2' ? 'boot' : 'none'}', engine: 'mid',\n    cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}', radiator: 'sides' },\n`;
    }
    if (c.kind === 'amggt' || c.kind === 'vantage') {
      return `  '${c.id}': { pipes: 2, pipesAt: 'centre', front: 'bonnet', rear: 'boot', engine: 'front',\n    cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}', radiator: 'front' },\n`;
    }
    return `  '${c.id}': { ...FRONT, cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}' },\n`;
  };
  writeFileSync('src/carbits14.ts', `// carbits14.ts - CAR BATCH 13's doors, mirrors and crash parts (newcars18.ts, newcars19.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 13's cars. */
export const BATCH13_DOORS: Record<string, CarDoors> = {
${each((c) => `  '${c.id}': { doors: ${door(c)}, mirrors: PAINT },\n`)}};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 13's cars. */
export const BATCH13_BITS: Record<string, CarBits> = {
${each(bitsOf)}};
`);
  edit('src/carbits.ts', (s) => {
    s = swap(s, "import { BATCH12_BITS, BATCH12_DOORS, BATCH12_BOLTED } from './carbits13.ts';", "import { BATCH12_BITS, BATCH12_DOORS, BATCH12_BOLTED } from './carbits13.ts';\nimport { BATCH13_BITS, BATCH13_DOORS } from './carbits14.ts';");
    s = swap(s, "  ...BATCH12_DOORS,", "  ...BATCH12_DOORS, ...BATCH13_DOORS,");
    return swap(s, "  ...BATCH12_BITS,", "  ...BATCH12_BITS, ...BATCH13_BITS,");
  });
  edit('src/newcars.ts', (s) => {
    s = swap(s, "import { BATCH12_CARS } from './newcars17.ts';", "import { BATCH12_CARS } from './newcars17.ts';\nimport { BATCH13_CARS } from './newcars18.ts';");
    return swap(s, "...F1TEAM_CARS, ...BATCH12_CARS];", "...F1TEAM_CARS, ...BATCH12_CARS,\n  ...BATCH13_CARS];");
  });
  edit('src/ai/trafficCtx.ts', (s) => {
    s = swap(s, "import { BATCH11_TRAFFIC, batch11Share } from '../newcars14.ts';", "import { BATCH11_TRAFFIC, batch11Share } from '../newcars14.ts';\nimport { BATCH13_TRAFFIC, batch13Share } from '../newcars18.ts';");
    s = swap(s, "    - batch10Share('hatch-fwd')],", "    - batch10Share('hatch-fwd') - batch13Share('hatch-fwd')],");
    s = swap(s, "    - batch9Share('saloon-rwd')],", "    - batch9Share('saloon-rwd') - batch13Share('saloon-rwd')],");
    s = swap(s, "    - batch9Share('hatch-rwd')],", "    - batch9Share('hatch-rwd') - batch13Share('hatch-rwd')],");
    s = swap(s, "['lambo-awd', 0.12 - batch6Share('lambo-awd') - batch6bShare('lambo-awd')],", "['lambo-awd', 0.12 - batch6Share('lambo-awd') - batch6bShare('lambo-awd')\n    - batch13Share('lambo-awd')],");
    return swap(s, "  // car batch 10, each at its share", "  // car batch 13, each at its share while its switch is on (newcars18.ts)\n  ...BATCH13_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 10, each at its share");
  });
  edit('src/render/carlooks.ts', (s) => {
    s = swap(s, 'import { BATCH12_LOOKS } from "./newcarlooks16.ts";', 'import { BATCH12_LOOKS } from "./newcarlooks16.ts";\nimport { BATCH13_LOOKS } from "./newcarlooks17.ts";');
    return swap(s, '  ...BATCH12_LOOKS,', '  ...BATCH12_LOOKS, ...BATCH13_LOOKS,');
  });
  edit('src/carclass.ts', (s) => {
    s = swap(s, "    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8', 'nissun-pulsah'] },", "    cars: ['focust-st', 'hatch-rwd', 'civvic-fk8', 'nissun-pulsah',\n      ...whileOn(FIX.leeon, 'seat-leeon'), ...whileOn(FIX.i30n, 'hiyundai-i30n')] },");
    s = swap(s, "    cars: ['saloon-rwd', 'bmv-em3e30'] },", "    cars: ['saloon-rwd', 'bmv-em3e30', ...whileOn(FIX.w190evo2, 'mershady-190e')] },");
    s = swap(s, "      'renolt-lagoona', 'citrone-xsarah'] },", "      'renolt-lagoona', 'citrone-xsarah', ...whileOn(FIX.cinq2, 'renolt-cinqt2')] },");
    return swap(s, "      'freeari-f355'] },", "      'freeari-f355', ...whileOn(FIX.amggt, 'mershady-amggt'),\n      ...whileOn(FIX.vantage, 'aston-vantage'), ...whileOn(FIX.s720, 'maclaren-720s')] },");
  });
  edit('src/physics/limiter.ts', (s) => before(s, "  'smurt-roadstar': 175,", "  // SEAT Leon Cupra 290: 250 km/h limited (the maker's)\n  'seat-leeon': 250,\n"));
}

if (PAIRS) {
  const tyreLines = () => each((c) => {
    const l = lookOf(c);
    return '  \'' + c.id + '\': { wF: ' + num(l.wF) + ', wR: ' + num(l.wR) + ', dia: ' + l.dia + ', rim: ' + l.rim + ' },\n';
  });
  const kinds = CARS.map((c) => c.kind.toUpperCase());
  writeFileSync('src/roadrows13.ts', `// roadrows13.ts - CAR BATCH 13's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the Hiyundai i20 N and the Citrone See3 1.2, each the road car of a Rally2 car (the
// rally rows are in newcars19.ts): the same id and body (its painter), its real road figures, a
// road livery (its stock paint; no number, no stripes). EST marks the estimates.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

${each((c) => comment(c) + rowText(c, roadRowOf(c)) + '\n')}/** Batch 13's road rows. */
export const BATCH13_ROAD_ROWS: RosterRow[] = [${kinds.map((k) => k + '_ROAD').join(', ')}];

// each road version's tyres as drawn (m: front and rear widths, the diameter, the rim)
export const BATCH13_ROAD_TYRE: Record<string, { wF: number; wR: number; dia: number; rim: number }> = {
${tyreLines()}};
`);
  writeFileSync('src/newcars19.ts', `// newcars19.ts - CAR BATCH 13's RALLY ROWS (the pairs; newcars18.ts is the plain road cars): the
// Hiyundai i20 N Rally2 and the Citrone See3 Rally2, each the series build of a road car
// (roadrows13.ts, the Flabia's pattern): one car, one id, the road row in the roster and the rally
// row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the rally / 4WD turbo
// class. Each pair behind its own switch (core/fixes.ts); the road car in the UK traffic at its
// licensed share (every i20 140,688 licensed, 2022, theclassicvaluer.com; every C3 259,672,
// howrareismycar.co.uk). The figures are published ones where a page gave them (each row's comment names it);
// every number marked EST is a guess and says why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each((c) => c.rallyComment + '\n' + rowText(c, rallyRowOf(c)) + '\n')}/** One batch-13 pair: its rally row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch13Pair { row: RosterRow; isOn: boolean; licensed: number; from: string }

const PAIRS: Batch13Pair[] = [
${each((c) => `  { row: ${c.kind.toUpperCase()}, isOn: FIX.${c.sw}, licensed: ${c.licensed}, from: '${c.from}' },\n`)}];

/** Batch 13's rally rows, all of them (carlevels.ts anchors the road cars' climb). */
export const BATCH13_RALLY: RosterRow[] = PAIRS.map((pair) => pair.row);

/** Batch 13's pairs in the roster that are switched on: each its road version. */
export const BATCH13_PAIR_CARS: RosterRow[] = PAIRS.filter((pair) => pair.isOn)
  .map((pair) => roadOr(pair.row));

/** The pairs' traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH13_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = PAIRS
  .filter((pair) => pair.isOn)
  .map((pair) => ({ carId: pair.row.id, weight: pair.licensed * SHARE_PER_CAR, from: pair.from }));

/**
 * The traffic weight batch 13's pairs take off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch13PairShare = (genericId: string): number => BATCH13_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);
  edit('src/roadrows.ts', (s) => {
    s = swap(s, "import { dragOf, realCurve, tyreR } from './realcars.ts';", "import { dragOf, realCurve, tyreR } from './realcars.ts';\nimport { BATCH13_ROAD_ROWS, BATCH13_ROAD_TYRE } from './roadrows13.ts';");
    s = swap(s, "  ROAD_VOLVOH_740FOLK,\n].map(", "  ROAD_VOLVOH_740FOLK, ...BATCH13_ROAD_ROWS,\n].map(");
    return swap(s, "  'volvoh-740folk': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },\n};", "  'volvoh-740folk': { wF: 0.185, wR: 0.185, dia: 0.622, rim: 0.381 },\n  ...BATCH13_ROAD_TYRE,\n};");
  });
  edit('src/roadversions.ts', (s) => swap(s, "  'volvoh-740folk': [3, 3, 3, 3, 7],\n};", "  'volvoh-740folk': [3, 3, 3, 3, 7],\n" + each((c) => `  '${c.id}': ${c.roadStock},\n`) + "};"));
  edit('src/carlevels.ts', (s) => {
    s = swap(s, "import { BATCH4_RALLY } from './newcars5.ts';", "import { BATCH4_RALLY } from './newcars5.ts';\nimport { BATCH13_RALLY } from './newcars19.ts';");
    s = swap(s, "[...BATCH3_RALLY, ...BATCH4_RALLY]", "[...BATCH3_RALLY, ...BATCH4_RALLY, ...BATCH13_RALLY]");
    return swap(s, "new Set(['flabia-r5', 'citrone-ds3rx', 'volvoh-c30rx'])", "new Set(['flabia-r5', 'citrone-ds3rx', 'volvoh-c30rx',\n  ...BATCH13_RALLY.map((row) => row.id)])");
  });
  edit('src/carclass.ts', (s) => {
    s = swap(s, "    cars: ['flabia-r5', 'delta-integrale'] },", "    cars: ['flabia-r5', 'delta-integrale', ...whileOn(FIX.i20n, 'hiyundai-i20n'),\n      ...whileOn(FIX.see3, 'citrone-see3')] },");
    s = swap(s, "'volvoh-740folk': ['Saloon', OVER_20],\n};", "'volvoh-740folk': ['Saloon', OVER_20],\n  'hiyundai-i20n': ['Hatch', B20], 'citrone-see3': ['Hatch', UP_TO_12],\n};");
    return swap(s, "'sarb-900folk': 'FOLKRACE', 'volvoh-740folk': 'FOLKRACE',", "'sarb-900folk': 'FOLKRACE', 'volvoh-740folk': 'FOLKRACE',\n  'hiyundai-i20n': 'RALLY2', 'citrone-see3': 'RALLY2',");
  });
  edit('src/carvalues.ts', (s) => {
    s = before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.rally.used},\n`));
    return swap(s, "  'volvoh-740folk': { used: 2500, parts: 'cheap' },\n};", "  'volvoh-740folk': { used: 2500, parts: 'cheap' },\n" + each((c) => `  '${c.id}': ${c.used},\n`) + "};");
  });
  edit('src/carbits14.ts', (s) => {
    s = swap(s, "export const BATCH13_DOORS: Record<string, CarDoors> = {\n", "export const BATCH13_DOORS: Record<string, CarDoors> = {\n" + each((c) => `  '${c.id}': { doors: FOUR, mirrors: PAINT },\n`));
    s = swap(s, "export const BATCH13_BITS: Record<string, CarBits> = {\n", "export const BATCH13_BITS: Record<string, CarBits> = {\n" + each((c) => `  '${c.id}': { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'spoiler', engine: 'front',\n    cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' },\n`));
    return s + "\n// the pairs' bolt-on arches and wings (the Flabia's): their race parts come off in a crash\nexport const BATCH13_BOLTED: string[] = [\n  " + CARS.map((c) => `'${c.id}'`).join(', ') + "];\n";
  });
  edit('src/carbits.ts', (s) => {
    s = swap(s, "import { BATCH13_BITS, BATCH13_DOORS } from './carbits14.ts';", "import { BATCH13_BITS, BATCH13_DOORS, BATCH13_BOLTED } from './carbits14.ts';");
    return swap(s, "...BATCH12_BOLTED]);", "...BATCH12_BOLTED, ...BATCH13_BOLTED]);");
  });
  edit('src/newcars.ts', (s) => {
    s = swap(s, "import { BATCH13_CARS } from './newcars18.ts';", "import { BATCH13_CARS } from './newcars18.ts';\nimport { BATCH13_PAIR_CARS } from './newcars19.ts';");
    return swap(s, "  ...BATCH13_CARS];", "  ...BATCH13_CARS, ...BATCH13_PAIR_CARS];");
  });
  edit('src/ai/trafficCtx.ts', (s) => {
    s = swap(s, "import { BATCH13_TRAFFIC, batch13Share } from '../newcars18.ts';", "import { BATCH13_TRAFFIC, batch13Share } from '../newcars18.ts';\nimport { BATCH13_PAIR_TRAFFIC, batch13PairShare } from '../newcars19.ts';");
    s = swap(s, "- batch13Share('hatch-fwd')],", "- batch13Share('hatch-fwd')\n    - batch13PairShare('hatch-fwd')],");
    return swap(s, "  // car batch 10, each at its share", "  // car batch 13's pairs (road cars), each at its share while its switch is on (newcars19.ts)\n  ...BATCH13_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 10, each at its share");
  });
  edit('src/render/newcarlooks6.ts', (s) => {
    for (const name of ['rallyCabin', 'mudFlaps', 'rearWing', 'flankStripes']) s = swap(s, 'function ' + name + '(', 'export function ' + name + '(');
    return s;
  });
  edit('src/render/newcarlooks17.ts', (s) => swap(s, "/** Batch 13's bodies by id", "// PAIR_PAINTERS_HERE\n\n/** Batch 13's bodies by id"));
}
