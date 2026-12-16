// do_suite.mjs = ck_suite.mjs through do_run.mjs (hairpin sections), results echoed as RESULT lines for pc-run (worker DO)
// ck_suite.mjs (worker CK) - the AI tuning baseline: every (level, car, weather) one process, three at once.
//   node tools/scratch/aitune/ck_suite.mjs   -> tools/scratch/aitune/results/<level>_<wx>.json/.log
import { spawn } from 'node:child_process';
import { mkdirSync, createWriteStream, readdirSync, readFileSync } from 'node:fs';
const DIR = (process.env.CKOUT || new URL('./results/', import.meta.url).pathname.replace(/^\/(\w:)/, '$1')).replace(/\/?$/, '/');
mkdirSync(DIR, { recursive: true });
const JOBS = [
  ['castle-cum', 'civvic-btcc', 'dry'], ['castle-cum', 'civvic-btcc', 'rain'],
  ['monza', 'porch-gt3r', 'dry'], ['monza', 'porch-gt3r', 'rain'],
  ['moanaco', 'civvic-btcc', 'dry'], ['moanaco', 'civvic-btcc', 'rain'],
  ['naffcar', 'naffcar', 'dry'], ['naffcar', 'naffcar', 'rain'],
  ['croughedrx', 'rx-super', 'dry'], ['croughedrx', 'rx-super', 'rain'],
  ['nitrousnook', 'rx-super', 'dry'],
  ['shelsley-squalls', 'bmv-e36peak', 'dry'], ['shelsley-squalls', 'bmv-e36peak', 'rain'],
  ['corsica', 'rally-4x4', 'dry'], ['corsica', 'rally-4x4', 'rain'],
  ['fafe', 'rally-4x4', 'dry'], ['fafe', 'rally-4x4', 'rain'],
  ['estonia', 'rally-4x4', 'dry'], ['estonia', 'rally-4x4', 'rain'],
  ['sardinia', 'rally-4x4', 'dry'], ['turini-1', 'rally-4x4', 'snow'], ['turini-2', 'rally-4x4', 'dry'],
  ['dakar-3', 'rally-4x4', 'dry'],
];
const only = process.env.CKONLY ? process.env.CKONLY.split(",") : null;
for (let i = JOBS.length - 1; i >= 0; i--) if (only && !only.includes(JOBS[i][0] + "_" + JOBS[i][2])) JOBS.splice(i, 1);
let running = 0, next = 0;
function launch() {
  while (running < +(process.env.CKPAR || 3) && next < JOBS.length) {
    const [lv, car, wx] = JOBS[next++]; running++;
    const log = createWriteStream(`${DIR}${lv}_${wx}.log`);
    const child = spawn(process.execPath, ['tools/scratch/aitune/do_run.mjs', lv, car, wx, '1,2', '3'],
      { env: { ...process.env, CKOUT: DIR }, stdio: ['ignore', 'pipe', 'pipe'] });
    child.stdout.pipe(log); child.stderr.pipe(log);
    child.on('exit', (code) => { running--; console.log('finished', lv, wx, 'code', code); if (next >= JOBS.length && !running) { for (const f of readdirSync(DIR).filter((n) => n.endsWith('.json') && !n.includes('dumps'))) console.log('RESULT ' + f + ' ' + JSON.stringify(JSON.parse(readFileSync(DIR + f, 'utf8')))); console.log('ALL DONE'); } launch(); });
  }
}
launch();
