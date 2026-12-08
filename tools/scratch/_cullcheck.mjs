// _cullcheck.mjs - WHAT CULLING A CAR WOULD LEAVE (plan only, nothing is deleted): per id, its class and the class's
// remaining cars, every src file and line that names it (and which of those are plain data rows), the tools and docs that
// name it, and any class that would be left empty. node tools/scratch/_cullcheck.mjs id,id,...
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { ROSTER } from '../../src/cars.ts';
import { CAR_CLASSES } from '../../src/carclass.ts';

const ids = (process.argv[2] || '').split(',');
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === '_listen' || name === 'shots') continue;
    const path = dir + '/' + name;
    if (statSync(path).isDirectory()) walk(path, out);
    else if (/\.(ts|mjs|js|json|md|html)$/.test(name) && statSync(path).size < 3e6) out.push(path);
  }
  return out;
};
const files = walk('.');
const text = new Map(files.map((file) => [file, readFileSync(file, 'utf8').split('\n')]));
const gone = new Set(ids);
for (const id of ids) {
  const car = ROSTER.find((row) => row.id === id);
  const klass = CAR_CLASSES.find((entry) => entry.cars.includes(id));
  const left = klass ? klass.cars.filter((other) => !gone.has(other)) : [];
  console.log(`\n=== ${id}  ${car ? car.name : '(not in roster)'}  [${car && car.cls}]`);
  console.log(`class: ${klass ? klass.family + ' / ' + klass.type + (klass.band ? ' / ' + klass.band : '') : 'none'}; the class has ${klass ? klass.cars.length : 0} cars; ${left.length} left${left.length === 0 ? '  <-- EMPTY' : ': ' + left.join(', ')}`);
  const src = [], other = [];
  for (const [file, lines] of text) {
    if (file.includes('tools/scratch/_cullcheck')) continue;
    lines.forEach((line, index) => {
      if (!line.includes(id)) return;
      (file.startsWith('./src/') ? src : other).push(`${file.slice(2)}:${index + 1}  ${line.trim().slice(0, 90)}`);
    });
  }
  console.log(`src (${src.length} lines):`); for (const line of src) console.log('  ' + line);
  const byFile = {};
  for (const line of other) { const file = line.split(':')[0]; byFile[file] = (byFile[file] || 0) + 1; }
  console.log(`tools/docs (${other.length} lines in ${Object.keys(byFile).length} files): ${Object.entries(byFile).filter(([file]) => !file.includes('scratch/out') && !/scratch\/_(carzones|roster|bake)/.test(file)).map(([file, count]) => file + ' x' + count).join(', ')}`);
}
const empties = CAR_CLASSES.filter((entry) => entry.cars.every((id) => gone.has(id)));
console.log('\nCLASSES LEFT EMPTY by the whole set:', empties.length ? empties.map((entry) => entry.family + ' / ' + entry.type + (entry.band ? ' / ' + entry.band : '')).join('; ') : 'none');
