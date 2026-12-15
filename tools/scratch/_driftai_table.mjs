// _driftai_table.mjs - the AI drift table: seeds x difficulties on the drift track, two at a time.
// node tools/scratch/_driftai_table.mjs   (SEEDS=3,5 DIFFS=0,1,2,3,4 LAPS=3)
import { spawn } from 'node:child_process';
const seeds = (process.env.SEEDS ?? '3,5').split(','), diffs = (process.env.DIFFS ?? '0,1,2,3,4').split(',');
const cells = seeds.flatMap((seed) => diffs.map((diff) => ({ seed, diff }))), rows = [];
let next = 0, running = 0;
function launch() {
  while (running < 2 && next < cells.length) {
    const cell = cells[next++]; running++; let out = '';
    const child = spawn('node', ['tools/scratch/_driftai.mjs'], { env: { ...process.env, TSEED: cell.seed, DIFF: cell.diff, LAPS: process.env.LAPS ?? '3' } });
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.on('close', () => { running--; try { rows.push({ ...cell, ...JSON.parse(out.trim().split('\n').pop()) }); } catch { rows.push({ ...cell, laps: -9 }); } launch(); done(); });
  }
}
function done() {
  if (running || next < cells.length) return;
  rows.sort((first, second) => first.seed - second.seed || first.diff - second.diff);
  let clips = 0, slide = 0, pct = 0, score = 0, spins = 0, resets = 0, laps = 0;
  for (const r of rows) {
    console.log(`seed ${r.seed} diff ${r.diff} laps ${r.laps} lap ${(r.lapTimes || []).slice(1).map((t) => Math.round(t)).join('/')} ang ${r.meanAngDeg} drift ${r.driftPct}% slide ${r.slidePct}% spins ${r.spins} resets ${r.resets} wall ${r.wallHits} first ${JSON.stringify(r.wallFirst)} clips ${r.zoneHits} score ${(r.scorePerLap || []).slice(1).join('/')}`);
    pct += r.driftPct || 0; slide += r.slidePct || 0; clips += r.zoneHits || 0; spins += r.spins || 0; resets += r.resets || 0; laps += Math.max(0, r.laps);
    score += (r.scorePerLap || []).slice(1).reduce((a, b) => a + b, 0) / Math.max(1, r.laps);
  }
  console.log(`MEAN drift ${(pct / rows.length).toFixed(1)}% slide(>29km/h) ${(slide / rows.length).toFixed(1)}%  score/lap ${(score / rows.length).toFixed(0)}  spins ${spins}  resets ${resets}  clips ${clips}  laps ${laps}/${rows.length * 3}`);
}
launch();
