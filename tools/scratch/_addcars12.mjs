// registers CAR BATCH 12's eleven cars (newcars17.ts rows, then each map a car lives in): one-shot,
// node tools/scratch/_addcars12.mjs (re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';
import { CARS } from './_cars12data.mjs';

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
const tyreR = (w, a, r) => +((r * 25.4 + 2 * w * a / 100) / 2000).toFixed(3);
const tyreD = (w, a, r) => +(2 * w * a / 100000 + r * 0.0254).toFixed(4);
const num = (value) => String(+value.toFixed(4));
for (const c of CARS) {
  c.wheelR = Array.isArray(c.wheel) ? tyreR(...c.wheel) : c.wheel.r;
  c.tyreW = Array.isArray(c.wheel) ? c.wheel[0] / 1000 : c.wheel.w;
  c.lr = +(c.front * c.wb).toFixed(4);
  c.lf = +(c.wb - c.lr).toFixed(4);
  if (c.final === undefined) {
    const wheelRpm = (c.topKph / 3.6) / (2 * Math.PI * c.wheelR) * 60;
    c.final = +(c.topRpm / (wheelRpm * c.gears[c.gears.length - 1])).toFixed(2);
  }
  if (!c.look) {
    const [w, a, r] = c.wheel;
    c.look = { wF: w / 1000, wR: w / 1000, dia: tyreD(w, a, r), rim: +(r * 0.0254).toFixed(3) };
  }
}
const wheelText = (c) => (Array.isArray(c.wheel)
  ? `tyreWidth: ${c.tyreW}, wheelR: tyreR(${c.wheel.join(', ')}),`
  : `tyreWidth: ${c.tyreW}, wheelR: ${c.wheelR},`);
