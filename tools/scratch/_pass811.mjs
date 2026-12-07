// the PASS ROUTINE for car batches 8, 9, 10 and 11 (scratch, one-shot): deletes their switches and
// every whileOn / isOn path, their testlist entries, moves their TODO items to TODO-DONE
import { readFileSync, writeFileSync } from 'node:fs';

const SW = {
  8: ['transporta', 'berlingoh', 'vivarro', 'connectt', 'monsta'],
  9: ['kwattro', 'metro', 'rs200', 'em3e30', 'alfa155', 'accord', 'primerah', 'vectrah', 'lagoona',
    'xsarah'],
  10: ['beetel', 'uno', 'cleo12', 'pandah', 'aygoh', 'mikra13', 'fiestah', 'fokuss', 'crex', 'pulsah'],
  11: ['break306', 'passatt', 'mondayoest', 'rs4', 'eleven', 'monno', 'diabolo', 'f355',
    'challenga', 'eks5'],
};
const ALL = Object.values(SW).flat();
const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));
const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('missing: ' + from.slice(0, 70));
  return text.replace(from, to);
};

// 1. fixes.ts: the switches out, the passed list in
edit('src/core/fixes.ts', (s) => {
  for (const name of ALL) s = swap(s, `  ${name}: atLoad('${name}'),\n`, '');
  s = s.replace(/  \/\/ CAR BATCH 9 \(owner 12-07[^\n]*\n  \/\/ newcars10[^\n]*\n/, '');
  s = s.replace(/  \/\/ car batch 8 part A \(src\/newcars12.ts\)[^\n]*\n/, '');
  s = s.replace(/  \/\/ CAR BATCH 10 \(padding the thin classes[^\n]*\n  \/\/ switch\n/, '');
  s = s.replace(/  \/\/ CAR BATCH 11 \(the thin road classes[^\n]*\n  \/\/ switch\n/, '');
  const passed = `moresounds passed 12-07; the car batches' switches - batch 8 (${SW[8].join(', ')}),
// batch 9 (${SW[9].join(', ')}), batch 10 (${SW[10].join(', ')}) and batch 11
// (${SW[11].join(', ')}) - passed 12-07.)`;
  return swap(s, 'moresounds passed 12-07.)', passed);
});
// 2. every whileOn
edit('src/carclass.ts', (s) => s.replace(
  new RegExp(`(\\.\\.\\.)?whileOn\\(FIX\\.(${ALL.join('|')}), ('[^']+')\\)`, 'g'), '$3'));
// 3. the batch files
for (const [file, tag] of [['src/newcars10.ts', '9'], ['src/newcars13.ts', '10'],
  ['src/newcars14.ts', '11']]) {
  edit(file, (s) => {
    s = s.replace(new RegExp(` isOn: FIX\\.(${ALL.join('|')}),`, 'g'), '');
    s = s.replace(/ row: RosterRow; isOn: boolean;/, ' row: RosterRow;');
    s = s.replace(/CARS\.filter\(\(car\) => car\.isOn\)\.map\(\(car\) => car\.row\)/,
      'CARS.map((car) => car.row)');
    s = s.replace(/\.filter\(\(car\) => car\.isOn && car\.licensed > 0\)/,
      '.filter((car) => car.licensed > 0)');
    s = s.replace(/\/\*\* Car batch (\d+)'s rows that are switched on \(newcars.ts NEW_CARS takes them\)\. \*\//,
      "/** Car batch $1's rows (newcars.ts NEW_CARS takes them). */");
    s = s.replace("import { FIX } from './core/fixes.ts';\n", '');
    return s;
  });
}
// batch 8: the vans and the monster truck
edit('src/newcars12.ts', (s) => {
  s = s.replace(new RegExp(' isOn: FIX\\.(transporta|berlingoh|vivarro|connectt),', 'g'), '');
  s = swap(s, 'interface Batch8Van { row: RosterRow; isOn: boolean; licensed: number }',
    'interface Batch8Van { row: RosterRow; licensed: number }');
  s = swap(s, '  ...VANS.filter((van) => van.isOn).map((van) => van.row), ...(FIX.monsta ? [MONSTA] : [])];',
    '  ...VANS.map((van) => van.row), MONSTA];');
  s = swap(s, '/** Car batch 8 part A\'s rows that are switched on (newcars.ts NEW_CARS takes them). */',
    "/** Car batch 8 part A's rows (newcars.ts NEW_CARS takes them). */");
  s = swap(s, '  .filter((van) => van.isOn)\n  .map(', '  .map(');
  return s.replace("import { FIX } from './core/fixes.ts';\n", '');
});
// 4. the testlist entries
edit('src/testlist.ts', (s) => {
  for (const name of ALL) {
    const re = new RegExp(`  \\{\\n    id: '${name}',\\n[\\s\\S]*?\\n  \\},\\n`);
    if (!re.test(s)) throw new Error('no testlist entry ' + name);
    s = s.replace(re, '');
  }
  return s;
});
// 5. TODO -> TODO-DONE
const todo = readFileSync('TODO.md', 'utf8').split('\n');
const moved = [];
const kept = todo.filter((line) => {
  if (/^- \[ \] CAR BATCH (8 PART A|9|10|11),/.test(line)) { moved.push(line); return false; }
  return true;
});
if (moved.length !== 4) throw new Error('TODO items: ' + moved.length);
writeFileSync('TODO.md', kept.join('\n'));
const done = readFileSync('TODO-DONE.md', 'utf8').split('\n');
const at = done.findIndex((line, i) => i > 8 && line.startsWith('## '));
const block = ['## CAR BATCHES 8, 9, 10 AND 11 - PASSED 12-07 (owner: "If so, yeah"; their switches deleted)', '',
  ...moved.map((line) => line.replace(/^- \[ \] /, '- ')), ''];
done.splice(at, 0, ...block);
writeFileSync('TODO-DONE.md', done.join('\n'));
console.log('ok');
