// dr-qtab.mjs - the round-7 qualifying table: dr-qrun over DIFFS x SEEDS (PAR at a time), one line a difficulty:
// finished %, drift share (all runs), angle pts and deductions (finished), mean pts (all), line error RMS vs the owner (m): all steps / sliding steps.
// SEEDS=3,5,7 DIFFS=0,1,2,3,4 PAR=2 TAG=x G='{}' node tools/scratch/dr-qtab.mjs
import { spawn } from 'node:child_process';
const E = process.env, seeds = (E.SEEDS ?? '3,5,7').split(','), diffs = (E.DIFFS ?? '0,1,2,3,4').split(',');
const cells = diffs.flatMap((diff) => seeds.map((seed) => ({ diff, seed }))), res = {};
let next = 0, running = 0;
function launch() {
  while (running < Number(E.PAR ?? 2) && next < cells.length) {
    const c = cells[next++]; running++; let out = '';
    const ch = spawn('node', ['tools/scratch/dr-qrun.mjs'], { env: { ...E, DIFF: c.diff, SEED: c.seed } });
    ch.stdout.on('data', (d) => { out += d; });
    ch.on('close', () => { running--; res[c.diff + '/' + c.seed] = JSON.parse(out.trim().split('\n').pop()).runs; launch(); if (!running && next >= cells.length) report(); });
  }
}
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN);
function report() {
  console.log(`TAG ${E.TAG ?? ''} G ${E.G ?? ''} seeds ${seeds}`);
  console.log('diff | runs | finished | share % | angle pts | deduct | mean pts (all) | mean pts (fin) | line rms m | slide rms m | spin/off/stop');
  for (const diff of diffs) {
    const runs = seeds.flatMap((s) => res[diff + '/' + s]), fin = runs.filter((r) => r.end === 'finished');
    const rms = Math.sqrt(runs.reduce((a, r) => a + r.sum, 0) / Math.max(1, runs.reduce((a, r) => a + r.n, 0)));
    const rmsS = Math.sqrt(runs.reduce((a, r) => a + r.sums, 0) / Math.max(1, runs.reduce((a, r) => a + r.ns, 0)));
    const cnt = (k) => runs.filter((r) => r.end === k).length;
    console.log(`${diff} | ${runs.length} | ${fin.length} (${Math.round(100 * fin.length / runs.length)}%) | ${(100 * mean(runs.map((r) => r.share))).toFixed(1)} | ${mean(fin.map((r) => r.A)).toFixed(1)} | ${mean(fin.map((r) => r.D)).toFixed(1)} | ${mean(runs.map((r) => r.pts)).toFixed(1)} | ${mean(fin.map((r) => r.pts)).toFixed(1)} | ${rms.toFixed(2)} | ${rmsS.toFixed(2)} | ${cnt('spin')}/${cnt('off')}/${cnt('stop')}`);
  }
}
launch();
