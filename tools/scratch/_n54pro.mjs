// _n54pro.mjs <track> <rank> - per seed, the mean lap of a rank in the four settings, the paired differences against off: mean, median, how many seeds
// are over 3 s either way, and the same with every car slower than 1.3 x the field's median left out (a stuck or put-back car)
import fs from 'node:fs';
const [track, rank] = process.argv.slice(2), dir = 'C:/Users/Admin/Desktop/G/_n54/four';
const races = [];
for (const file of fs.readdirSync(dir).filter((n) => n.endsWith('.txt'))) for (const row of fs.readFileSync(`${dir}/${file}`, 'utf8').split('\n')) if (row.startsWith('{')) { try { const one = JSON.parse(row); if (!one.error && one.track === track) races.push(one); } catch { /* cut */ } }
const seeds = [...new Set(races.map((r) => r.seed))].filter((s) => ['off', 'clear', 'gap', 'both'].every((n) => races.find((r) => r.seed === s && r.setting === n))).sort((a, b) => a - b);
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; }, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const lap = (race, trim) => { const all = race.cars.filter((c) => c.time !== null).map((c) => c.time), cut = 1.3 * med(all);
  const t = race.cars.filter((c) => c.rank === rank && c.time !== null && (!trim || c.time < cut)).map((c) => c.time / 2); return t.length ? mean(t) : NaN; };
for (const trim of [false, true]) {
  console.log(`${track} ${rank} ${trim ? 'WITHOUT cars slower than 1.3 x the median' : 'all cars'}: ${seeds.length} seeds`);
  for (const name of ['clear', 'gap', 'both']) {
    const d = seeds.map((s) => lap(races.find((r) => r.seed === s && r.setting === name), trim) - lap(races.find((r) => r.seed === s && r.setting === 'off'), trim)).filter(Number.isFinite);
    console.log('  ', name.padEnd(6), 'mean', mean(d).toFixed(2), 'median', med(d).toFixed(2), '| seeds over +3 s', d.filter((x) => x > 3).length, 'under -3 s', d.filter((x) => x < -3).length, 'of', d.length);
  }
}
const slow = races.filter((r) => r.track === track).flatMap((r) => r.cars.filter((c) => c.time !== null && c.time > 1.3 * med(r.cars.filter((k) => k.time !== null).map((k) => k.time)))).length;
console.log('cars slower than 1.3 x their race median, all races:', slow, 'of', races.filter((r) => r.track === track).length, 'races;', 'cars that did not finish 2 laps:', races.filter((r) => r.track === track).reduce((a, r) => a + r.cars.filter((c) => c.time === null).length, 0));
