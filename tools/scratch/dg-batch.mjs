// dg-batch.mjs (worker DG) - dg-race.mjs over the circuits x difficulties x seeds, 3 at a time, one DGRES line each.
//   node tools/scratch/dg-batch.mjs [label]   env GHOSTDODGE=1 for the new rule; LEVELS=a,b DIFFS=4,0 SEEDS=1,2 STOP=1
import { spawn } from 'node:child_process';
const label = process.argv[2] || (process.env.GHOSTDODGE === '1' ? 'on' : 'off');
const levels = (process.env.LEVELS || 'snotterton-100,castle-cum,monza,sillystone').split(',');
const diffs = (process.env.DIFFS || '4,0').split(','), seeds = (process.env.SEEDS || '1,2').split(',');
const jobs = []; for (const l of levels) for (const d of diffs) for (const s of seeds) jobs.push([l, d, s]);
let running = 0, next = 0; const par = +(process.env.PAR || 3);
function launch() {
  while (running < par && next < jobs.length) {
    const [l, d, s] = jobs[next++]; running++; let out = '';
    const c = spawn(process.execPath, ['tools/scratch/dg-race.mjs', l, d, s, '3', '17'], { stdio: ['ignore', 'pipe', 'pipe'] });
    c.stdout.on('data', (b) => { out += b; }); c.stderr.on('data', (b) => { out += b; });
    c.on('exit', (code) => { running--; const line = out.split('\n').find((x) => x.startsWith('DGRES ')); console.log(label, line ? line.slice(6) : 'FAIL ' + l + ' ' + d + ' ' + s + ' code ' + code + ' ' + out.slice(-300).replace(/\n/g, ' | ')); launch(); });
  }
}
launch();
