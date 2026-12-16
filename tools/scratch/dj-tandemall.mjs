// dj-tandemall.mjs - the tandem chase with the learner on and off: df-tandemsim over difficulties 0-4 x seeds, one
// process at a time, one summed line per (learn, difficulty). SEEDS=3,5 COUNT=8 node tools/scratch/dj-tandemall.mjs
import { spawnSync } from 'node:child_process';
const E = process.env, seeds = (E.SEEDS ?? '3,5').split(','), diffs = (E.DIFFS ?? '0,1,2,3,4').split(',');
console.log('learn diff | pair runs | both finished | lead mistake | mean proximity (of 1) | contacts | passes | chase pts | lead pts');
for (const learn of [0, 1]) for (const diff of diffs) {
  const sum = { runs: 0, both: 0, mist: 0, prox: 0, contacts: 0, passes: 0, chase: 0, lead: 0 };
  for (const seed of seeds) {
    const run = spawnSync('node', ['tools/scratch/df-tandemsim.mjs'], { env: { ...E, DIFF: diff, SEED: seed, COUNT: E.COUNT ?? '8', G: JSON.stringify({ learn }) }, encoding: 'utf8', maxBuffer: 1 << 26 });
    const last = JSON.parse(run.stdout.trim().split('\n').pop());
    sum.runs += last.runs; sum.both += last.bothFinished; sum.mist += last.leadMistake; sum.prox += last.meanProx * last.runs;
    sum.contacts += last.contacts; sum.passes += last.passes; sum.chase += last.meanChasePts * last.runs; sum.lead += last.meanLeadPts * last.runs;
  }
  console.log(`${learn} ${diff} | ${sum.runs} | ${sum.both} | ${sum.mist} | ${(sum.prox / sum.runs).toFixed(2)} | ${sum.contacts} | ${sum.passes} | ${(sum.chase / sum.runs).toFixed(1)} | ${(sum.lead / sum.runs).toFixed(1)}`);
}
