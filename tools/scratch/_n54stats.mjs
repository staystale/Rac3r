// _n54stats.mjs <folder of _n54four output> [track] - the four settings paired by seed against OFF: mean paired difference with its standard
// error and seeds better / worse (better = fewer for incidents, shorter for times, more for passes)
import fs from 'node:fs';
const [dir, only] = process.argv.slice(2);
const races = [];
for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.txt'))) for (const row of fs.readFileSync(`${dir}/${file}`, 'utf8').split('\n')) {
  if (!row.startsWith('{')) continue;
  try { const one = JSON.parse(row); if (!one.error) races.push(one); } catch { /* a cut line */ }
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const metric = (race, key) => {
  const times = race.cars.filter((car) => car.time !== null).map((car) => car.time);
  if (key === 'field') return mean(times) / 2;
  if (key === 'first5') return mean([...times].sort((a, b) => a - b).slice(0, 5)) / 2;
  if (key.startsWith('rank:')) { const t = race.cars.filter((car) => car.rank === key.slice(5) && car.time !== null).map((car) => car.time); return t.length ? mean(t) / 2 : NaN; }
  if (key === 'crashes') return race.hit + race.spin + race.reset;
  return race[key];
};
const KEYS = [['openLeave', 'off road to corner 2 exit'], ['wholeOff', 'off road, whole race'], ['crashes', 'crashes (hit+spin+put-back)'], ['hit', '  big hits'], ['spin', '  spins'], ['reset', '  put-backs'],
  ['passes', 'overtakes held'], ['touches', 'touches'], ['field', 'lap s, field mean'], ['first5', 'lap s, first five'],
  ...['EXPERT', 'VETERAN', 'PRO'].map((rank) => ['rank:' + rank, 'lap s, ' + rank])];
for (const track of [...new Set(races.map((race) => race.track))].filter((name) => !only || name === only)) {
  const mine = races.filter((race) => race.track === track), seeds = [...new Set(mine.map((race) => race.seed))].sort((a, b) => a - b);
  const by = (setting, seed) => mine.find((race) => race.setting === setting && race.seed === seed);
  const full = seeds.filter((seed) => ['off', 'clear', 'gap', 'both'].every((setting) => by(setting, seed)));
  console.log(`\n${track}: ${full.length} seeds with all four settings`);
  console.log('metric'.padEnd(30), 'off mean'.padStart(9), ...['clear', 'gap', 'both'].map((s) => (s + ' diff +-se (better/worse)').padStart(28)));
  for (const [key, label] of KEYS) {
    const base = full.map((seed) => metric(by('off', seed), key));
    const cells = ['clear', 'gap', 'both'].map((setting) => {
      const diffs = full.map((seed, i) => metric(by(setting, seed), key) - base[i]).filter(Number.isFinite);
      if (diffs.length < 2) return '-'.padStart(28);
      const m = mean(diffs), se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / (diffs.length - 1));
      const better = diffs.filter((d) => (key === 'passes' ? d > 0 : d < 0)).length, worse = diffs.filter((d) => (key === 'passes' ? d < 0 : d > 0)).length;
      return `${m >= 0 ? '+' : ''}${m.toFixed(2)} +-${se.toFixed(2)} (${better}/${worse})`.padStart(28);
    });
    console.log(label.padEnd(30), mean(base.filter(Number.isFinite)).toFixed(2).padStart(9), ...cells);
  }
}
