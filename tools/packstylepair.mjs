// packstylepair.mjs - ?packstyle's lean proved STAGED: one pair of the same driver side by side from
// the pole row (STAGE middles apart) down the straight and through the first bend, seeded
// (tools/lib/seedmath.mjs), damage on. Per lean (0, 1/3, 2/3, 1), both ways round (SWAP), many
// starts: seconds alongside, the room kept (m between the cars' sides, mean and smallest), light
// touches, hard hits (closing speed over INC_HIT 6 m/s), spins, cars off, the repair bill (game
// pounds) of the pair. Mean over runs.
// LEVEL=sst-brands-indy RANKMIX=0.85 SEEDS=1,2,3,4,5,6,7,8,9,10 STAGE=2.4 node tools/packstylepair.mjs
import { execFile } from 'node:child_process';
const env = process.env;
const level = env.LEVEL || 'sst-brands-indy', car = env.CAR || 'hatch-rwd', diff = env.DIFF || '2';
const seeds = (env.SEEDS || '1,2,3,4,5,6,7,8,9,10').split(','), parallel = +(env.PARALLEL || 3);
const leans = (env.LEANS || '0,0.3333,0.6667,1').split(',');
const jobs = leans.flatMap((lean) => ['', '1'].flatMap((swap) => seeds.map((seed) => [lean, swap, seed])));
const run = ([lean, swap, seed]) => new Promise((done) => execFile('node', ['--import',
  './tools/lib/seedmath.mjs', 'tools/aifieldcheck.mjs', level, car, diff, '2', seed, '3'],
{ maxBuffer: 1e8, env: { ...env, LEAN: lean, SWAP: swap, RSEED: seed, STAGE: env.STAGE || '2.4',
  DMG: '1' } }, (error, out) => done({ lean, swap, seed, out: out || String(error) })));
const results = [];
for (let at = 0; at < jobs.length; at += parallel) {
  results.push(...await Promise.all(jobs.slice(at, at + parallel).map(run)));
}
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / (list.length || 1);
const sd = (list) => Math.sqrt(mean(list.map((value) => (value - mean(list)) ** 2)));
const line = (out, key) => JSON.parse((out.split('\n').find((each) => each.startsWith(key + ' '))
  || key + ' {}').slice(key.length + 1));
console.log(`${level} pair side by side STAGE ${env.STAGE || 2.4} RANKMIX ${env.RANKMIX || '-'} seeds ${
  seeds.length} x2 ways, per run mean (sd)`);
console.log('lean'.padEnd(8) + 'alongside s | room m (mean) | smallest room m | light touches | hard hits | spins | off | repair bill GBP (pair)');
for (const lean of leans) {
  const rows = results.filter((each) => each.lean === lean).map((each) => {
    const acts = line(each.out, 'ACTS'), stage = line(each.out, 'STAGE');
    const cars = acts.cars || [];
    const along = mean(cars.map((each2) => each2.alongT));
    return { along, room: along ? mean(cars.map((each2) => each2.room)) / along : NaN,
      min: Math.min(...cars.map((each2) => each2.minRoom ?? 9)), light: stage.light ?? 0,
      hard: stage.hard ?? 0, spins: stage.spins ?? 0, off: stage.off ?? 0,
      bill: cars.reduce((sum, each2) => sum + each2.bill, 0) };
  });
  const col = (key) => { const list = rows.map((each) => each[key]).filter(isFinite);
    return `${mean(list).toFixed(2)} (${sd(list).toFixed(2)})`; };
  console.log(String(lean).padEnd(8) + ['along', 'room', 'min', 'light', 'hard', 'spins', 'off',
    'bill'].map(col).join(' | ') + `  (${rows.length} runs)`);
}
