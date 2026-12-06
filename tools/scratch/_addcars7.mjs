// registers CAR BATCH 7's nine cars in the places a car lives (insert-before each batch 6's last
// entry): node tools/scratch/_addcars7.mjs  (one-shot; re-running would duplicate)
import { readFileSync, writeFileSync } from 'node:fs';
const CARS = [
  { id: 'toyoter-hylux', kind: 'hylux', switch: 'hylux', cyl: 4, layout: 'inline', mount: 'long',
    doors: "{ doors: FOUR_DOORS, bumper: 'steel', mirrors: { at: 0.6, rim: true, col: 'black' } }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'none', engine: 'front', cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' }",
    stock: '[3, 3, 3, 4, 8]', eng: "[2.8, 'diesel']", third: '#16181d',
    tyre: '{ wF: 0.265, wR: 0.265, dia: 0.776, rim: 0.432 }   // 265/65 R17',
    size: '{ len: 5.325, wid: 1.855, lf: 1.419, lr: 1.666, trackWidth: 1.545 }',
    used: "{ used: 28000 }", roll: '{ round: 0.3, side: 0.8 }', wake: 0.8,
    turbo: 'DIESEL_MODERN',
    profile: "{ len: 5.325, waist: 1.2, glass: [0.36, 0.7], roof: [[0, 0.9], [0.01, 1.05], [0.33, 1.05],\n    [0.36, 1.5], [0.4, 1.8], [0.64, 1.8], [0.72, 1.3], [0.96, 1.1], [1, 0.9]] }",
    spot: '[0.5, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Toyota Hilux Double Cab 2.8 D-4D 204 PS (8th gen, 6MT, 4WD)', topKph: 175,\n    zeroTo100: 10.5, note: 'Toyota UK tech spec: 0-62 mph 10.13 s, top 109 mph (auto-data); EST' }" },
  { id: 'strange-classic', kind: 'rrclassic', switch: 'rrclassic', cyl: 8, layout: 'v', mount: 'long',
    doors: "{ doors: FOUR_DOORS, mirrors: { at: 0.7, rim: true, col: 'black' } }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' }",
    stock: '[3, 3, 3, 4, 7]', eng: "[3.9, 'na']", third: '#4a4d52',
    tyre: '{ wF: 0.205, wR: 0.205, dia: 0.734, rim: 0.406 }   // 205/80 R16',
    size: '{ len: 4.447, wid: 1.781, lf: 1.321, lr: 1.219, trackWidth: 1.486 }',
    used: "{ used: 9000 }", roll: '{ round: 0.3, side: 0.85 }', wake: 0.8, turbo: null,
    profile: "{ len: 4.447, waist: 1.1, glass: [0.05, 0.72], roof: [[0, 0.85], [0.01, 1.4], [0.05, 1.78],\n    [0.62, 1.78], [0.74, 1.3], [0.97, 1.0], [1, 0.8]] }",
    spot: '[0.34, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Range Rover Classic 3.9 V8 EFi (1989-94, R380 5MT, permanent 4WD)', topKph: 179,\n    zeroTo100: 10.7, note: 'auto-data.net 3.9 V8 188hp: 179 km/h, 10.7 s' }" },
  { id: 'lend-discoverer', kind: 'discoverer', switch: 'discoverer', cyl: 4, layout: 'inline', mount: 'long',
    doors: "{ doors: FOUR_DOORS, mirrors: { at: 0.7, rim: true, col: 'black' } }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'long', radiator: 'front' }",
    stock: '[2, 3, 3, 4, 7]', eng: "[2.5, 'diesel']", third: '#16181d',
    tyre: '{ wF: 0.205, wR: 0.205, dia: 0.734, rim: 0.406 }   // 205/80 R16',
    size: '{ len: 4.54, wid: 1.79, lf: 1.283, lr: 1.257, trackWidth: 1.486 }',
    used: "{ used: 4500 }", roll: '{ round: 0.25, side: 0.9 }', wake: 0.85,
    turbo: 'DIESEL_OLDER',
    profile: "{ len: 4.54, waist: 1.2, glass: [0.04, 0.7], roof: [[0, 0.9], [0.01, 1.4], [0.04, 1.9],\n    [0.6, 1.95], [0.74, 1.35], [0.97, 1.05], [1, 0.8]] }",
    spot: '[0.34, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Land Rover Discovery 1 300Tdi 5-door (1994-98, R380 5MT, permanent 4WD)',\n    topKph: 148, zeroTo100: 18.5, note: 'ultimatespecs.com Discovery I 300 Tdi: 148 km/h, 18.5 s' }" },
  { id: 'nissun-patroll', kind: 'patroll', switch: 'patroll', cyl: 6, layout: 'inline', mount: 'long',
    doors: "{ doors: FOUR_DOORS, mirrors: { at: 0.7, rim: true, col: 'black' } }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' }",
    stock: '[4, 3, 3, 4, 8]', eng: "[4.8, 'na']", third: '#4a4d52',
    tyre: '{ wF: 0.275, wR: 0.275, dia: 0.791, rim: 0.406 }   // 275/70 R16',
    size: '{ len: 5.08, wid: 1.94, lf: 1.366, lr: 1.604, trackWidth: 1.605 }',
    used: "{ used: 7000 }", roll: '{ round: 0.3, side: 0.85 }', wake: 0.85, turbo: null,
    profile: "{ len: 5.08, waist: 1.2, glass: [0.04, 0.72], roof: [[0, 0.9], [0.01, 1.4], [0.04, 1.85],\n    [0.64, 1.85], [0.76, 1.3], [0.97, 1.1], [1, 0.85]] }",
    spot: '[0.34, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Nissan Patrol GR Y61 5-door 4.8 TB48DE (5MT, part-time 4WD)', topKph: 170,\n    zeroTo100: null, note: 'EST: no top speed or 0-100 found for the 4.8 (the 4.2 TD is 150 km/h)' }" },
  { id: 'pugoat-405mi16', kind: 'p405', switch: 'p405', cyl: 4, layout: 'inline', mount: 'trans',
    doors: "{ doors: FOUR_DOORS, mirrors: edgePaint(0.62) }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' }",
    stock: '[5, 3, 4, 4, 8]', eng: "[1.9, 'na']", third: '#16181d',
    tyre: '{ wF: 0.195, wR: 0.195, dia: 0.596, rim: 0.381 }   // 195/55 R15',
    size: '{ len: 4.408, wid: 1.714, lf: 1.014, lr: 1.655, trackWidth: 1.447 }',
    used: "{ used: 1500 }", roll: '{ round: 0.5, side: 0.5 }', wake: 0.5, turbo: null,
    profile: "{ len: 4.408, waist: 0.95, glass: [0.2, 0.66], roof: [[0, 0.62], [0.02, 0.98], [0.14, 1.0],\n    [0.3, 1.4], [0.55, 1.4], [0.68, 1.0], [0.95, 0.8], [1, 0.55]] }",
    spot: '[0.4, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Peugeot 405 Mi16 147 hp (1989-92, 5MT, FWD)', topKph: 214, zeroTo100: 8.6,\n    note: 'auto-data.net 405 I 1.9 Sport Mi 16 147hp: 214 km/h, 8.6 s' }" },
  { id: 'citrone-zx16v', kind: 'zx16v', switch: 'zx16v', cyl: 4, layout: 'inline', mount: 'trans',
    doors: "{ doors: FOUR_DOORS, mirrors: edgePaint(0.62) }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' }",
    stock: '[5, 3, 4, 4, 8]', eng: "[2.0, 'na']", third: '#16181d',
    tyre: '{ wF: 0.195, wR: 0.195, dia: 0.596, rim: 0.381 }   // 195/55 R15',
    size: '{ len: 4.085, wid: 1.718, lf: 0.965, lr: 1.575, trackWidth: 1.45 }',
    used: "{ used: 1200 }", roll: '{ round: 0.55, side: 0.5 }', wake: 0.45, turbo: null,
    profile: "{ len: 4.085, waist: 0.9, glass: [0.1, 0.68], roof: [[0, 0.65], [0.03, 1.1], [0.1, 1.35],\n    [0.55, 1.38], [0.68, 1.0], [0.95, 0.8], [1, 0.55]] }",
    spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Citroen ZX 16V 155 PS (1992-97, 5MT, FWD)', topKph: 220, zeroTo100: 8.5,\n    note: 'ultimatespecs.com ZX 16v: 220 km/h, 8.5 s' }" },
  { id: 'minnie-countryman', kind: 'countryman', switch: 'countryman', cyl: 4, layout: 'inline', mount: 'trans',
    doors: "{ doors: FOUR_DOORS, mirrors: { at: 0.64, rim: true, col: 'black' } }",
    parts: "{ pipes: 1, pipesAt: 'right', front: 'bonnet', rear: 'boot', engine: 'front', cyl: 4, layout: 'inline', mount: 'trans', radiator: 'front' }",
    stock: '[5, 4, 4, 4, 8]', eng: "[1.6, 'turbo']", third: '#e8e8ea',
    tyre: '{ wF: 0.205, wR: 0.205, dia: 0.657, rim: 0.432 }   // 205/55 R17',
    size: '{ len: 4.11, wid: 1.789, lf: 1.038, lr: 1.557, trackWidth: 1.5 }',
    used: "{ used: 5500 }", roll: '{ round: 0.45, side: 0.6 }', wake: 0.6,
    turbo: '{ spoolS: 0.35, naShare: 0.6 }',
    profile: "{ len: 4.11, waist: 1.0, glass: [0.06, 0.7], roof: [[0, 0.75], [0.02, 1.1], [0.07, 1.5],\n    [0.6, 1.56], [0.72, 1.05], [0.96, 0.9], [1, 0.65]] }",
    spot: '[0.38, 2]', smoke: '{ pipes: [[-0.5, 0.3]] }',
    real: "{ real: 'Mini Countryman R60 Cooper S ALL4 184 PS (6MT, AWD)', topKph: 210, zeroTo100: 7.9,\n    note: 'ultimatespecs.com Countryman R60 Cooper S ALL4: 210 km/h, 7.9 s' }" },
  { id: 'kamass-4326', kind: 'kamass', switch: 'kamass', cyl: 8, layout: 'v', mount: 'long',
    doors: "{ doors: [[0.7, 0.88]], bumper: 'steel',\n    mirrors: { at: 0.89, col: 'black', big: true } }",
    parts: "{ pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none', engine: 'front', cyl: 8, layout: 'v', mount: 'long', radiator: 'front' }",
    stock: '[1, 3, 3, 3, 8]', eng: "[10.85, 'diesel']", third: '#7f8a55',
    tyre: '{ wF: 0.425, wR: 0.425, dia: 1.256, rim: 0.533 }   // 425/85 R21',
    size: '{ len: 7.935, wid: 2.5, lf: 2.2, lr: 2.0, trackWidth: 2.0 }',
    used: "{ used: 15000, parts: 'dear' }", roll: '{ round: 0.2, side: 0.9 }', wake: 1,
    turbo: 'DIESEL_BIG', limiter: 90,
    profile: "{ len: 7.935, waist: 1.4, glass: [0.86, 0.98], roof: [[0, 1.5], [0.8, 1.6], [0.81, 2.9],\n    [0.97, 2.9], [0.99, 2.3], [1, 1.2]] }",
    spot: '[0.5, 2]', smoke: '{ pipes: [[0.08, 0.42]], up: true }',
    real: "{ real: 'KamAZ-4326 4x4 (740 series V8 diesel, 10-speed manual)', topKph: 90,\n    zeroTo100: null, note: 'KamAZ-43118 sister: 90 km/h governed (Wikipedia, fb.ru); EST' }" },
  { id: 'mershady-unimug', kind: 'unimug', switch: 'unimug', cyl: 6, layout: 'inline', mount: 'long',
    doors: "{ doors: [[0.66, 0.86]], bumper: 'steel',\n    mirrors: { at: 0.87, col: 'black', big: true } }",
    parts: "{ pipes: 1, pipesAt: 'stack', front: 'bonnet', rear: 'none', engine: 'front', cyl: 6, layout: 'inline', mount: 'long', radiator: 'front' }",
    stock: '[1, 3, 3, 3, 8]', eng: "[5.7, 'diesel']", third: '#7f8a55',
    tyre: '{ wF: 0.318, wR: 0.318, dia: 1.112, rim: 0.508 }   // EST 12.5 R20',
    size: '{ len: 5.9, wid: 2.3, lf: 1.85, lr: 2.0, trackWidth: 1.65 }',
    used: "{ used: 30000, parts: 'dear' }", roll: '{ round: 0.2, side: 0.9 }', wake: 0.95, turbo: null,
    profile: "{ len: 5.9, waist: 1.3, glass: [0.72, 0.96], roof: [[0, 1.4], [0.68, 1.5], [0.69, 2.85],\n    [0.95, 2.85], [0.99, 2.0], [1, 1.2]] }",
    spot: '[0.45, 2]', smoke: '{ pipes: [[0.08, 0.42]], up: true }',
    real: "{ real: 'Mercedes-Benz Unimog U 1300 L (type 435, OM 353 diesel, 8-speed)', topKph: 85,\n    zeroTo100: null, note: 'Wikipedia: 80-110 km/h by gearbox and axle; EST 85' }" },
];
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const before = (text, anchor, add) => {
  const at = text.indexOf(anchor);
  if (at < 0) throw new Error('anchor missing: ' + anchor);
  const lineStart = text.lastIndexOf('\n', at) + 1;
  return text.slice(0, lineStart) + add + text.slice(lineStart);
};
const each = (fn) => CARS.map(fn).join('');
edit('src/carbits.ts', (s) => {
  s = before(s, "  'smurt-roadstar': { doors:", '  // CAR BATCH 7 (newcars9.ts)\n' + each((c) => `  '${c.id}': ${c.doors},\n`));
  return before(s, "  'smurt-roadstar': { pipes:", each((c) => `  '${c.id}': ${c.parts},\n`));
});
edit('src/carlevels.ts', (s) => {
  s = before(s, "  'smurt-roadstar': [3, 3, 4, 4, 7],", '  // CAR BATCH 7 (newcars9.ts; ENGINE by power to weight)\n' + each((c) => `  '${c.id}': ${c.stock},\n`));
  return before(s, "'honder-ess2000': [2.0, 'na'], 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.eng},\n`));
});
edit('src/carpaint.ts', (s) => {
  s = before(s, "'honder-ess2000': { third: '#16181d' }, 'smurt-roadstar'", each((c) => `  '${c.id}': { third: '${c.third}' },\n`));
  return before(s, "  'smurt-roadstar': { wF:", each((c) => `  '${c.id}': ${c.tyre},\n`));
});
edit('src/carreal.ts', (s) => before(s, "  'smurt-roadstar': {", each((c) => `  '${c.id}': ${c.size},\n`)));
edit('src/carvalues.ts', (s) => before(s, "'honder-ess2000': { used: 15000 }, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.used},\n`)));
edit('src/physics/limiter.ts', (s) => before(s, "  'smurt-roadstar': 175,", CARS.filter((c) => c.limiter).map((c) => `  '${c.id}': ${c.limiter},   // ${c.id}: governed (EST)\n`).join('')));
edit('src/physics/rollshape.ts', (s) => before(s, "'honder-ess2000': { round: 0.55", each((c) => `  '${c.id}': ${c.roll},\n`)));
edit('src/physics/wake.ts', (s) => before(s, "'honder-ess2000': 0.4, 'smurt-roadstar'", each((c) => `  '${c.id}': ${c.wake},\n`)));
edit('src/physics/turbo.ts', (s) => before(s, "  'smurt-roadstar': { spoolS", '  // CAR BATCH 7 (EST: the diesels, the Countryman\'s small turbo)\n' + CARS.filter((c) => c.turbo).map((c) => `  '${c.id}': ${c.turbo},\n`).join('')));
edit('src/render/carprofile.ts', (s) => before(s, "  'smurt-roadstar': { len:", each((c) => `  '${c.id}': ${c.profile},\n`)));
edit('src/render/carshade.ts', (s) => before(s, "'honder-ess2000': null, 'smurt-roadstar'", each((c) => `  '${c.id}': null,\n`)));
edit('src/render/carsprite.ts', (s) => before(s, "    roadstar: [0.66, 1],", each((c) => `    ${c.kind}: ${c.spot},\n`)));
edit('src/render/enginesmoke.ts', (s) => before(s, "  ess2000: { pipes: [[-0.5, 0.3]] }, roadstar", each((c) => `  ${c.kind}: ${c.smoke},\n`)));
edit('tools/lib/realfigures.mjs', (s) => before(s, "  'smurt-roadstar': { real:", each((c) => `  '${c.id}': ${c.real},\n`)));
edit('src/core/fixes.ts', (s) => {
  const i = s.lastIndexOf('};');
  return s.slice(0, i) + "  // CAR BATCH 7 (owner 12-06: the Dakar and off-road road vehicles; newcars9.ts,\n  // render/newcarlooks9.ts), each its own switch\n" + CARS.map((c) => `  ${c.switch}: atLoad('${c.switch}'),\n`).join('') + s.slice(i);
});
console.log('done');
