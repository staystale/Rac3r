// registers CAR BATCH 14's cars: one-shot (re-running would duplicate); run from the repo root
//   node tools/scratch/_addcars14.mjs
// the four plain road cars go to newcars20.ts; the two new pairs (Mantah 400, 206) and the two
// race rows on roster cars (Xsarah Kit Car, Pollo R Supercar) to newcars21.ts, roadrows14.ts.
// src/render/newcarlooks18.ts (the painters) is written by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { CARS as ALL } from './_cars14data.mjs';

const PLAIN = ALL.filter((c) => !c.rally);
const NEWPAIRS = ALL.filter((c) => c.rally && !c.existing);
const EXISTING = ALL.filter((c) => c.existing);
const NEWCARS = [...PLAIN, ...NEWPAIRS];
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
const each = (list, fn) => list.map(fn).join('');
const tyreD = (w, a, r) => +(2 * w * a / 100000 + r * 0.0254).toFixed(4);
const tyreRadius = (w, a, r) => (r * 25.4 + 2 * w * a / 100) / 2000;
const num = (value) => String(+value.toFixed(4));
const finalOf = (c) => {
  if (c.final !== undefined) return c.final;
  const wheelRpm = (c.top / 3.6) / (2 * Math.PI * tyreRadius(...c.tyre)) * 60;
  const kwAt = Number(/kwAt: (\d+)/.exec(c.curve)[1]);
  return +(kwAt * 0.85 / (wheelRpm * c.gears[c.gears.length - 1])).toFixed(2);
};
const lookOf = (c) => c.look ?? { wF: c.tyre[0] / 1000, wR: c.tyre[0] / 1000,
  dia: tyreD(...c.tyre), rim: +(c.tyre[2] * 0.0254).toFixed(3) };
for (const c of ALL) {
  if (!c.existing) {
    c.lr = +(c.front * c.wb).toFixed(4);
    c.lf = +(c.wb - c.lr).toFixed(4);
    c.finalDrive = finalOf(c);
  }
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
  ${rows.aero ? `dragC: ${rows.cd[0]},\n  ${rows.aero}` : `dragC: dragOf(${rows.cd[0]}, ${rows.cd[1]}),\n  `}susF: ${rows.sus[0]}, susZ: ${rows.sus[1]},
  paint: '${rows.colours[0]}', trim: '${rows.colours[1]}', glass: '${rows.colours[2]}', rim: '${rows.colours[3]}',
};
`;
const roadRowOf = (c, isPair) => ({ ...c, name: c.kind.toUpperCase() + (isPair ? '_ROAD' : ''),
  nameText: c.name, rimIn: c.tyre[2], final: c.finalDrive,
  caF: c.caF ?? Math.round(c.mass * 80 / 1000) * 1000,
  caR: c.caR ?? Math.round(c.mass * 66 / 1000) * 1000 });
const rallyRowOf = (c) => ({ ...c.rally, id: c.id, name: c.kind.toUpperCase(),
  nameText: c.rally.name, final: c.rally.final });
const comment = (c, key = 'comment') => c[key] + '\n';
const kindOf = (c) => c.kind.toUpperCase();

// ---- newcars20.ts: the plain road cars
writeFileSync('src/newcars20.ts', `// newcars20.ts - CAR BATCH 14, THE PLAIN ROAD CARS (the pairs are newcars21.ts): the Kiya Pickanto
// 1.0 (a learner car for the planned Test Centre) in the Hatch up to 1.2 L, the Fyat Tipo SW 1.6
// MultiJet in the Estate 1.5-1.6 L, the Ordi Aye3 1.8T in the Hatch 1.7-1.9 L and the Ordi
// Arr-Ess2 Avant in the Estate over 2.0 L. Each behind its own switch (core/fixes.ts) until the
// owner passes it; every one in the UK traffic at its share (SHARE_PER_CAR; the counts are ESTs).
// The figures are published ones where a page gave them (each row's comment names it); every
// number marked EST is a guess and says why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each(PLAIN, (c) => comment(c) + rowText(c, roadRowOf(c, false)) + '\n')}/** One batch-14 car: its row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch14Car { row: RosterRow; isOn: boolean; licensed: number; from: string }