const rowOf = (c) => `${c.comment}
const ${c.kind.toUpperCase()}: RosterRow = {
  id: '${c.id}', name: '${c.name}', kind: '${c.kind}', cls: '${c.cls}',
  rimIn: ${c.rimIn},   // its real rim, inches (what tyres fit)
${c.stockTyre ? `  stockTyre: '${c.stockTyre}',\n` : ''}  cg: ${c.cg}, rideH: ${c.rideH}, cyl: ${c.cyl},
  aids: { ${c.aids} },
  mass: ${c.mass}, lf: ${c.lf}, lr: ${c.lr}, len: ${c.len}, wid: ${c.wid},
  trackWidth: ${c.track},${c.trackR ? ` trackR: ${c.trackR},` : ''}
  ${wheelText(c)}
  drive: ${c.drive}, brakeBiasF: ${c.bias}, caF: ${c.caF},
  caR: ${c.caR}, mu: ${c.mu},
  curve: realCurve({ ${c.curve} }),
  redline: ${c.red[0]}, upshiftRpm: ${c.red[1]}, downshiftRpm: ${c.red[2]}, idleRpm: ${c.red[3]},
  gears: [${c.gears.join(', ')}], finalDrive: ${c.final},
  dragC: dragOf(${c.cd[0]}, ${c.cd[1]}),
${c.extra.map((line) => `  ${line},\n`).join('')}  susF: ${c.sus[0]}, susZ: ${c.sus[1]},
  paint: '${c.colours[0]}', trim: '${c.colours[1]}', glass: '${c.colours[2]}', rim: '${c.colours[3]}',
};
`;
writeFileSync('src/newcars17.ts', `// newcars17.ts - CAR BATCH 12, THE THIN CLASSES: eleven real vehicles for the classes with one to
// three cars: two Group C cars (the Jagwar XJR-9, the Sowber-Mershady C9), two non-hybrid LMP1s
// (the Ordi R18 TDI, the Pugoat 908 HDi FAP), a second trophy truck (the Chevvy Silverardo) and
// monster truck (Bigfut), two tractors (the Fent 942 Varrio, the Massie Fergusson 8S.265), two
// city cars (the Fyat Nova 500 F, the Renolt Four GTL) and a bus (the Mershady Citarro). Not
// built: the Porsche 962C (its page gave no figures), the Porsche 919 and the Toyota TS050
// (hybrids: no hybrid system exists), the Mini 850 (the same model line as the roster's Minnie
// Cooped S: one car, many specs). Each behind its own switch (core/fixes.ts) until the owner
// passes it; none in the traffic (no licensed counts offline). The figures are published ones
// where a page gave them (each row's comment names it); every number marked EST is a guess and
// says why. The names are PROPOSED (NOTES.md register).
import type { RosterRow } from './cars.ts';
import { FIX } from './core/fixes.ts';
import { dragOf, realCurve, tyreR } from './realcars.ts';

${each(rowOf)}
/** One batch-12 car: its row and its switch. */
interface Batch12Car { row: RosterRow; isOn: boolean }

const CARS: Batch12Car[] = [
${each((c) => `  { row: ${c.kind.toUpperCase()}, isOn: FIX.${c.sw} },\n`)}];

/** Car batch 12's rows that are switched on (newcars.ts NEW_CARS takes them). */
export const BATCH12_CARS: RosterRow[] = CARS.filter((car) => car.isOn).map((car) => car.row);
`);
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 12 (newcars17.ts)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each((c) => `  '${c.id}': { wF: ${num(c.look.wF)}, wR: ${num(c.look.wR)}, dia: ${c.look.dia}, rim: ${c.look.rim} },   // EST sizes\n`));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => `  '${c.id}': { len: ${c.len}, wid: ${c.wid}, lf: ${c.lf}, lr: ${c.lr}, trackWidth: ${c.track} },\n`)));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.used},\n`)));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", CARS.filter((c) => c.turbo).map((c) => `  '${c.id}': ${c.turbo},\n`).join('')));
edit('src/render/carprofile2.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + '  // car batch 12 (EST from photos): each its own roof line\n' + each((c) => `  '${c.id}': { len: ${c.plen},${c.windows ? `\n    windows: ${c.windows},` : ''}\n    waist: ${c.pwaist}, glass: ${c.pglass}, roof: ${c.profile} },\n`) + s.slice(i);
});
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.shade},\n`)));
edit('src/render/carsprite.ts', (s) => before(s, "    roadstar: [0.66, 1],", each((c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': { real: '${c.real}', topKph: ${c.topKph},\n    zeroTo100: ${c.zero}, note: '${c.realNote.replace(/'/g, "\\'")}' },\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // CAR BATCH 12 (the thin classes; newcars17.ts, render/newcarlooks16.ts), each its own switch\n" + CARS.map((c) => `  ${c.sw}: atLoad('${c.sw}'),\n`).join('') + s.slice(i);
});
edit('src/newcars.ts', (s) => {
  s = swap(s, "import { F1TEAM_CARS } from './newcars16.ts';", "import { F1TEAM_CARS } from './newcars16.ts';\nimport { BATCH12_CARS } from './newcars17.ts';");
  return swap(s, "...NEXTGEN_CARS, ...F1TEAM_CARS];", "...NEXTGEN_CARS, ...F1TEAM_CARS, ...BATCH12_CARS];");
});
edit('src/render/carlooks.ts', (s) => {
  s = swap(s, 'import { NEXTGEN_LOOKS } from "./newcarlooks15.ts";', 'import { NEXTGEN_LOOKS } from "./newcarlooks15.ts";\nimport { BATCH12_LOOKS } from "./newcarlooks16.ts";');
  return swap(s, '...BATCH11_LOOKS, ...NEXTGEN_LOOKS,', '...BATCH11_LOOKS, ...NEXTGEN_LOOKS,\n  ...BATCH12_LOOKS,');
});
edit('src/carbits.ts', (s) => {
  s = swap(s, "import { NEXTGEN_BITS, NEXTGEN_DOORS } from './carbits12.ts';", "import { NEXTGEN_BITS, NEXTGEN_DOORS } from './carbits12.ts';\nimport { BATCH12_BITS, BATCH12_DOORS, BATCH12_BOLTED } from './carbits13.ts';");
  s = swap(s, "...BATCH11_DOORS, ...NEXTGEN_DOORS,", "...BATCH11_DOORS, ...NEXTGEN_DOORS,\n  ...BATCH12_DOORS,");
  s = swap(s, "...BATCH11_BITS, ...NEXTGEN_BITS,", "...BATCH11_BITS, ...NEXTGEN_BITS,\n  ...BATCH12_BITS,");
  return swap(s, "  'aerial-atomm']);", "  'aerial-atomm', ...BATCH12_BOLTED]);");
});
const classes = [
  ["cars: ['ts010'] },", "cars: ['ts010', ...whileOn(FIX.xjr9, 'jagwar-xjr9'),\n      ...whileOn(FIX.c9, 'sowber-c9')] },"],
  ["cars: ['rebelion-r13'] },", "cars: ['rebelion-r13', ...whileOn(FIX.r18tdi, 'ordi-r18'),\n      ...whileOn(FIX.p908, 'pugoat-908')] },"],
  ["cars: ['effing-tt'] },", "cars: ['effing-tt', ...whileOn(FIX.silverardo, 'chevvy-silverardo')] },"],
  ["    cars: ['gravedigga-monsta'] },", "    cars: ['gravedigga-monsta', ...whileOn(FIX.bigfut, 'bigfut-monsta')] },"],
  ["cars: ['tractor'] },", "cars: ['tractor', ...whileOn(FIX.fent942, 'fent-942'),\n    ...whileOn(FIX.mf8s, 'massie-8s265')] },"],
  ["    cars: ['citrone-2cv', 'fyat-126',\n      'trabunt-601'] },", "    cars: ['citrone-2cv', 'fyat-126',\n      'trabunt-601', ...whileOn(FIX.nova500, 'fyat-500f'),\n      ...whileOn(FIX.renolt4, 'renolt-four')] },"],
  ["    cars: ['routemonster', 'skool-bus', 'adl-enviro400'] },", "    cars: ['routemonster', 'skool-bus', 'adl-enviro400',\n      ...whileOn(FIX.citarro, 'mershady-citarro')] },"],
];
edit('src/carclass.ts', (s) => {
  s = swap(s, "import { isRoadVersion } from './roadversions.ts';", "import { isRoadVersion } from './roadversions.ts';\nimport { FIX } from './core/fixes.ts';");
  s = swap(s, "/** Every class, in the order", "/**\n * A car in its class only while its switch is on (car batch 12: newcars17.ts).\n * @param isOn the car's switch\n * @param carId the car\n * @returns the car in a list, or none\n */\nconst whileOn = (isOn: boolean, carId: string): string[] => (isOn ? [carId] : []);\n\n/** Every class, in the order");
  for (const [from, to] of classes) s = swap(s, from, to);
  return s;
});
const entries = CARS.map((c) => `  {\n    id: '${c.sw}',\n    added: '2026-12-09',\n    name: 'Car batch 12: the ${c.name}',\n    where: 'Test link + &${c.sw}=1: pick it in the garage '\n      + '(see its class in the garage); a race in its class',\n    try: 'Look at it in the garage and in a race (top view); drive it; its size, weight, power '\n      + 'and sound against the real vehicle; a crash for its parts; a roll.',\n    wrong: 'Looks unlike the real vehicle, too fast or too slow for its class, a part that is '\n      + 'missing or wrong in a crash, a wrong size beside other cars.',\n  },\n`).join('');
edit('src/testlist.ts', (s) => swap(s, "export const TEST_LIST: TestEntry[] = [\n", "export const TEST_LIST: TestEntry[] = [\n" + entries));
console.log('done\n' + CARS.map((c) => c.id + ' final ' + c.final + ' lf ' + c.lf + ' lr ' + c.lr).join('\n'));
