// _caraudit.mjs - THE VEHICLE AUDIT, node side (scratch; plan only, nothing is changed): for every
// roster car (178), where its row is defined and what the comment above it says (sources? EST?),
// whether it has real dimensions (carreal.ts), its size, its class and the class's size, who else
// names it (levels, grid, AI, championships), and a quick handling screen with the sim's own step
// (a step of the wheel at 80 km/h and a hard turn at 60 km/h under power, tarmac and dirt, the
// way the Super Trucks spun). Writes JSON.   node tools/scratch/_caraudit.mjs <out.json>
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { makeCar, step, reset, PHYSICS_STEP_SECONDS as dt } from '../../src/vehicle.ts';
import { SURFACES } from '../../src/lab.ts';
import { ROSTER } from '../../src/cars.ts';
import { CAR_CLASSES } from '../../src/carclass.ts';

const OUT = process.argv[2] || 'caraudit.json';
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const path = dir + '/' + name;
    if (statSync(path).isDirectory()) walk(path);
    else if (name.endsWith('.ts')) files.push(path);
  }
};
walk('src');
const text = new Map(files.map((file) => [file, readFileSync(file, 'utf8')]));
// files that only describe a car (looks, stats, paint ...): a name there is not a dependency
const DESCRIBES = /(carlooks|newcarlooks|carbits|carpaint|carreal|carstats|carvalues|carlevels|carprofile|rollshape|rxcarlooks|beginnerlooks|sstlooks|carshade|wake|carclass|roadversions|realcars|testlist|creditsdata|cars\.ts|newcars)/;

/** Where a car's row is, and the comment above it. */
function provenance(id) {
  const pattern = new RegExp(`id: '${id}',`);
  for (const [file, body] of text) {
    if (!/(cars\.ts|newcars\d*\.ts|rxcars|beginnercars)/.test(file) && !/(cars|roster)/i.test(file)) continue;
    const lines = body.split('\n');
    const at = lines.findIndex((line) => pattern.test(line) && /name:/.test(line));
    if (at < 0) continue;
    let top = at - 1;
    while (top >= 0 && /(const |^\s*\{)/.test(lines[top]) && !/^\s*\/\//.test(lines[top])) top--;
    const block = [];
    while (top >= 0 && /^\s*\/\//.test(lines[top])) { block.unshift(lines[top]); top--; }
    // (the comments inside the row too: a roster row is "{ id: ..., // ... }", closed by "  },")
    let end = at;
    while (end < lines.length && !/^\s{0,2}\},?;?\s*$/.test(lines[end])) end++;
    for (let row = at; row <= end; row++) {
      if (lines[row].includes('// ')) block.push(lines[row].slice(lines[row].indexOf('//')));
    }
    const comment = block.join(' ').replace(/\s+/g, ' ');
    return { file, comment: comment.slice(0, 600), commentLines: block.length,
      hasEst: /EST/.test(comment), hasSource: /(Wikipedia|published|source|read 1[12]-|NGTC|SCORE|spec |Auto Bild|catalogue|brochure|figures)/i.test(comment) };
  }
  return { file: null, comment: '', commentLines: 0, hasEst: false, hasSource: false };
}

/** Who names the id outside the files that only describe a car. */
function users(id) {
  const out = [];
  for (const [file, body] of text) {
    if (DESCRIBES.test(file)) continue;
    if (body.includes(`'${id}'`) || body.includes(`"${id}"`)) out.push(file.replace('src/', ''));
  }
  return out;
}

const run = (id, ground, v0, steer, secs, drive) => {
  const car = makeCar(id);
  reset(car, 0, 0, 0);
  const opt = car.spec.tyreOpt || [65, 110];
  car.tyreT = Array(4).fill((opt[0] + opt[1]) / 2);
  car.vx = v0;
  car.gear = 2;
  const rows = [];
  for (let k = 0; k < secs / dt; k++) {
    car.surface = SURFACES[ground];
    const t = k * dt;
    step(car, drive(t, car, steer), dt);
    rows.push({ t, yaw: car.yawRate, beta: Math.atan2(car.t.vLat, Math.abs(car.t.vLong)) * 57.3 });
  }
  return rows;
};
const hold = (v0) => (t, car, steer) => ({ steer: typeof steer === 'function' ? steer(t) : steer, throttle: car.t.vLong < v0 ? 0.5 : 0, brake: 0, handbrake: 0 });
const mean = (rows, from) => {
  const part = rows.filter((row) => row.t > from);
  return part.reduce((sum, row) => sum + Math.abs(row.beta), 0) / (part.length || 1);
};

/** The screen: slip at the end of a quick wheel step at 80 km/h, and in a hard turn under power at 60. */
function screen(id) {
  const result = {};
  for (const ground of ['tarmac', 'dirt']) {
    const stepRows = run(id, ground, 22.2, (t) => (t < 2 ? 0 : 0.12), 9, hold(22.2));
    const hard = run(id, ground, 16.7, 0.3, 8, hold(16.7));
    const coast = run(id, ground, 16.7, 0.3, 6, (t, car, steer) => ({ steer, throttle: t < 1 ? (car.t.vLong < 16.7 ? 0.5 : 0) : 0, brake: 0, handbrake: 0 }));
    result[ground] = { stepEnd: +mean(stepRows, 7).toFixed(0), hardEnd: +mean(hard, 5).toFixed(0), coastEnd: +mean(coast.filter((row) => row.t > 2), 2).toFixed(0) };
  }
  return result;
}

const classOfId = new Map();
for (const klass of CAR_CLASSES) for (const id of klass.cars) classOfId.set(id, klass);
const rows = [];
for (const row of ROSTER) {
  const klass = classOfId.get(row.id);
  rows.push({ id: row.id, name: row.name, cls: row.cls, kind: row.kind, len: row.len, wid: row.wid, mass: row.mass,
    drive: row.drive, kw: row.curve && row.curve.kw, ...provenance(row.id),
    classLabel: klass ? `${klass.family} ${klass.type}${klass.band ? ' ' + klass.band : ''}` : null, classSize: klass ? klass.cars.length : null,
    users: users(row.id), screen: screen(row.id) });
}
writeFileSync(OUT, JSON.stringify(rows, null, 1));
console.log(rows.length, 'cars ->', OUT);