// the licensed counts are ESTs (no page opened): the Picanto 120,000, the Tipo SW 14,000, the A3
// 8L 9,000 and the RS2 40
const CARS: Batch14Car[] = [
${each(PLAIN, (c) => `  { row: ${kindOf(c)}, isOn: FIX.${c.sw}, licensed: ${c.licensed}, from: '${c.from}' },\n`)}];

/** Car batch 14's plain road cars that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH14_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);

/** Batch 14's traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH14_TRAFFIC: { carId: string; weight: number; from: string }[] = CARS
  .filter((car) => car.isOn && car.licensed > 0)
  .map((car) => ({ carId: car.row.id, weight: car.licensed * SHARE_PER_CAR, from: car.from }));

/**
 * The traffic weight batch 14 takes off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch14Share = (genericId: string): number => BATCH14_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);

// ---- the tables every new car fills, by id (the pairs' rally values where they differ)
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 14 (newcars20.ts / newcars21.ts)\n' + each(NEWCARS, (c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each(NEWCARS, (c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each(NEWCARS, (c) => `  '${c.id}': { third: '${c.rally ? c.rally.third : c.third}' },\n`));
  const look = (c) => {
    const l = c.rally ? { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 } : lookOf(c);
    return `  '${c.id}': { wF: ${num(l.wF)}, wR: ${num(l.wR)}, dia: ${l.dia}, rim: ${l.rim} },   // ${c.rally ? 'EST 205/65 R15 gravel' : c.tyre.join(' ')}\n`;
  };
  return before(s, "  'smurt-roadstar': { wF:", each(NEWCARS, look));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each(NEWCARS, (c) => {
  const r = c.rally ?? c;
  return `  '${c.id}': { len: ${r.len}, wid: ${r.wid}, lf: ${r.lf}, lr: ${r.lr}, trackWidth: ${r.track} },\n`;
})));
edit('src/carvalues.ts', (s) => {
  s = before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each(NEWCARS, (c) => `  '${c.id}': ${c.rally ? c.rally.used : c.used},\n`));
  return swap(s, "  'citrone-see3': { used: 8000 },\n};", "  'citrone-see3': { used: 8000 },\n" + each(NEWPAIRS, (c) => `  '${c.id}': ${c.used},\n`) + '};');
});
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each(NEWCARS, (c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each(NEWCARS, (c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", each(NEWCARS.filter((c) => c.turbo), (c) => `  '${c.id}': ${c.turbo},\n`)));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // car batch 14 (EST from photos): each its own roof line\n' + each(NEWCARS, (c) => `  '${c.id}': { len: ${c.len}, waist: ${c.pwaist}, glass: ${c.pglass},\n    roof: ${c.profile.replace(/(\[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], \[[^\]]*\], )/, '$1\n      ')} },\n`) + s.slice(i);
});
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each(NEWCARS, (c) => `  '${c.id}': null,\n`)));
edit('src/render/carsprite.ts', (s) => swap(s, '    see3: [0.38, 2],\n', '    see3: [0.38, 2],\n' + each(NEWCARS, (c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each(NEWCARS, (c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each(NEWCARS, (c) => `  '${c.id}': { real: '${c.real}', topKph: ${c.top},\n    zeroTo100: ${c.zero}, note: '${c.realNote.replace(/'/g, "\\'")}' },\n`)));

// ---- the switches
const fixText = (c) => c.existing
  ? `  // ?${c.sw}=1: the ${c.rally.name} race build of the roster's ${c.name}, reached by levels\n  // (newcars21.ts, the Flabia's pair pattern); off, the car stays a plain road car\n`
  : `  // ?${c.sw}=1: the ${c.name} joins the roster${c.rally ? ' with its ' + c.rally.name + ' build, reached by levels' : ''} (${c.rally ? 'newcars21.ts' : 'newcars20.ts'})\n`;
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // CAR BATCH 14 (newcars20.ts, newcars21.ts, render/newcarlooks18.ts), each its own switch\n'
    + each(ALL, (c) => fixText(c) + `  ${c.sw}: atLoad('${c.sw}'),\n`) + s.slice(i);
});
const names = ALL.map((c) => c.rally ? c.rally.name : c.name).join(', ');
const switches = ALL.map((c) => '&' + c.sw + '=1').join('');
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", `export const TEST_LIST: TestEntry[] = [
  {
    id: 'cars14',
    added: '2026-12-14',
    name: 'Car batch 14: Kiya Pickanto 1.0, Fyat Tipo SW, Ordi Aye3 1.8T, Ordi Arr-Ess2 Avant, '
      + 'Vaxhaul Mantah 400, Pugoat 206 XS, and the Xsarah Kit Car and Pollo R Supercar builds',
    where: 'Test link + ${switches} (any one switch alone '
      + 'works): pick each car in the garage and see its class; upgrade the Mantah 400, the 206, '
      + 'the Xsarah and the Pollo to their race spec and race Group B, Kit car, Kit car 2.0 and '
      + 'the RX Supercar class',
    try: 'Look at each car in the garage and in a race (top view); drive it; its size, weight, '
      + 'power and sound against the real car; a crash for its parts; a roll; at the race levels '
      + 'its body, box and drive and its kit (flares, wing).',
    wrong: 'Looks unlike the real car, too fast or too slow for its class, a part missing or '
      + 'wrong in a crash, a wrong size beside other cars, a race build not entering its class, '
      + 'anything different with every switch off.',
  },
`));

// ---- the crash parts, doors and mirrors; the bolt-on race parts
const door = (c) => (c.doors === 'FOUR' ? 'FOUR' : 'TWO');
const bitsOf = (c) => `  '${c.id}': { ...FRONT, ${c.rally ? "rear: 'spoiler', " : ''}cyl: ${c.cyl}, layout: '${c.layout}', mount: '${c.mount}' },\n`;
writeFileSync('src/carbits15.ts', `// carbits15.ts - CAR BATCH 14's doors, mirrors and crash parts (newcars20.ts, newcars21.ts):
// carbits.ts spreads them into CAR_DOORS, CAR_BITS and BOLTED_REAR_WINGS (a file of its own:
// carbits.ts is at its line cap).
import type { CarBits, CarDoors } from './carbits.ts';
import { FIX } from './core/fixes.ts';

// a four-door body's doors (carbits.ts FOUR_DOORS) and a two-door one's (TWO_DOORS)
const FOUR: [number, number][] = [[0.48, 0.68], [0.3, 0.48]];
const TWO: [number, number][] = [[0.4, 0.68]];
const PAINT = { at: 0.62, col: 'paint' } as const;

/** The doors and mirrors of batch 14's new cars. */
export const BATCH14_DOORS: Record<string, CarDoors> = {
${each(NEWCARS, (c) => `  '${c.id}': { doors: ${door(c)}, mirrors: PAINT },\n`)}};

