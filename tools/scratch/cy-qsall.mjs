// cy-qsall.mjs - the qualifying table: cv-qualsim over difficulties 0-4 x seeds, two at a time.
// SEEDS=3,5 COUNT=16 DIFFS=0,1,2,3,4 node tools/scratch/cy-qsall.mjs   (a TAG= label is printed)
import { spawn } from 'node:child_process';
const E = process.env, seeds = (E.SEEDS ?? '3,5').split(','), diffs = (E.DIFFS ?? '0,1,2,3,4').split(',');
const cells = diffs.flatMap((diff) => seeds.map((seed) => ({ diff, seed }))), res = {};
let next = 0, running = 0;
function launch() {
  while (running < Number(E.PAR ?? 2) && next < cells.length) {
    const c = cells[next++]; running++; let out = '';
    const ch = spawn('node', ['tools/scratch/cv-qualsim.mjs'], { env: { ...E, DIFF: c.diff, SEED: c.seed, COUNT: E.COUNT ?? '16' } });
    ch.stdout.on('data', (d) => { out += d; });
    ch.on('close', () => { running--; res[c.diff + '/' + c.seed] = out.trim().split('\n'); launch(); if (!running && next >= cells.length) report(); });
  }
}
function report() {
  console.log(`TAG ${E.TAG ?? ''} count ${E.COUNT ?? 16} seeds ${seeds}`);
  console.log('diff | runs | finished | spin | off | stop | mean pts (finished) | mean pts (all) | best | drift share | mean L/A/S/-D of finished');
  for (const diff of diffs) {
    const t = { finished: 0, spin: 0, off: 0, stop: 0, other: 0 }; const pts = [], dr = [], sp = { L: 0, A: 0, S: 0, D: 0, st: 0, mk: 0, off: 0 }; let n = 0, all = 0;
    for (const seed of seeds) for (const line of res[diff + '/' + seed]) {
      if (line.startsWith('{"ai"')) for (const run of JSON.parse(line).runs) { const [p, why] = run.split(' '); n++; all += +p; dr.push(+(/drift([\d.]+)/.exec(run)?.[1] ?? 0)); if (why === 'finished') { pts.push(+p); for (const k of ['st', 'mk', 'off']) sp[k] += +(new RegExp(k + '([\\d.]+)').exec(run)?.[1] ?? 0); for (const k of 'LASD') sp[k] += +(new RegExp(' ' + k + '(\\d+)').exec(run)?.[1] ?? 0); } }
      else if (line.startsWith('{"count"')) { const tt = JSON.parse(line).tally; for (const k in tt) t[k] += tt[k]; }
    }
    console.log(`${diff} | ${n} | ${t.finished} (${Math.round(100 * t.finished / n)}%) | ${t.spin} | ${t.off} | ${t.stop} | ${pts.length ? (pts.reduce((a, b) => a + b, 0) / pts.length).toFixed(0) : '-'} | ${(all / n).toFixed(1)} | ${pts.length ? Math.max(...pts) : '-'} | ${(100 * dr.reduce((a, b) => a + b, 0) / n).toFixed(0)}% | ${pts.length ? 'L' + (sp.L / pts.length).toFixed(1) + ' A' + (sp.A / pts.length).toFixed(1) + ' S' + (sp.S / pts.length).toFixed(1) + ' -' + (sp.D / pts.length).toFixed(1) + ' (st' + (sp.st / pts.length).toFixed(1) + ' mk' + (sp.mk / pts.length).toFixed(1) + ' off' + (sp.off / pts.length).toFixed(1) + 's)' : '-'}`);
  }
}
launch();
