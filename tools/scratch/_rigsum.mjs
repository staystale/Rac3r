// _rigsum.mjs - SUMMARY OF _aitrailers.mjs RACE LINES: per level and trailer type, over the AI rigs of
// every seed: laps done, lap times, progress (m), seconds off, resets, rolls, folds (peak hitch > 45
// deg), hits. node tools/scratch/_rigsum.mjs file.txt [...]
import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  console.log('== ' + file);
  const groups = new Map();
  let tag = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('RACE ')) tag = JSON.parse(line.slice(5));
    else if (line.startsWith('  {') && tag) {
      let row; try { row = JSON.parse(line.trim()); } catch { continue; }
      if (!row.who.startsWith('ai')) continue;
      const key = `${tag.level} ${tag.trailer}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ ...row, seed: tag.seed });
    }
  }
  const sum = (rows, pick) => rows.reduce((total, row) => total + pick(row), 0);
  for (const [key, rows] of groups) {
    const laps = rows.flatMap((row) => row.lapS);
    const n = rows.length;
    console.log(key.padEnd(34), `rigs ${n}`.padEnd(8), `laps ${sum(rows, (row) => row.lapsDone)}`.padEnd(8),
      `best ${laps.length ? Math.min(...laps) : '-'} mean ${laps.length ? (laps.reduce((a, b) => a + b) / laps.length).toFixed(0) : '-'}`.padEnd(20),
      `prog ${Math.round(sum(rows, (row) => row.progM) / n)}`.padEnd(10),
      `off ${(sum(rows, (row) => row.offS) / n).toFixed(1)}`.padEnd(9),
      `reset ${(sum(rows, (row) => row.resets) / n).toFixed(1)}`.padEnd(10),
      `roll ${(sum(rows, (row) => row.rolls) / n).toFixed(1)}`.padEnd(9),
      `fold ${sum(rows, (row) => (row.peakDeg > 45 ? 1 : 0))}/${n}`.padEnd(9),
      `hits ${(sum(rows, (row) => row.hits) / n).toFixed(1)}`);
  }
}
