// packstylebench.mjs - ?packstyle measured: tools/aifieldcheck.mjs over seeds for each style at
// +1, +2, +3 against none. Per race: mean race lap (the first lap of a standing start left out
// when there are two or more), best lap, spins, well-off excursions, car-to-car touches, passes.
// Printed as the mean over seeds with the spread between seeds (sd) so a difference can be read
// against noise. RANKMIX gives the drivers' rank point (0.85 SEMI-PRO, 1 PRO, as aifieldcheck).
// LEVEL=sst-brands-indy CAR=hatch-rwd N=6 LAPS=3 DIFF=2 RANKMIX=0.85 SEEDS=7,3,11,5 \
//   STYLES="DIRTY:1;DIRTY:2;QUICK:2,DIRTY:2" QPACE=0.02 node tools/packstylebench.mjs
import { execFile } from 'node:child_process';
const env = process.env;
const level = env.LEVEL || 'sst-brands-indy', car = env.CAR || 'hatch-rwd', n = env.N || '6';
const laps = env.LAPS || '3', diff = env.DIFF || '2', seeds = (env.SEEDS || '7,3,11,5').split(',');
// NONONE=1: leave the plain run out (the runs are repeatable: a later job reuses the first one's)
const styles = [...(env.NONONE ? [] : ['']), ...(env.STYLES || '').split(';').filter(Boolean)];
const parallel = +(env.PARALLEL || 2);
const run = (style, seed) => new Promise((done) => execFile('node', ['--import',
  './tools/lib/seedmath.mjs', 'tools/aifieldcheck.mjs', level, car, diff, n, seed, laps],
{ maxBuffer: 1e7, env: { ...env, PSTYLE: style, RSEED: seed } },
(error, out) => done({ style, seed, out: out || String(error) })));
const jobs = styles.flatMap((style) => seeds.map((seed) => [style, seed]));
const results = [];
for (let at = 0; at < jobs.length; at += parallel) {
  results.push(...await Promise.all(jobs.slice(at, at + parallel).map(([s, d]) => run(s, d))));
}
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / (list.length || 1);
const spread = (list) => Math.sqrt(mean(list.map((value) => (value - mean(list)) ** 2)));
function read({ out }) {
  const lines = out.split('\n'), head = lines[0];
  const all = [], best = [];
  let attacks = 0;
  for (const line of lines.slice(1)) {
    attacks += +(line.match(/ atk (\d+)/) || [0, 0])[1];
    const match = line.match(/laps \d+ \[([^\]]*)\]/);
    if (!match || !match[1]) continue;
    const times = match[1].split(',').map(Number);
    all.push(...(times.length > 1 ? times.slice(1) : times));
    best.push(Math.min(...times));
  }
  const inc = JSON.parse((head.match(/INCIDENTS \d+ (\{.*?\})/) || [0, '{}'])[1]);
  return { lap: mean(all), best: Math.min(...best), spin: inc.spin || 0, off: inc.off || 0,
    touch: +(head.match(/in (\d+) events/) || [0, 0])[1], pass: +(head.match(/PASSES (\d+)/)
      || [0, 0])[1], side: +(head.match(/"side":(\d+)/) || [0, 0])[1], attack: attacks,
    cars: all.length };
}
console.log(`${level} ${car} diff ${diff} x${n} laps ${laps} RANKMIX ${env.RANKMIX || '-'} seeds ${
  seeds.join(',')} QPACE ${env.QPACE || 0}`);
console.log('style'.padEnd(18) + 'lap(s) sd | best | spins | off | touch | side | passes | attacks   (per race, mean)');
for (const style of styles) {
  const rows = results.filter((each) => each.style === style).map(read)
    .filter((each) => isFinite(each.lap));
  if (!rows.length) { console.log((style || 'none').padEnd(18) + 'NO LAPS'); continue; }
  const col = (key) => mean(rows.map((each) => each[key]));
  console.log((style || 'none').padEnd(18) + `${col('lap').toFixed(2)} ${spread(rows.map((each) =>
    each.lap)).toFixed(2)} | ${col('best').toFixed(2)} | ${col('spin').toFixed(1)} | ${
    col('off').toFixed(1)} | ${col('touch').toFixed(1)} | ${col('side').toFixed(1)} | ${col('pass').toFixed(1)} | ${
    col('attack').toFixed(1)}  (${rows.length} races)`);
}
