// registers the ten F1 team cars (newcars16.ts rows, then each map a car lives in): one-shot,
// node tools/scratch/_addf1teams.mjs (re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';

// [id, name, paint, trim, third, power %, grip %, levels, 2008 constructors' points]
const TEAMS = [
  ['f1t-freeari', 'Freeari F1-08', '#c4161c', '#f0f0f0', '#16181d', 0.5, 0.3, '[9, 9, 9, 9, 8]', 172],
  ['f1t-maclaren', 'MacLaren MP-08', '#c0c4c9', '#c4161c', '#16181d', 0.4, 0.25, '[9, 9, 9, 9, 8]', 151],
  ['f1t-sowber', 'BMV Sowber F-08', '#f0f0f0', '#1f4e9c', '#1f4e9c', 0.3, 0.15, '[9, 9, 9, 9, 8]', 135],
  ['f1t-renolt', 'Renolt R-08', '#f2c500', '#1f4e9c', '#16181d', 0.15, 0.05, '[9, 8, 9, 9, 8]', 80],
  ['f1t-toyoter', 'Toyoter TF-08', '#f0f0f0', '#c4161c', '#16181d', 0.0, 0.0, '[9, 8, 9, 9, 8]', 56],
  ['f1t-rossa', 'Toro Rossa STR-08', '#2a4fa0', '#c4161c', '#f0f0f0', -0.1, -0.05, '[9, 8, 9, 9, 8]', 39],
  ['f1t-bullock', 'Red Bullock RB-08', '#1c2a5a', '#c4161c', '#f2c500', -0.2, -0.1, '[8, 8, 9, 8, 8]', 29],
  ['f1t-willums', 'Willums FW-08', '#1f3a8f', '#f0f0f0', '#e0a000', -0.3, -0.15, '[8, 8, 9, 8, 8]', 26],
  ['f1t-honder', 'Honder RA-08', '#4a8a52', '#2a6aa8', '#f0f0f0', -0.4, -0.2, '[8, 8, 9, 8, 8]', 14],
  ['f1t-indya', 'Force Indya VJM-08', '#e8731a', '#2a7a3a', '#f0f0f0', -0.5, -0.3, '[8, 8, 9, 8, 8]', 0],
];
const KW = 585, MU = 1.92;
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  const start = text.lastIndexOf('\n', at) + 1;
  return text.slice(0, start) + add + text.slice(start);
};
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from);
  return text.replace(from, to);
};
const each = (fn) => TEAMS.map(fn).join('');
const constName = (id) => id.replace(/[^a-z0-9]/g, '').toUpperCase();
const kwOf = (power) => +(KW * (1 + power / 100)).toFixed(1);
const muOf = (grip) => +(MU * (1 + grip / 100)).toFixed(3);

