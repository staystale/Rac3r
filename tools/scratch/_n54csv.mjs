// _n54csv.mjs <folder> <out.csv> - every race of the four-way comparison as one row: track, seed, setting and its numbers
import fs from 'node:fs';
const [dir, out] = process.argv.slice(2);
const rows = ['track,seed,setting,off_to_corner2,off_whole,big_hits,spins,put_backs,overtakes,touches,field_lap_s,first5_lap_s'];
const seen = new Set();
for (const file of fs.readdirSync(dir).filter((n) => n.endsWith('.txt') && !n.startsWith('pk-')).sort()) for (const row of fs.readFileSync(`${dir}/${file}`, 'utf8').split('\n')) {
  if (!row.startsWith('{')) continue;
  let r; try { r = JSON.parse(row); } catch { continue; }
  if (r.error) continue;
  const key = `${r.track}|${r.seed}|${r.setting}`; if (seen.has(key)) continue; seen.add(key);
  const t = r.cars.filter((c) => c.time !== null).map((c) => c.time).sort((a, b) => a - b), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  rows.push([r.track, r.seed, r.setting, r.openLeave, r.wholeOff, r.hit, r.spin, r.reset, r.passes, r.touches, (mean(t) / 2).toFixed(2), (mean(t.slice(0, 5)) / 2).toFixed(2)].join(','));
}
fs.writeFileSync(out, rows.join('\n') + '\n'); console.log(rows.length - 1, 'races ->', out);