// the common front-engined body: bonnet, boot or tailgate, a pipe on the right
const FRONT = { pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front',
  radiator: 'front' } as const;

/** The crash parts of batch 14's new cars. */
export const BATCH14_BITS: Record<string, CarBits> = {
${each(NEWCARS, bitsOf)}};

/** The pairs' bolt-on arches and wings (their race parts come off in a crash), the roster cars'
 * only while their race build's switch is on. */
export const BATCH14_BOLTED: string[] = [
  ${NEWPAIRS.map((c) => `'${c.id}'`).join(', ')},
  ...(FIX.xsarakit ? ['citrone-xsarah'] : []), ...(FIX.polorx ? ['pollo-6r'] : [])];
`);
edit('src/carbits.ts', (s) => {
  s = swap(s, "import { BATCH13_BITS, BATCH13_DOORS, BATCH13_BOLTED } from './carbits14.ts';", "import { BATCH13_BITS, BATCH13_DOORS, BATCH13_BOLTED } from './carbits14.ts';\nimport { BATCH14_BITS, BATCH14_DOORS, BATCH14_BOLTED } from './carbits15.ts';");
  s = swap(s, "  ...BATCH12_DOORS, ...BATCH13_DOORS,", "  ...BATCH12_DOORS, ...BATCH13_DOORS, ...BATCH14_DOORS,");
  s = swap(s, "  ...BATCH12_BITS, ...BATCH13_BITS,", "  ...BATCH12_BITS, ...BATCH13_BITS, ...BATCH14_BITS,");
  return swap(s, "...BATCH12_BOLTED, ...BATCH13_BOLTED]);", "...BATCH12_BOLTED, ...BATCH13_BOLTED,\n  ...BATCH14_BOLTED]);");
});

// ---- the roster, the traffic, the painters
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { BATCH13_PAIR_CARS } from './newcars19.ts';", "import { BATCH13_PAIR_CARS } from './newcars19.ts';\nimport { BATCH14_CARS } from './newcars20.ts';\nimport { BATCH14_PAIR_CARS } from './newcars21.ts';");
  return swap(s, "  ...BATCH13_CARS, ...BATCH13_PAIR_CARS];", "  ...BATCH13_CARS, ...BATCH13_PAIR_CARS, ...BATCH14_CARS, ...BATCH14_PAIR_CARS];");
});
edit('src/ai/trafficCtx.ts', (s) => {
  s = swap(s, "import { BATCH13_PAIR_TRAFFIC, batch13PairShare } from '../newcars19.ts';", "import { BATCH13_PAIR_TRAFFIC, batch13PairShare } from '../newcars19.ts';\nimport { BATCH14_TRAFFIC, batch14Share } from '../newcars20.ts';\nimport { BATCH14_PAIR_TRAFFIC, batch14PairShare } from '../newcars21.ts';");
  s = swap(s, "    - batch13PairShare('hatch-fwd')\n", "    - batch13PairShare('hatch-fwd') - batch14Share('hatch-fwd')\n    - batch14PairShare('hatch-fwd')\n");
  s = swap(s, "    - batch11Share('estate-4x4')],", "    - batch11Share('estate-4x4') - batch14Share('estate-4x4')],");
  s = swap(s, "    - batch9Share('hatch-rwd') - batch13Share('hatch-rwd')\n", "    - batch9Share('hatch-rwd') - batch13Share('hatch-rwd')\n    - batch14PairShare('hatch-rwd')\n");
  return swap(s, "  // car batch 13's pairs (road cars), each at its share (newcars19.ts)\n", "  // car batch 14, each at its share while its switch is on (newcars20.ts, newcars21.ts)\n  ...BATCH14_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  ...BATCH14_PAIR_TRAFFIC.map(({ carId, weight }) => [carId, weight] as [string, number]),\n  // car batch 13's pairs (road cars), each at its share (newcars19.ts)\n");
});
edit('src/render/carlooks.ts', (s) => {
  s = swap(s, 'import { BATCH13_LOOKS } from "./newcarlooks17.ts";', 'import { BATCH13_LOOKS } from "./newcarlooks17.ts";\nimport { BATCH14_LOOKS } from "./newcarlooks18.ts";');
  return swap(s, '  ...BATCH12_LOOKS, ...BATCH13_LOOKS,', '  ...BATCH12_LOOKS, ...BATCH13_LOOKS, ...BATCH14_LOOKS,');
});

// ---- the classes
edit('src/carclass.ts', (s) => {
  s = swap(s, "import { isRoadVersion } from './roadversions.ts';", "import { isRoadVersion } from './roadversions.ts';\nimport { FIX } from './core/fixes.ts';");
  s = swap(s, "/** Every class, in the order the garage lists them;", "/**\n * A car in its class only while its switch is on (car batch 14: newcars20.ts, newcars21.ts).\n * @param isOn the car's switch\n * @param carId the car\n * @returns the car in a list, or none\n */\nconst whileOn = (isOn: boolean, carId: string): string[] => (isOn ? [carId] : []);\n\n/** Every class, in the order the garage lists them;");
  s = swap(s, "      'fyat-pandah4x4', 'toyoter-aygoh'] },", "      'fyat-pandah4x4', 'toyoter-aygoh', ...whileOn(FIX.pickanto, 'kiya-pickanto')] },");
  s = swap(s, "band: B17_19, cars: ['gulf-mk2', 'pugoat-205'] },", "band: B17_19,\n    cars: ['gulf-mk2', 'pugoat-205', ...whileOn(FIX.a3t, 'ordi-aye3')] },");
  s = swap(s, "cars: ['octayevia-mk3', 'darcia-loggan', 'pugoat-306est'] },", "cars: ['octayevia-mk3', 'darcia-loggan', 'pugoat-306est',\n      ...whileOn(FIX.tiposw, 'fyat-tiposw')] },");
  s = swap(s, "cars: ['estate-4x4', 'volvoh-850t5r', 'ordi-arrs4avant'] },", "cars: ['estate-4x4', 'volvoh-850t5r', 'ordi-arrs4avant',\n      ...whileOn(FIX.rs2avant, 'ordi-arrs2avant')] },");
  s = swap(s, "    cars: ['saxo-kit', 'pumah-s1600',\n      'swiff-s1600'] },", "    cars: ['saxo-kit', 'pumah-s1600',\n      'swiff-s1600', ...whileOn(FIX.pug206, 'pugoat-206')] },");
  s = swap(s, "    cars: ['kit-2l', 'meggarn-maxi',\n      'coupay-kit'] },", "    cars: ['kit-2l', 'meggarn-maxi',\n      'coupay-kit', ...whileOn(FIX.xsarakit, 'citrone-xsarah')] },");
  s = swap(s, "    cars: ['rally-4x4', 'lunchia-037'] },", "    cars: ['rally-4x4', 'lunchia-037', ...whileOn(FIX.manta400, 'vaxhaul-manta400')] },");
  s = swap(s, "    cars: ['rx-super', 'ordi-s1rx', 'citrone-ds3rx',\n      'volvoh-c30rx'] },", "    cars: ['rx-super', 'ordi-s1rx', 'citrone-ds3rx',\n      'volvoh-c30rx', ...whileOn(FIX.polorx, 'pollo-6r')] },");
  // the road car of a race build already listed in its road class: not listed twice
  s = swap(s, "      classes.find((road) => road.family === 'road' && road.type === type && road.band === band)\n        ?.cars.push(carId);", "      const roadClass = classes.find((road) => road.family === 'road' && road.type === type\n        && road.band === band);\n      if (roadClass && !roadClass.cars.includes(carId)) roadClass.cars.push(carId);");
  s = swap(s, "  'hiyundai-i20n': ['Hatch', B20], 'citrone-see3': ['Hatch', UP_TO_12],\n};", "  'hiyundai-i20n': ['Hatch', B20], 'citrone-see3': ['Hatch', UP_TO_12],\n  'vaxhaul-manta400': ['Sports', OVER_20], 'pugoat-206': ['Hatch', B15_16],\n  'citrone-xsarah': ['Hatch', B20], 'pollo-6r': ['Hatch', UP_TO_12],\n};");
  return swap(s, "  'hiyundai-i20n': 'RALLY2', 'citrone-see3': 'RALLY2',\n};", "  'hiyundai-i20n': 'RALLY2', 'citrone-see3': 'RALLY2',\n  'vaxhaul-manta400': 'GROUP B', 'pugoat-206': 'S1600', 'citrone-xsarah': 'KIT CAR',\n  'pollo-6r': 'RX',\n};");
});

// ---- the pairs: rows, road rows, levels, tables
const kinds = NEWPAIRS.map((c) => kindOf(c) + '_ROAD');
const tyreLines = () => each(NEWPAIRS, (c) => {
  const l = lookOf(c);
  return '  \'' + c.id + '\': { wF: ' + num(l.wF) + ', wR: ' + num(l.wR) + ', dia: ' + l.dia + ', rim: ' + l.rim + ' },\n';
});
writeFileSync('src/roadrows14.ts', `// roadrows14.ts - CAR BATCH 14's ROAD VERSIONS' ROWS (roadversions.ts PAIRS, roadrows.ts takes
// them): the Vaxhaul Mantah 400 and the Pugoat 206 XS, each the road car of a race car (the race
// rows are in newcars21.ts): the same id and body (its painter), its road figures, a road livery
// (its stock paint; no number, no stripes). EST marks the estimates. The Xsarah and the Pollo
// keep their roster rows as their road cars.
import type { RosterRow } from './cars.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