writeFileSync('src/newcars16.ts', `// newcars16.ts - THE F1 TEAM CARS, PRE-KERS (owner 12-07: "just use some generic major teams ... the
// cars are similar and just have subtle differences ... I don't really want to mess with KERS, not
// yet: keep it pre-KERS"): ten teams' cars of the 2008 season on ONE shared spec, as the Next Gen
// Cup cars are, each differing only by a small fraction of power and grip (about 1 % of a lap, first
// to last) in the order of the 2008 constructors' championship: Ferrari 172 points, McLaren 151, BMW
// Sauber 135, Renault 80, Toyota 56, Toro Rosso 39, Red Bull 29, Williams 26, Honda 14, Force India
// 0 (en.wikipedia.org/wiki/2008_Formula_One_World_Championship; the last two rows from memory). The
// spec (en.wikipedia.org/wiki/Ferrari_F2008): a 2.4 L (2,398 cc) naturally aspirated V8, 785 hp
// (585 kW) at 19,000 rpm, a seven-speed semi-automatic sequential, 605 kg with the driver, BBS 13-inch
// wheels, Bridgestone tyres (grooved: 2008 was the last season of them). EST (not on the pages): the
// torque (300 Nm over 14,000-17,500 rpm), the ratios and the final drive, the 3.1 m wheelbase and the
// 45 / 55 weight split, the size (4.7 m, tracks 1.48 m), the tyres' widths, Cd x A and the downforce
// (85 % of the Formula Won's, a 2008 car having less), the brakes. The Formula Won (the 2022 car) is
// untouched. All behind ?f1teams (core/fixes.ts). The names are PROPOSED 12-08 (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve } from './realcars.ts';

${each(([id, name, paint, trim, , power, grip]) => `/** ${name}: ${power >= 0 ? '+' : ''}${power} % power, ${grip >= 0 ? '+' : ''}${grip} % grip on the shared spec. */
const ${constName(id)}: RosterRow = {
  id: '${id}', name: '${name}', kind: 'track', cls: 'single',
  rimIn: 13,   // its real rim, inches (what tyres fit)
  cg: 0.36, rideH: 0.07, cyl: 8,
  aids: { abs: false, tcs: false },
  mass: 605, lf: 1.67, lr: 1.43, len: 4.7, wid: 1.4, trackWidth: 1.48, tyreWidth: 0.36,
  drive: 0.0, brakeBiasF: 0.6, caF: 150000, caR: 160000, mu: ${muOf(grip)},
  curve: realCurve({ idle: 4000, low: 0.6, nm: 300, nmFrom: 14000, nmTo: 17500,
    kw: ${kwOf(power)}, kwAt: 19000, redline: 19000 }),
  redline: 19000, upshiftRpm: 18500, downshiftRpm: 11500, idleRpm: 4000,
  gears: [2.83, 2.17, 1.75, 1.46, 1.25, 1.09, 0.96], finalDrive: 7.0, dragC: dragOf(1.0, 1.1),
  aeroK: 1.4, wheelR: 0.33, downforceF: 1.47, downforceR: 2.12,
  susF: 2.3, susZ: 0.3,
  paint: '${paint}', trim: '${trim}', glass: '#9aa0ae',
};
`)}
/** The team cars (newcars.ts NEW_CARS takes them) while ?f1teams is on. */
export const F1TEAM_CARS: RosterRow[] = FIX.f1teams ? [
${each(([id]) => `  ${constName(id)},\n`)}] : [];
`);
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // the F1 team cars of 2008, pre-KERS (src/newcars16.ts, docs: owner 12-07)\n  f1teams: atLoad('f1teams'),\n" + s.slice(i);
});
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { NEXTGEN_CARS } from './newcars15.ts';", "import { NEXTGEN_CARS } from './newcars15.ts';\nimport { F1TEAM_CARS } from './newcars16.ts';");
  return swap(s, "  ...NEXTGEN_CARS];", "  ...NEXTGEN_CARS, ...F1TEAM_CARS];");
});
edit('src/carclass.ts', (s) => swap(s, "{ family: 'single', type: 'F1', band: '', cars: ['track-rwd'] },",
  "{ family: 'single', type: 'F1', band: '',\n    cars: ['track-rwd', ...(FIX.f1teams ? [\n" + TEAMS.map(([id]) => `      '${id}'`).join(',\n') + "] : [])] },"));
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // the F1 team cars (2008; levels by the 2008 order, the ladder\'s top for the tub and brakes)\n' + each(([id, , , , , , , levels]) => `  '${id}': ${levels},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each(([id]) => `  '${id}': [2.4, 'na'],\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each(([id, , , , third]) => `  '${id}': { third: '${third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each(([id]) => `  '${id}': { wF: 0.27, wR: 0.37, dia: 0.66, rim: 0.33 },   // EST 2008: 13-inch, 660 mm\n`));
});
edit('src/carreal.ts', (s) => {
  s = before(s, "  'smurt-roadstar': {", each(([id]) => `  '${id}': { len: 4.7, wid: 1.4, lf: 1.67, lr: 1.43, trackWidth: 1.48 },\n`));
  return swap(s, "  'f2-rwd': { downforceF: 1.44, downforceR: 2.16, brakeMaxDecel: 5.0, wheelMass: 24 },",
    "  'f2-rwd': { downforceF: 1.44, downforceR: 2.16, brakeMaxDecel: 5.0, wheelMass: 24 },\n  // the 2008 teams' cars: 85 % of the Formula Won's downforce, brakes ~5.5 g, a 13-inch wheel's weight (EST)\n" + each(([id]) => `  '${id}': { downforceF: 1.9, downforceR: 2.86, brakeMaxDecel: 5.5, wheelMass: 20 },\n`));
});
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each(([id]) => `  '${id}': { used: 3000000 },\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each(([id]) => `  '${id}': { round: 0.1, side: 0.03 },\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each(([id]) => `  '${id}': 0.15,\n`)));
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each(([id]) => `  '${id}': null,\n`)));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // the F1 team cars: the Formula Won's open-wheel shape at the 2008 length\n" + each(([id]) => `  '${id}': { len: 4.7, roof: [[0, 0.42], [0.07, 0.42], [0.09, 0.45], [0.4, 0.86],\n    [0.46, 0.95], [0.52, 0.62], [0.62, 0.55], [0.78, 0.42], [0.95, 0.25], [1, 0.18]],\n    open: { tub: 0.36, wings: [[0, 0.07, 0.42, 0.95, 0.75], [0.94, 1, 0.08, 0.2, 1]] } },\n`) + s.slice(i);
});
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each(([id, name, , , , power, grip]) => `  '${id}': { real: 'F1 2008 ${name} (2.4 V8, 785 hp, 605 kg, pre-KERS)', topKph: 340,\n    zeroTo100: 2.6, note: 'Ferrari F2008 page: 785 hp at 19,000, 605 kg, 7 speeds; top speed and 0-100 EST as the Formula Won; ${power} % power, ${grip} % grip for the 2008 order' },\n`)));
edit('src/render/carlooks.ts', (s) => swap(s, "  ['f2-rwd', { paint: paintModernOpenWheel, bare: true, wide: true }],", "  ['f2-rwd', { paint: paintModernOpenWheel, bare: true, wide: true }],\n" + each(([id]) => `  ['${id}', { paint: paintModernOpenWheel, bare: true, wide: true }],\n`).trimEnd()));
edit('src/carbits12.ts', (s) => {
  s = swap(s, "/** The crash parts: side pipes on the right, the spoiler, the V8 along the car. */\nexport const NEXTGEN_BITS: Record<string, CarBits> = {\n", "/** The crash parts: side pipes on the right, the spoiler, the V8 along the car (and the F1 team\n * cars': the one central pipe, no bonnet, the V8 behind the driver). */\nexport const NEXTGEN_BITS: Record<string, CarBits> = {\n" + each(([id]) => `  '${id}': { pipes: 1, pipesAt: 'centre', front: 'none', rear: 'none', engine: 'mid', cyl: 8,\n    layout: 'v', mount: 'long', radiator: 'sides' },\n`));
  return s;
});
const entry = `  {\n    id: 'f1teams',\n    added: '2026-12-08',\n    name: 'F1 team cars of 2008 (pre-KERS): ten generic major teams',\n    where: 'Add ?f1teams=1 to the address; garage: SINGLE-SEATER / F1: Freeari, MacLaren, BMV Sowber, Renolt, Toyoter, Toro Rossa, Red Bullock, Willums, Honder, Force Indya',\n    try: 'Race them together (the F1 class deals the whole field): ten liveries on one shape; '\n      + 'the Freeari (Ferrari) a touch quicker and the Force Indya a touch slower, about 1 % of a '\n      + 'lap between them (the 2008 constructors order); a 2.4 L V8 shriek, no KERS.',\n    wrong: 'Ten cars that all look and sound the same, a gap you can see on one lap that is '\n      + 'bigger than a few tenths, a car that is not in the 2008 order.',\n  },\n`;
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entry));
console.log('done');
