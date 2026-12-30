// _n54stats.mjs <folder of _n54four output> [track] - the four settings paired by seed against OFF: mean paired difference with its standard
// error and seeds better / worse (better = fewer for incidents, shorter for times, more for passes)
import fs from 'node:fs';
const [dir, only] = process.argv.slice(2);
// SET=off,both: the settings compared (off first); SEEDS=101-120: the seeds taken; POOL=1: all tracks as one
const SET = (process.env.SET || 'off,clear,gap,both').split(','), [seedMin, seedMax] = (process.env.SEEDS || '0-9999').split('-').map(Number);
const races = [];
for (const file of fs.readdirSync(dir).filter((name) => (name.endsWith('.txt') || name.endsWith('.json')) && new RegExp(process.env.FILES || '.').test(name))) for (const row of fs.readFileSync(`${dir}/${file}`, 'utf8').split('\n')) {
  if (!row.startsWith('{')) continue;
  try { const one = JSON.parse(row); if (!one.error && one.seed >= seedMin && one.seed <= seedMax) races.push(one); } catch { /* a cut line */ }
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const metric = (race, key) => {
  const times = race.cars.filter((car) => car.time !== null).map((car) => car.time);
  if (key === 'field') return mean(times) / 2;
  if (key === 'first5') return mean([...times].sort((a, b) => a - b).slice(0, 5)) / 2;
  if (key.startsWith('rank:')) { const t = race.cars.filter((car) => car.rank === key.slice(5) && car.time !== null).map((car) => car.time); return t.length ? mean(t) / 2 : NaN; }
  if (key.startsWith('pk:')) return race.passKinds ? race.passKinds[key.slice(3)] : NaN;
  if (key.startsWith('evt:')) return race.evt ? race.evt[key.slice(4)] : NaN;
  if (key === 'leave1' || key === 'leave3' || key === 't3' || key === 'sd3' || key === 'range3') return race[key] ?? NaN;
  if (key === 'side') return race.sideMin ?? NaN;
  if (key === 'crashes') return race.hit + race.spin + race.reset;
  return race[key];
};
const KEYS = [['leave1', 'off road to corner 1 exit'], ['leave3', 'off road to corner 3 exit'], ['t3', 'time to corner 3 exit, s (mean car)'], ['sd3', 'spread at corner 3 exit, sd s'], ['range3', 'first to last at corner 3 exit, s'], ['openLeave', 'off road to corner 2 exit'], ['wholeOff', 'off road, whole race'], ['crashes', 'crashes (hit+spin+put-back)'], ['hit', '  big hits'], ['spin', '  spins'], ['reset', '  put-backs'],
  ['evt:justBack', 'incidents just back from the quick line'], ['evt:onQuick', 'incidents on the quick line'], ['evt:total', 'incidents (all kinds)'], ['side', 'room kept beside cars, m (mean of the field min)'], ['passes', 'overtakes held'], ['pk:clean', '  clean passes'], ['pk:free', '  places a car lost after its own trouble'], ['pk:regain', '  places won back after own trouble'], ['touches', 'touches'], ['field', 'lap s, field mean'], ['first5', 'lap s, first five'],
  ...['EXPERT', 'VETERAN', 'PRO'].map((rank) => ['rank:' + rank, 'lap s, ' + rank])];
const tracks = process.env.POOL ? ['ALL'] : [...new Set(races.map((race) => race.track))].filter((name) => !only || name === only);
for (const track of tracks) {
  const mine = process.env.POOL ? races.map((race) => ({ ...race, seed: race.seed + race.track.length * 100000 })) : races.filter((race) => race.track === track), seeds = [...new Set(mine.map((race) => race.seed))].sort((a, b) => a - b);
  const by = (setting, seed) => mine.find((race) => race.setting === setting && race.seed === seed);
  const full = seeds.filter((seed) => SET.every((setting) => by(setting, seed)));
  console.log(`\n${track}: ${full.length} seeds with all four settings`);
  console.log('metric'.padEnd(30), SET[0] + ' mean'.padStart(9), ...SET.slice(1).map((s) => (s + ' diff +-se (better/worse)').padStart(28)));
  for (const [key, label] of KEYS) {
    const base = full.map((seed) => metric(by(SET[0], seed), key));
    const cells = SET.slice(1).map((setting) => {
      const diffs = full.map((seed, i) => metric(by(setting, seed), key) - base[i]).filter(Number.isFinite);
      if (diffs.length < 2) return '-'.padStart(28);
      const m = mean(diffs), se = Math.sqrt(mean(diffs.map((d) => (d - m) ** 2)) / (diffs.length - 1));
      const better = diffs.filter((d) => (key === 'passes' ? d > 0 : d < 0)).length, worse = diffs.filter((d) => (key === 'passes' ? d < 0 : d > 0)).length;
      return `${m >= 0 ? '+' : ''}${m.toFixed(2)} +-${se.toFixed(2)} (${better}/${worse})`.padStart(28);
    });
    console.log(label.padEnd(30), mean(base.filter(Number.isFinite)).toFixed(2).padStart(9), ...cells);
  }
}