${each(NEWPAIRS, (c) => comment(c) + rowText(c, roadRowOf(c, true)) + '\n')}/** Batch 14's road rows. */
export const BATCH14_ROAD_ROWS: RosterRow[] = [${kinds.join(', ')}];

// each road version's tyres as drawn (m: front and rear widths, the diameter, the rim)
export const BATCH14_ROAD_TYRE: Record<string, { wF: number; wR: number; dia: number; rim: number }> = {
${tyreLines()}  // the roster cars that gain a race build: their road tyres as the roster draws them
  ...(FIX.xsarakit ? { 'citrone-xsarah': { wF: 0.195, wR: 0.195, dia: 0.5955, rim: 0.381 } } : {}),
  ...(FIX.polorx ? { 'pollo-6r': { wF: 0.175, wR: 0.175, dia: 0.601, rim: 0.356 } } : {}),
};
`.replace("import { dragOf", "import { FIX } from './core/fixes.ts';\nimport { dragOf"));
const switchOf = (c) => `FIX.${c.sw}`;
writeFileSync('src/newcars21.ts', `// newcars21.ts - CAR BATCH 14's RACE ROWS (the pairs; newcars20.ts is the plain road cars): the
// Vaxhaul Mantah 400 Group B and the Pugoat 206 S1600, each the race build of a new road car
// (roadrows14.ts, the Flabia's pattern), and the Citrone Xsarah Kit Car and the Folksvagon Pollo
// R Supercar, the race builds of two cars the roster already holds (their roster rows are their
// road cars; the pair is switched on at their switch). One car, one id: the road row in the
// roster and the race row reached by levels (carlevels.ts rallyLevels, rallyBuildSpec) into the
// Group B, Kit car, Kit car 2.0 and RX Supercar classes. Each behind its own switch
// (core/fixes.ts); the new road cars in the UK traffic at their share (the counts are ESTs). The
// figures are the brief's where no page was opened; every number marked EST is a guess and says
// why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';
import { roadOr } from './roadrows.ts';

