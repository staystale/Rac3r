// _rigwhere.mjs - WHERE THE EVENTS HAPPEN: _aitrailers.mjs RACE lines, the AI rigs' events (fold, roll,
// off, jump) counted per 100 m of the first lap (the level's own length wraps). node _rigwhere.mjs file
import { readFileSync } from 'node:fs';
for (const file of process.argv.slice(2)) {
  const counts = {};
  let tag = null, total = 0;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    if (line.startsWith('RACE ')) tag = JSON.parse(line.slice(5));
    else if (line.startsWith('  {') && tag?.level === 'thruston') {
      let row; try { row = JSON.parse(line.trim()); } catch { continue; }
      if (!row.who.startsWith('ai')) continue;
      total++;
      for (const match of row.ev.matchAll(/(fold|roll|off|jump)@[\d.]+s p(\d+)/g)) {
        const bin = Math.floor(Number(match[2]) / 100) * 100;
        counts[match[1]] ??= {}; counts[match[1]][bin] = (counts[match[1]][bin] || 0) + 1;
      }
    }
  }
  console.log('== ' + file + ' rigs ' + total);
  for (const kind of Object.keys(counts)) console.log(kind.padEnd(5), Object.entries(counts[kind]).sort((a, b) => a[0] - b[0]).map(([bin, n]) => `${bin}:${n}`).join(' '));
}