// a share of the traffic for each licensed car: the Fiester's 0.46 for its 1,270,805
const SHARE_PER_CAR = 0.46 / 1270805;

${each(ALL.filter((c) => c.rally), (c) => c.rallyComment + '\n' + rowText(c, rallyRowOf(c)) + '\n')}/** One batch-14 pair: its race row, its switch, its UK licensed count, the generic car it comes off. */
interface Batch14Pair { row: RosterRow; isOn: boolean; licensed: number; from: string }

const PAIRS: Batch14Pair[] = [
${each(NEWPAIRS, (c) => `  { row: ${kindOf(c)}, isOn: FIX.${c.sw}, licensed: ${c.licensed}, from: '${c.from}' },\n`)}];

/** Batch 14's race rows, all of them (carlevels.ts anchors the road cars' climb). */
export const BATCH14_RALLY: RosterRow[] = [...PAIRS.map((pair) => pair.row),
  ${EXISTING.map(kindOf).join(', ')}];

/** Batch 14's new pair cars in the roster that are switched on: each its road version. */
export const BATCH14_PAIR_CARS: RosterRow[] = PAIRS.filter((pair) => pair.isOn)
  .map((pair) => roadOr(pair.row));

/** The pairs' traffic weights (ai/trafficCtx.ts VEH), each off its generic car's. */
export const BATCH14_PAIR_TRAFFIC: { carId: string; weight: number; from: string }[] = PAIRS
  .filter((pair) => pair.isOn)
  .map((pair) => ({ carId: pair.row.id, weight: pair.licensed * SHARE_PER_CAR, from: pair.from }));

/**
 * The traffic weight batch 14's pairs take off a generic car.
 * @param genericId the generic car's roster id
 * @returns the weight
 */
export const batch14PairShare = (genericId: string): number => BATCH14_PAIR_TRAFFIC
  .filter((car) => car.from === genericId).reduce((sum, car) => sum + car.weight, 0);
`);
edit('src/roadrows.ts', (s) => {
  s = swap(s, "import { BATCH13_ROAD_ROWS, BATCH13_ROAD_TYRE } from './roadrows13.ts';", "import { BATCH13_ROAD_ROWS, BATCH13_ROAD_TYRE } from './roadrows13.ts';\nimport { BATCH14_ROAD_ROWS, BATCH14_ROAD_TYRE } from './roadrows14.ts';");
  s = swap(s, "...BATCH13_ROAD_ROWS,\n].map(", "...BATCH13_ROAD_ROWS, ...BATCH14_ROAD_ROWS,\n].map(");
  return swap(s, "  ...BATCH13_ROAD_TYRE,\n};", "  ...BATCH13_ROAD_TYRE, ...BATCH14_ROAD_TYRE,\n};");
});
edit('src/roadversions.ts', (s) => {
  s = swap(s, "const PAIRS: Record<string, number[]> = {", "const PAIRS: Record<string, number[]> = {");
  s = swap(s, "  'citrone-see3': [4, 3, 3, 3, 8],\n};", "  'citrone-see3': [4, 3, 3, 3, 8],\n" + each(NEWPAIRS, (c) => `  '${c.id}': ${c.roadStock},\n`) + "  // car batch 14's race builds of two roster cars: their road stock is their roster levels\n"
    + each(EXISTING, (c) => `  ...(FIX.${c.sw} ? { '${c.id}': ${c.roadStock} } : {}),\n`) + "};");
  return swap(s, "// the road versions' stock levels by id", "import { FIX } from './core/fixes.ts';\n\n// the road versions' stock levels by id");
});
edit('src/carlevels.ts', (s) => {
  s = swap(s, "import { BATCH13_RALLY } from './newcars19.ts';", "import { BATCH13_RALLY } from './newcars19.ts';\nimport { BATCH14_RALLY } from './newcars21.ts';\nimport { FIX } from './core/fixes.ts';");
  s = swap(s, "[...BATCH3_RALLY, ...BATCH4_RALLY, ...BATCH13_RALLY]", "[...BATCH3_RALLY, ...BATCH4_RALLY, ...BATCH13_RALLY, ...BATCH14_RALLY]");
  s = swap(s, "  ...BATCH13_RALLY.map((row) => row.id)]);", "  ...BATCH13_RALLY.map((row) => row.id), 'pollo-6r']);");
  // the two roster cars' race levels, while their switch is on (over their road stock row)
  s = swap(s, "  ...F1_SPREAD_LEVELS,\n};", "  ...F1_SPREAD_LEVELS,\n  // car batch 14: the roster cars that gain a race build (core/fixes.ts)\n" + each(EXISTING, (c) => `  ...(FIX.${c.sw} ? { '${c.id}': ${c.stock} } : {}),\n`) + "};");
  return s;
});
edit('src/carpaint.ts', (s) => {
  s = swap(s, "import { isRoadVersion } from './roadversions.ts';", "import { isRoadVersion } from './roadversions.ts';\nimport { FIX } from './core/fixes.ts';");
  s = swap(s, "  'smurt-roadstar': { wF: 0.185, wR: 0.205, dia: 0.576, rim: 0.381 },   // 185/55 + 205/50 R15\n};", "  'smurt-roadstar': { wF: 0.185, wR: 0.205, dia: 0.576, rim: 0.381 },   // 185/55 + 205/50 R15\n  // car batch 14: the race builds' gravel tyres of the roster cars that gain one\n  ...(FIX.xsarakit ? { 'citrone-xsarah': { wF: 0.205, wR: 0.205, dia: 0.648, rim: 0.381 } } : {}),\n  ...(FIX.polorx ? { 'pollo-6r': { wF: 0.235, wR: 0.235, dia: 0.6198, rim: 0.4318 } } : {}),\n};");
  return s;
});
console.log('done\n' + NEWCARS.map((c) => c.id + ' final ' + c.finalDrive + ' lf ' + c.lf + ' lr ' + c.lr).join('\n'));
